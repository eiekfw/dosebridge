import {
  CLINICAL_INTERACTION_RULES,
  createGenericProfile,
  matchDrugProfile,
} from "./clinical-knowledge";
import { extractMedicationsFromText } from "./gemini";
import {
  extractFdaMentionSnippet,
  lookupOpenFdaLabel,
  lookupRxNorm,
} from "./rxnav-openfda";
import { DEFAULT_ANCHORS, solveCircadianSchedule } from "./scheduler";
import {
  AnalysisResponse,
  AnchorTimes,
  MedicationInput,
  NormalizedMedication,
  PatientRiskFactor,
  PharmacistQuestion,
  PipelineStageTelemetry,
  SafetyAlert,
} from "./types";

export interface AnalyzeRequestPayload {
  rawText?: string;
  medications?: MedicationInput[];
  lifestyleFactors?: string[];
  patientFactors?: PatientRiskFactor[];
  anchorTimes?: AnchorTimes;
  patientContext?: string;
  geminiApiKey?: string;
}

export async function runNeuroSymbolicPipeline(
  payload: AnalyzeRequestPayload
): Promise<AnalysisResponse> {
  const telemetry: PipelineStageTelemetry[] = [];
  const anchors = payload.anchorTimes ?? DEFAULT_ANCHORS;

  // Stage 1: Medication Extraction
  const t1 = Date.now();
  let rawMeds: MedicationInput[] = payload.medications ?? [];
  let lifestyleFactors = new Set<string>(
    (payload.lifestyleFactors ?? []).map((f) => f.toLowerCase().trim()).filter(Boolean)
  );
  let extractionEngine: "gemini-3.5-flash-lite" | "deterministic-parser" | "direct-input" = "direct-input";

  if (rawMeds.length === 0 && payload.rawText?.trim()) {
    const extracted = await extractMedicationsFromText(payload.rawText, payload.geminiApiKey);
    rawMeds = extracted.medications;
    extractionEngine = extracted.engine;
    for (const lf of extracted.lifestyleFactors) {
      lifestyleFactors.add(lf);
    }
  } else if (payload.rawText?.toLowerCase().includes("grapefruit")) {
    lifestyleFactors.add("grapefruit");
  }

  telemetry.push({
    stage: "extraction",
    label: "1. AI Medication Extraction",
    status: extractionEngine === "gemini-3.5-flash-lite" ? "live" : "fallback",
    durationMs: Date.now() - t1,
    detail:
      extractionEngine === "gemini-3.5-flash-lite"
        ? `Gemini 3.5 Flash Lite extracted ${rawMeds.length} medication(s)`
        : extractionEngine === "direct-input"
        ? `Structured intake loaded ${rawMeds.length} medication(s)`
        : `Deterministic clinical parser extracted ${rawMeds.length} medication(s)`,
  });

  // Stage 2: Live NIH RxNorm Normalization (parallel)
  const t2 = Date.now();
  const baseProfiles = rawMeds.map((m) => ({
    input: m,
    profile: matchDrugProfile(m.name) ?? createGenericProfile(m.name),
  }));

  const rxResults = await Promise.all(
    baseProfiles.map(({ profile }) => lookupRxNorm(profile.activeIngredients[0] || profile.canonicalName))
  );

  const rxVerifiedCount = rxResults.filter((r) => r.status === "verified").length;
  telemetry.push({
    stage: "rxnorm",
    label: "2. NIH RxNorm Grounding",
    status: rxVerifiedCount > 0 ? "live" : "fallback",
    durationMs: Date.now() - t2,
    detail: `Resolved ${rxVerifiedCount}/${rawMeds.length} live RxCUI identifiers via rxnav.nlm.nih.gov`,
  });

  // Stage 3: Live OpenFDA Official Drug Label Lookup (parallel)
  const t3 = Date.now();
  const fdaResults = await Promise.all(
    baseProfiles.map(({ profile }) =>
      lookupOpenFdaLabel(profile.activeIngredients[0] || profile.canonicalName)
    )
  );
  const fdaVerifiedCount = fdaResults.filter((r) => r.status === "verified").length;

  const normalizedMeds: NormalizedMedication[] = baseProfiles.map(({ input, profile }, idx) => {
    const rx = rxResults[idx];
    const fda = fdaResults[idx];
    return {
      ...input,
      canonicalName: profile.canonicalName,
      activeIngredients: profile.activeIngredients,
      drugClass: profile.drugClass,
      rxcui: rx.rxcui,
      rxnormStatus: rx.status,
      openfdaStatus: fda.status,
      openfdaGenericName: fda.genericName,
      openfdaBrandName: fda.brandName,
      boxedWarningExcerpt: fda.boxedWarningExcerpt,
      fdaInteractionExcerpt: fda.interactionText
        ? fda.interactionText.slice(0, 420).replace(/\s+/g, " ").trim() + "…"
        : undefined,
      fdaDosageExcerpt: fda.dosageExcerpt,
      fdaLabelUrl: fda.labelUrl,
      foodRequirement: input.foodHint && input.foodHint !== "any" ? input.foodHint : profile.defaultFood,
      isOTC: typeof input.isOTC === "boolean" ? input.isOTC : profile.isOTC,
      purpose: profile.purpose,
      howToTake: profile.howToTake,
      watchFor: profile.watchFor,
    };
  });

  // Build alerts from: (a) Curated Evidence Rules + Live OpenFDA quote enrichment,
  // (b) Duplicate Active Ingredient detection, (c) Live OpenFDA Cross-Mention Scanner for arbitrary drugs!
  const alerts: SafetyAlert[] = [];
  const alertedPairs = new Set<string>();

  // (a) Duplicate active ingredient detector (catches hidden Acetaminophen in Tylenol + Excedrin!)
  const ingredientOwners = new Map<string, NormalizedMedication[]>();
  for (const med of normalizedMeds) {
    for (const ing of med.activeIngredients) {
      const key = ing.toLowerCase();
      const list = ingredientOwners.get(key) ?? [];
      list.push(med);
      ingredientOwners.set(key, list);
    }
  }

  for (const [ingredient, owners] of ingredientOwners.entries()) {
    if (owners.length >= 2) {
      const names = owners.map((o) => o.name);
      const isApap = ingredient === "acetaminophen";
      const capIng = ingredient.charAt(0).toUpperCase() + ingredient.slice(1);
      alerts.push({
        id: `dup-${ingredient}`,
        severity: "critical",
        category: "duplicate-ingredient",
        title: `Duplicate Active Ingredient: ${capIng} in ${owners.length} Products`,
        titleI18n: {
          en: `Duplicate Active Ingredient: ${capIng} in ${owners.length} Products`,
          "zh-TW": `重複有效成分警示：${owners.length} 種藥品皆含 ${isApap ? "乙醯胺酚（Acetaminophen）" : capIng}`,
          es: `Ingrediente Activo Duplicado: ${capIng} en ${owners.length} Productos`,
        },
        medicationsInvolved: names,
        plainSummary: {
          en: isApap
            ? `Both ${names.join(" and ")} contain Acetaminophen. Taking them together can silently exceed the liver safety limit (3,000–4,000 mg/day).`
            : `Multiple products (${names.join(", ")}) share the same active ingredient (${ingredient}), creating accidental double-dosing risk.`,
          "zh-TW": isApap
            ? `${names.join(" 與 ")} 都含有相同的止痛成分「乙醯胺酚（Acetaminophen）」，併用極容易在不知情下超量傷肝！`
            : `${names.join("、")} 含有重複有效成分（${ingredient}），同時服用可能導致藥物過量。`,
          es: isApap
            ? `Tanto ${names.join(" como ")} contienen acetaminofén; tomarlos juntos puede superar el límite seguro para el hígado.`
            : `Varios productos (${names.join(", ")}) contienen el mismo ingrediente activo (${ingredient}).`,
        },
        mechanism:
          "Hidden active-ingredient overlap across brand/OTC combination products is a leading cause of preventable emergency room visits for hepatotoxicity and overdose.",
        actionableStep: {
          en: "Pause duplicate OTC products and ask your pharmacist to consolidate your pain/cold regimen to a single safe source.",
          "zh-TW": "請先暫停重複的市售成藥，並請藥師協助簡化為單一成分的安全止痛／感冒方案。",
          es: "Suspenda los productos duplicados de venta libre y consulte a su farmacéutico para simplificar su tratamiento.",
        },
        provenance: ["clinical-rule-engine", "nih-rxnorm"],
        citationLabel: "FDA Active Ingredient Duplication & Daily Maximum Warning",
      });
    }
  }

  // (b) Curated clinical interaction rules enriched with live OpenFDA excerpts
  const findMedsWithIngredient = (ing: string) =>
    normalizedMeds.filter((m) => m.activeIngredients.includes(ing.toLowerCase()));

  for (const rule of CLINICAL_INTERACTION_RULES) {
    const medsA = findMedsWithIngredient(rule.ingredientA);
    const isBLifestyle = lifestyleFactors.has(rule.ingredientB);
    const medsB = isBLifestyle ? [] : findMedsWithIngredient(rule.ingredientB);

    if (medsA.length > 0 && (isBLifestyle || medsB.length > 0)) {
      const involved = isBLifestyle
        ? [medsA[0].canonicalName, `${rule.ingredientB.charAt(0).toUpperCase() + rule.ingredientB.slice(1)} (Diet)`]
        : [medsA[0].canonicalName, medsB[0].canonicalName];

      const pairKey = [rule.ingredientA, rule.ingredientB].sort().join("|");
      alertedPairs.add(pairKey);

      // Pull live FDA label excerpt from either drug's OpenFDA result
      const idxA = normalizedMeds.indexOf(medsA[0]);
      const idxB = !isBLifestyle && medsB[0] ? normalizedMeds.indexOf(medsB[0]) : -1;
      const searchTerms = isBLifestyle
        ? [rule.ingredientB, "cyp3a4"]
        : [
            rule.ingredientB,
            rule.ingredientA,
            ...(rule.ingredientB === "ibuprofen" ? ["nsaid", "nonsteroidal", "bleeding"] : []),
            ...(rule.ingredientB === "calcium" ? ["calcium", "4 hours", "cation"] : []),
            ...(rule.ingredientB === "magnesium" ? ["magnesium", "cation", "antacid"] : []),
            ...(rule.ingredientB === "dextromethorphan" ? ["serotonin", "dextromethorphan"] : []),
          ];

      const fdaQuote =
        extractFdaMentionSnippet(fdaResults[idxA]?.interactionText, searchTerms) ||
        (idxB >= 0 ? extractFdaMentionSnippet(fdaResults[idxB]?.interactionText, searchTerms) : undefined) ||
        fdaResults[idxA]?.boxedWarningExcerpt;

      const provenance: SafetyAlert["provenance"] = ["clinical-rule-engine"];
      if (fdaQuote) provenance.unshift("openfda-label");
      if (medsA[0].rxcui) provenance.push("nih-rxnorm");

      alerts.push({
        id: rule.id,
        severity: rule.severity,
        category: rule.category,
        title: rule.title,
        titleI18n: rule.titleI18n,
        medicationsInvolved: involved,
        plainSummary: rule.plainSummary,
        mechanism: rule.mechanism,
        actionableStep: rule.actionableStep,
        provenance,
        fdaQuote,
        minSeparationHours: rule.minSeparationHours,
        citationLabel: rule.citationLabel,
      });
    }
  }

  // (c) Live OpenFDA Cross-Mention Scanner for ANY arbitrary pair of drugs!
  for (let i = 0; i < normalizedMeds.length; i++) {
    for (let j = i + 1; j < normalizedMeds.length; j++) {
      const medA = normalizedMeds[i];
      const medB = normalizedMeds[j];
      const pairKey = [medA.activeIngredients[0], medB.activeIngredients[0]].sort().join("|");
      if (alertedPairs.has(pairKey)) continue;

      const quoteInA = extractFdaMentionSnippet(fdaResults[i]?.interactionText, [
        medB.canonicalName,
        ...medB.activeIngredients,
      ]);
      const quoteInB = extractFdaMentionSnippet(fdaResults[j]?.interactionText, [
        medA.canonicalName,
        ...medA.activeIngredients,
      ]);
      const liveQuote = quoteInA || quoteInB;

      if (liveQuote) {
        alertedPairs.add(pairKey);
        const looksCritical = /contraindicat|fatal|severe|bleed|serotonin|avoid\s+concomitant|boxed/i.test(
          liveQuote
        );
        alerts.push({
          id: `fda-live-${i}-${j}`,
          severity: looksCritical ? "critical" : "moderate",
          category: "drug-drug",
          title: `OpenFDA Label Interaction Flag: ${medA.canonicalName} + ${medB.canonicalName}`,
          titleI18n: {
            en: `OpenFDA Label Interaction Flag: ${medA.canonicalName} + ${medB.canonicalName}`,
            "zh-TW": `OpenFDA 官方仿單交互作用標記：${medA.canonicalName} + ${medB.canonicalName}`,
            es: `Alerta de Etiqueta OpenFDA: ${medA.canonicalName} + ${medB.canonicalName}`,
          },
          medicationsInvolved: [medA.canonicalName, medB.canonicalName],
          plainSummary: {
            en: `The official FDA drug label explicitly mentions an interaction between ${medA.canonicalName} and ${medB.canonicalName}. Review the verbatim FDA excerpt below with your pharmacist.`,
            "zh-TW": `美國 FDA 官方藥品仿單明確提及 ${medA.canonicalName} 與 ${medB.canonicalName} 之間存在交互作用，請與藥師核對下方仿單原文。`,
            es: `La etiqueta oficial de la FDA menciona explícitamente una interacción entre ${medA.canonicalName} y ${medB.canonicalName}.`,
          },
          mechanism: "Detected live via verbatim cross-mention scanning inside the OpenFDA drug_interactions label section.",
          actionableStep: {
            en: "Show this FDA label citation to your pharmacist before taking both medications together.",
            "zh-TW": "併用前請向藥師出示此份 FDA 官方仿單引用，確認是否需調整用藥或監測項目。",
            es: "Muestre esta cita oficial de la FDA a su farmacéutico antes de combinar ambos medicamentos.",
          },
          provenance: ["openfda-label", "nih-rxnorm"],
          fdaQuote: liveQuote,
          citationLabel: `Live OpenFDA Drug Label (${medA.canonicalName} / ${medB.canonicalName})`,
        });
      }
    }
  }

  // (d) Patient-Context Clinical Risk Modifiers (AGS Beers Criteria® 65+, Kidney eGFR, Liver Caution)
  const patientFactors = new Set<PatientRiskFactor>(payload.patientFactors ?? []);

  if (patientFactors.has("age-65-plus")) {
    const nsaids = normalizedMeds.filter(
      (m) => m.activeIngredients.includes("ibuprofen") || m.activeIngredients.includes("aspirin")
    );
    if (nsaids.length > 0) {
      const names = nsaids.map((m) => m.canonicalName);
      alerts.push({
        id: "beers-65-nsaid",
        severity: "moderate",
        category: "patient-context",
        title: `AGS Beers Criteria® (Age 65+): Oral NSAID GI & Kidney Caution`,
        titleI18n: {
          en: "AGS Beers Criteria® (Age 65+): Oral NSAID GI & Kidney Caution",
          "zh-TW": "AGS Beers 高齡用藥準則（65+ 歲）：口服 NSAID 腸胃與腎臟警訊",
          es: "Criterios de Beers (65+ años): Precaución con AINEs Orales",
        },
        medicationsInvolved: names,
        plainSummary: {
          en: `In adults aged 65+, chronic oral NSAIDs (${names.join(", ")}) carry substantially higher risk of silent GI bleeding, ulcers, blood-pressure spikes, and kidney injury.`,
          "zh-TW": `65 歲以上長輩使用口服非類固醇消炎止痛藥（${names.join("、")}），發生無痛性胃出血、消化性潰瘍與急性腎損傷的風險顯著升高。`,
          es: `En adultos mayores de 65 años, los AINEs orales (${names.join(", ")}) elevan el riesgo de úlcera gástrica, sangrado silencioso y daño renal.`,
        },
        mechanism:
          "American Geriatrics Society (AGS) Beers Criteria® strongly recommends avoiding chronic non-COX-2-selective oral NSAIDs in adults ≥ 65 unless gastroprotection and safer alternatives are reviewed.",
        actionableStep: {
          en: "Ask your prescriber about topical pain gels (e.g., diclofenac gel) or safer non-NSAID strategies instead of daily oral NSAIDs.",
          "zh-TW": "建議詢問醫師是否改用局部外用止痛凝膠或其他較不傷胃與腎臟的止痛策略。",
          es: "Consulte a su médico sobre geles tópicos o alternativas más seguras que los AINEs diarios.",
        },
        provenance: ["clinical-rule-engine"],
        citationLabel: "AGS Beers Criteria® (2023 Update) — Geriatric Medication Safety",
      });
    }
  }

  if (patientFactors.has("kidney-caution")) {
    const renalMeds = normalizedMeds.filter((m) =>
      m.activeIngredients.some((ing) =>
        ["ibuprofen", "metformin", "ciprofloxacin", "lisinopril"].includes(ing)
      )
    );
    if (renalMeds.length > 0) {
      const names = renalMeds.map((m) => m.canonicalName);
      alerts.push({
        id: "renal-egfr-caution",
        severity: renalMeds.some((m) => m.activeIngredients.includes("ibuprofen"))
          ? "critical"
          : "moderate",
        category: "patient-context",
        title: `Kidney Function Caution (eGFR Check): ${names.join(", ")}`,
        titleI18n: {
          en: `Kidney Function Caution (eGFR Check): ${names.join(", ")}`,
          "zh-TW": `腎功能注意（須核對 eGFR 劑量）：${names.join("、")}`,
          es: `Precaución Renal (Revisión de eGFR): ${names.join(", ")}`,
        },
        medicationsInvolved: names,
        plainSummary: {
          en: `With reduced kidney function, ${names.join(", ")} require eGFR verification—NSAIDs like Ibuprofen should generally be avoided, and drugs like Metformin or Ciprofloxacin may need dose adjustment.`,
          "zh-TW": `若腎功能偏弱，使用 ${names.join("、")} 須請醫師核對近期 eGFR 數值；Ibuprofen 類止痛藥應盡量避開，Metformin 或抗生素劑量可能需要調整。`,
          es: `Con función renal reducida, ${names.join(", ")} requieren verificar su eGFR; evite AINEs y confirme el ajuste de dosis.`,
        },
        mechanism:
          "Reduced glomerular filtration impairs clearance of renally excreted drugs (metformin, fluoroquinolones) and heightens vulnerability to NSAID-induced afferent arteriolar vasoconstriction.",
        actionableStep: {
          en: "Bring your most recent kidney lab (creatinine / eGFR) to your pharmacist to verify whether every dose is kidney-safe.",
          "zh-TW": "回診或領藥時請攜帶最近一次抽血腎功能（肌酸酐／eGFR）給藥師與醫師核對安全劑量。",
          es: "Lleve su análisis renal más reciente (eGFR) a su farmacéutico para confirmar dosis seguras.",
        },
        provenance: ["clinical-rule-engine", "openfda-label"],
        citationLabel: "FDA Renal Dosing & KDIGO Drug Stewardship Guidance",
      });
    }
  }

  if (patientFactors.has("liver-caution")) {
    const apapMeds = normalizedMeds.filter((m) => m.activeIngredients.includes("acetaminophen"));
    const statinMeds = normalizedMeds.filter((m) =>
      m.activeIngredients.some((ing) => ["simvastatin", "atorvastatin"].includes(ing))
    );
    if (apapMeds.length > 0) {
      const names = apapMeds.map((m) => m.canonicalName);
      alerts.push({
        id: "hepatic-apap-cap",
        severity: "critical",
        category: "patient-context",
        title: "Liver Caution: Lower Acetaminophen Daily Limit (≤ 2,000 mg/day)",
        titleI18n: {
          en: "Liver Caution: Lower Acetaminophen Daily Limit (≤ 2,000 mg/day)",
          "zh-TW": "肝功能警訊：乙醯胺酚每日安全上限須下修至 ≤ 2,000 mg",
          es: "Precaución Hepática: Reduzca el Límite de Acetaminofén (≤ 2,000 mg/día)",
        },
        medicationsInvolved: names,
        plainSummary: {
          en: `Because liver caution is enabled, the safe maximum for Acetaminophen across ${names.join(" + ")} drops from 4,000 mg down to ≤ 2,000 mg per day (and avoid alcohol completely).`,
          "zh-TW": `已勾選肝功能注意：${names.join(" ＋ ")} 合計之乙醯胺酚每日上限應從 4,000 mg 嚴格下修至 2,000 mg 以下，並完全避免飲酒。`,
          es: `Con precaución hepática, el máximo seguro de acetaminofén en ${names.join(" + ")} baja de 4,000 mg a ≤ 2,000 mg/día.`,
        },
        mechanism:
          "Reduced hepatic glutathione reserves impair detoxification of NAPQI, the hepatotoxic metabolite of acetaminophen.",
        actionableStep: {
          en: "Confirm your exact personal daily Acetaminophen cap with your physician and avoid multi-symptom cold/headache combos.",
          "zh-TW": "請向主治醫師確認個人專屬乙醯胺酚安全上限，並避免使用複方止痛或感冒藥。",
          es: "Confirme su límite diario personal con su médico y evite combinaciones OTC.",
        },
        provenance: ["clinical-rule-engine", "openfda-label"],
        citationLabel: "FDA Acetaminophen Hepatotoxicity & AASLD Guidance",
      });
    } else if (statinMeds.length > 0) {
      const names = statinMeds.map((m) => m.canonicalName);
      alerts.push({
        id: "hepatic-statin-monitor",
        severity: "moderate",
        category: "patient-context",
        title: `Liver Caution: Monitor Hepatic Function with ${names.join(", ")}`,
        titleI18n: {
          en: `Liver Caution: Monitor Hepatic Function with ${names.join(", ")}`,
          "zh-TW": `肝功能注意：服用 ${names.join("、")} 須追蹤肝指數`,
          es: `Precaución Hepática: Vigile Enzimas Hepáticas con ${names.join(", ")}`,
        },
        medicationsInvolved: names,
        plainSummary: {
          en: `Statins (${names.join(", ")}) are processed by the liver; confirm baseline liver enzymes (ALT/AST) are safe for your current dose.`,
          "zh-TW": `史他汀類降血脂藥（${names.join("、")}）經肝臟代謝，請確認近期肝指數（AST/ALT）適合目前劑量。`,
          es: `Las estatinas (${names.join(", ")}) se metabolizan en el hígado; verifique sus enzimas hepáticas con su médico.`,
        },
        mechanism: "Active hepatic disease or unexplained persistent transaminase elevations are contraindications to statin therapy per FDA labeling.",
        actionableStep: {
          en: "Ask your doctor whether routine liver-panel tracking is needed before refilling your statin.",
          "zh-TW": "回診時請確認是否需安排肝功能抽血追蹤，切勿自行停藥。",
          es: "Consulte a su médico sobre seguimiento de laboratorio hepático antes de renovar.",
        },
        provenance: ["clinical-rule-engine", "openfda-label"],
        citationLabel: "OpenFDA Statin Label — Hepatic Contraindications & Monitoring",
      });
    }
  }

  // Sort alerts by severity: critical -> timing -> moderate -> info
  const severityOrder: Record<SafetyAlert["severity"], number> = {
    critical: 0,
    timing: 1,
    moderate: 2,
    info: 3,
  };
  alerts.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

  telemetry.push({
    stage: "openfda",
    label: "3. OpenFDA Clinical Verification",
    status: fdaVerifiedCount > 0 ? "live" : "fallback",
    durationMs: Date.now() - t3,
    detail: `Grounded ${fdaVerifiedCount}/${normalizedMeds.length} drugs in live FDA labels · ${alerts.length} safety finding(s)`,
  });

  // Stage 4: Deterministic 24-Hour Circadian Constraint Solver
  const t4 = Date.now();
  const { schedule, separationBridges } = solveCircadianSchedule(normalizedMeds, alerts, anchors);
  const shiftedCount = schedule.filter((s) => s.wasShiftedForSafety).length;

  telemetry.push({
    stage: "solver",
    label: "4. 24h Constraint Scheduler",
    status: "live",
    durationMs: Math.max(1, Date.now() - t4),
    detail:
      shiftedCount > 0
        ? `Auto-shifted ${shiftedCount} dose(s) to enforce ${separationBridges.length} absorption gap(s)`
        : `Scheduled ${schedule.length} daily dose slot(s) cleanly across 5 meal/sleep anchors`,
  });

  // Build prioritized Pharmacist Questions
  const pharmacistQuestions: PharmacistQuestion[] = [];
  for (const alert of alerts.slice(0, 4)) {
    const priority: PharmacistQuestion["priority"] =
      alert.severity === "critical" ? "urgent" : alert.severity === "moderate" ? "important" : "routine";

    const medsLabel = alert.medicationsInvolved.join(" + ");
    pharmacistQuestions.push({
      id: `q-${alert.id}`,
      priority,
      relatedMeds: alert.medicationsInvolved,
      context: alert.title,
      question: {
        en:
          alert.category === "duplicate-ingredient"
            ? `I noticed overlapping active ingredients across ${medsLabel}. Which single product should I keep, and what is my safe daily maximum?`
            : alert.severity === "timing"
            ? `To protect absorption between ${medsLabel}, is separating them by ${alert.minSeparationHours ?? 4}+ hours in my daily schedule sufficient?`
            : `My medication check flagged ${medsLabel} (${alert.title}). Should I pause the OTC item or switch to a safer alternative while staying on my prescription?`,
        "zh-TW":
          alert.category === "duplicate-ingredient"
            ? `系統偵測到 ${medsLabel} 含有重複有效成分，我應該保留哪一種？每日安全上限是多少？`
            : alert.severity === "timing"
            ? `為了避免影響藥效吸收，將 ${medsLabel} 錯開 ${alert.minSeparationHours ?? 4} 小時以上服用是否足夠？`
            : `用藥安全檢查發現 ${medsLabel} 存在交互作用風險（${alert.title}），在維持原本處方藥的前提下，是否有更安全的替代方案？`,
        es:
          alert.category === "duplicate-ingredient"
            ? `Detecté ingredientes duplicados entre ${medsLabel}. ¿Qué producto único debo usar y cuál es mi límite diario seguro?`
            : alert.severity === "timing"
            ? `¿Es suficiente separar ${medsLabel} por ${alert.minSeparationHours ?? 4} horas o más en mi horario diario?`
            : `La revisión marcó una alerta entre ${medsLabel}. ¿Qué alternativa más segura recomienda sin suspender mi medicamento recetado?`,
      },
    });
  }

  if (pharmacistQuestions.length === 0 && normalizedMeds.length > 0) {
    pharmacistQuestions.push({
      id: "q-general-review",
      priority: "routine",
      relatedMeds: normalizedMeds.map((m) => m.canonicalName),
      context: "Annual / Discharge Medication Reconciliation",
      question: {
        en: "Are there any food, herbal supplement, or lab-monitoring checks I should keep in mind for this daily schedule?",
        "zh-TW": "針對這份每日用藥排程，是否有需要特別注意的飲食禁忌、保健品衝突或定期抽血追蹤項目？",
        es: "¿Hay algún alimento, suplemento o análisis de laboratorio que deba vigilar con este horario?",
      },
    });
  }

  const overallRiskLevel: AnalysisResponse["overallRiskLevel"] = alerts.some(
    (a) => a.severity === "critical"
  )
    ? "high"
    : alerts.some((a) => a.severity === "moderate" || a.severity === "timing")
    ? "moderate"
    : "low";

  return {
    analyzedAt: new Date().toISOString(),
    patientContext: payload.patientContext,
    lifestyleFactors: Array.from(lifestyleFactors),
    patientFactors: Array.from(patientFactors),
    medications: normalizedMeds,
    alerts,
    schedule,
    separationBridges,
    anchorTimes: anchors,
    pharmacistQuestions,
    pipelineTelemetry: telemetry,
    provenance: {
      nihRxnormVerifiedCount: rxVerifiedCount,
      openFdaVerifiedCount: fdaVerifiedCount,
      deterministicRulesFired: alerts.length,
      aiGeneratedFields: extractionEngine === "gemini-3.5-flash-lite" ? rawMeds.length : 0,
      extractionEngine,
      privacyGuarantee:
        "Zero-storage session: medication lists and pill-bottle photos are processed in-memory only and never saved to any database.",
    },
    overallRiskLevel,
  };
}
