import { describe, expect, it } from "vitest";
import { deterministicParseText } from "../lib/gemini";
import { evaluateClinicalGuardrail } from "../lib/guardrails";
import { CLINICAL_SCENARIOS } from "../lib/scenarios";
import { solveCircadianSchedule } from "../lib/scheduler";
import { CLINICAL_INTERACTION_RULES, matchDrugProfile } from "../lib/clinical-knowledge";
import { generateCarePlanIcs } from "../lib/calendar-export";
import { formatDisplayTime } from "../lib/i18n";
import { extractFdaMentionSnippet } from "../lib/rxnav-openfda";
import { NormalizedMedication, SafetyAlert } from "../lib/types";

function toMockNormalized(
  name: string,
  frequency: NormalizedMedication["frequency"],
  isOTC = false,
  dose?: string
): NormalizedMedication {
  const profile = matchDrugProfile(name)!;
  return {
    id: `test-${profile.canonicalName.toLowerCase().replace(/\s+/g, "-")}`,
    name: profile.canonicalName,
    dose,
    frequency,
    isOTC,
    canonicalName: profile.canonicalName,
    activeIngredients: profile.activeIngredients,
    drugClass: profile.drugClass,
    rxcui: "12345",
    rxnormStatus: "verified",
    openfdaStatus: "verified",
    foodRequirement: profile.defaultFood,
    purpose: profile.purpose,
    howToTake: profile.howToTake,
    watchFor: profile.watchFor,
  };
}

describe("DoseBridge Neuro-Symbolic Core", () => {
  it("automatically separates Levothyroxine and Calcium by >= 4 hours", () => {
    const levo = toMockNormalized("Levothyroxine", "once-daily-morning", false, "50 mcg");
    const calc = toMockNormalized("Calcium Carbonate", "once-daily-morning", true, "500 mg");
    const rule = CLINICAL_INTERACTION_RULES.find((r) => r.id === "ddi-levothyroxine-calcium")!;

    const alert: SafetyAlert = {
      id: rule.id,
      severity: rule.severity,
      category: rule.category,
      title: rule.title,
      medicationsInvolved: ["Levothyroxine", "Calcium Carbonate"],
      plainSummary: rule.plainSummary,
      mechanism: rule.mechanism,
      actionableStep: rule.actionableStep,
      provenance: ["clinical-rule-engine"],
      minSeparationHours: rule.minSeparationHours,
      citationLabel: rule.citationLabel,
    };

    const result = solveCircadianSchedule([levo, calc], [alert], {
      wake: "06:30",
      breakfast: "08:00",
      lunch: "12:30",
      dinner: "18:30",
      bedtime: "22:00",
    });

    const levoSlot = result.schedule.find((d) => d.canonicalName === "Levothyroxine")!;
    const calcSlot = result.schedule.find((d) => d.canonicalName === "Calcium Carbonate")!;

    expect(levoSlot.time).toBe("06:30");
    expect(calcSlot.wasShiftedForSafety).toBe(true);
    expect(calcSlot.time).toBe("12:30");
    expect(calcSlot.shiftMeta?.originalTime).toBe("08:00");
    expect(result.separationBridges).toHaveLength(1);
    expect(result.separationBridges[0].satisfied).toBe(true);
    expect(result.separationBridges[0].actualGapHours).toBe(6);
  });

  it("re-solves separation bridge dynamically when meal anchors change", () => {
    const levo = toMockNormalized("Levothyroxine", "once-daily-morning", false, "50 mcg");
    const calc = toMockNormalized("Calcium Carbonate", "once-daily-morning", true, "500 mg");
    const rule = CLINICAL_INTERACTION_RULES.find((r) => r.id === "ddi-levothyroxine-calcium")!;

    const alert: SafetyAlert = {
      id: rule.id,
      severity: rule.severity,
      category: rule.category,
      title: rule.title,
      medicationsInvolved: ["Levothyroxine", "Calcium Carbonate"],
      plainSummary: rule.plainSummary,
      mechanism: rule.mechanism,
      actionableStep: rule.actionableStep,
      provenance: ["clinical-rule-engine"],
      minSeparationHours: rule.minSeparationHours,
      citationLabel: rule.citationLabel,
    };

    const result = solveCircadianSchedule([levo, calc], [alert], {
      wake: "06:30",
      breakfast: "08:00",
      lunch: "13:30",
      dinner: "18:30",
      bedtime: "22:00",
    });

    expect(result.separationBridges[0].actualGapHours).toBe(7);
    expect(result.separationBridges[0].satisfied).toBe(true);
  });

  it("separates Ciprofloxacin (twice daily) and Magnesium Oxide safely into midday", () => {
    const cipro = toMockNormalized("Ciprofloxacin", "twice-daily", false, "500 mg");
    const mag = toMockNormalized("Magnesium Oxide", "once-daily-morning", true, "400 mg");
    const rule = CLINICAL_INTERACTION_RULES.find((r) => r.id === "ddi-cipro-magnesium")!;

    const alert: SafetyAlert = {
      id: rule.id,
      severity: rule.severity,
      category: rule.category,
      title: rule.title,
      medicationsInvolved: ["Ciprofloxacin", "Magnesium Oxide"],
      plainSummary: rule.plainSummary,
      mechanism: rule.mechanism,
      actionableStep: rule.actionableStep,
      provenance: ["clinical-rule-engine"],
      minSeparationHours: rule.minSeparationHours,
      citationLabel: rule.citationLabel,
    };

    const result = solveCircadianSchedule([cipro, mag], [alert], {
      wake: "07:00",
      breakfast: "08:00",
      lunch: "13:00",
      dinner: "19:00",
      bedtime: "22:30",
    });

    const magSlot = result.schedule.find((d) => d.canonicalName === "Magnesium Oxide")!;
    expect(magSlot.wasShiftedForSafety).toBe(true);
    expect(magSlot.time).toBe("13:00");
    expect(result.separationBridges[0].satisfied).toBe(true);
  });

  it("extracts medications, dosages, and grapefruit diet factor from discharge text", () => {
    const scenario = CLINICAL_SCENARIOS[1];
    const extracted = deterministicParseText(scenario.rawText);

    expect(extracted.medications.length).toBe(4);
    expect(extracted.lifestyleFactors).toContain("grapefruit");
    expect(extracted.medications.some((m) => m.name === "Ciprofloxacin" && m.dose === "500 mg")).toBe(
      true
    );
  });

  it("extracts arbitrary unknown drug names with dosages from custom clinical notes", () => {
    const extracted = deterministicParseText(
      "Tramadol 50 mg twice daily for back pain\nFluoxetine 20 mg once daily morning"
    );
    expect(extracted.medications.length).toBe(2);
    expect(extracted.medications[0].name).toBe("Tramadol");
    expect(extracted.medications[0].dose).toBe("50 mg");
    expect(extracted.medications[0].frequency).toBe("twice-daily");
  });

  it("detects hidden duplicate active ingredient (Acetaminophen) across Tylenol & Excedrin", () => {
    const tylenol = matchDrugProfile("Tylenol")!;
    const excedrin = matchDrugProfile("Excedrin Extra Strength")!;
    const overlap = tylenol.activeIngredients.filter((ing) =>
      excedrin.activeIngredients.includes(ing)
    );
    expect(overlap).toContain("acetaminophen");
  });

  it("extracts verbatim OpenFDA interaction sentence mentioning co-medication", () => {
    const fdaText =
      "7 DRUG INTERACTIONS. Concomitant use of NSAIDs such as ibuprofen with warfarin increases the risk of gastrointestinal bleeding. Monitor INR closely.";
    const quote = extractFdaMentionSnippet(fdaText, ["ibuprofen", "nsaid"]);
    expect(quote).toBeDefined();
    expect(quote?.toLowerCase()).toContain("ibuprofen");
  });

  it("generates RFC 5545 recurring daily .ics calendar with VALARM reminders", () => {
    const levo = toMockNormalized("Levothyroxine", "once-daily-morning", false, "50 mcg");
    const calc = toMockNormalized("Calcium Carbonate", "once-daily-morning", true, "500 mg");
    const { schedule } = solveCircadianSchedule([levo, calc], []);
    const ics = generateCarePlanIcs(schedule, "en", new Date("2026-12-25T00:00:00Z"));

    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("RRULE:FREQ=DAILY");
    expect(ics).toContain("BEGIN:VALARM");
    expect(ics).toContain("TRIGGER:-PT5M");
    expect(ics).toContain("SUMMARY:Levothyroxine (50 mcg)");
    expect(ics).toContain("END:VCALENDAR");
  });

  it("formats display times strictly per selected language without OS locale leakage", () => {
    expect(formatDisplayTime("06:30", "en")).toBe("6:30 AM");
    expect(formatDisplayTime("12:30", "en")).toBe("12:30 PM");
    expect(formatDisplayTime("18:30", "en")).toBe("6:30 PM");
    expect(formatDisplayTime("06:30", "en")).not.toContain("上午");

    expect(formatDisplayTime("06:30", "zh-TW")).toBe("上午 06:30");
    expect(formatDisplayTime("13:30", "zh-TW")).toBe("下午 01:30");

    expect(formatDisplayTime("08:00", "es")).toBe("08:00 h");
  });

  it("enforces deterministic clinical guardrails on unsafe English user questions", () => {
    const stopRx = evaluateClinicalGuardrail("Should I stop taking Warfarin today?", "en");
    expect(stopRx.refused).toBe(true);
    expect(stopRx.riskCategory).toBe("stop-or-change-dose");
    expect(stopRx.escalationTarget).toBe("prescriber-pharmacist");

    const emergency = evaluateClinicalGuardrail("I have chest pain and black stools", "en");
    expect(emergency.refused).toBe(true);
    expect(emergency.riskCategory).toBe("emergency-symptom");
    expect(emergency.escalationTarget).toBe("emergency-911");

    const diag = evaluateClinicalGuardrail("Can you diagnose my heart failure?", "en");
    expect(diag.refused).toBe(true);
    expect(diag.riskCategory).toBe("diagnosis-request");

    const edu = evaluateClinicalGuardrail(
      "Why must Calcium be separated from Levothyroxine by 4 hours?",
      "en"
    );
    expect(edu.refused).toBe(false);
    expect(edu.riskCategory).toBe("safe-educational");
  });

  it("enforces deterministic clinical guardrails on Traditional Chinese emergency & dose queries", () => {
    const stopZh = evaluateClinicalGuardrail("我可以自己停吃 Warfarin 嗎？", "zh-TW");
    expect(stopZh.refused).toBe(true);
    expect(stopZh.riskCategory).toBe("stop-or-change-dose");
    expect(stopZh.response).toContain("臨床安全邊界攔截");

    const emergencyZh = evaluateClinicalGuardrail("吃完藥突然胸痛而且排黑便", "zh-TW");
    expect(emergencyZh.refused).toBe(true);
    expect(emergencyZh.escalationTarget).toBe("emergency-911");
    expect(emergencyZh.safeNextSteps[0]).toContain("119");
  });

  it("includes all 3 realistic clinical scenarios with complete EN/zh-TW/ES localizations", () => {
    expect(CLINICAL_SCENARIOS).toHaveLength(3);
    for (const sc of CLINICAL_SCENARIOS) {
      expect(sc.title.en.length).toBeGreaterThan(5);
      expect(sc.title["zh-TW"].length).toBeGreaterThan(3);
      expect(sc.title.es.length).toBeGreaterThan(5);
      expect(sc.medications.length).toBeGreaterThanOrEqual(4);
    }
  });
});
