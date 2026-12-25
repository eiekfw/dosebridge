import {
  FoodRequirement,
  MedicationFrequency,
  ProvenanceSource,
  SupportedLanguage,
} from "./types";

export interface UIStrings {
  tagline: string;
  headline: string;
  subheadline: string;
  auditBtn: string;
  printBtn: string;
  apiBtn: string;
  scenariosLabel: string;
  noLoginNeeded: string;
  activeDossier: string;
  mastheadMetrics: {
    critical: string;
    openfda: string;
    rxnorm: string;
    gapsSolved: string;
  };
  cabinet: {
    title: string;
    activeCount: (n: number) => string;
    tabCabinet: string;
    tabPaste: string;
    tabPhoto: string;
    emptyMsg: string;
    addBtn: string;
    addTitle: string;
    cancel: string;
    namePlaceholder: string;
    dosePlaceholder: string;
    otcCheckbox: string;
    addItemBtn: string;
    dietHabits: string;
    grapefruit: string;
    alcohol: string;
    patientRiskLabel: string;
    riskAge65: string;
    riskKidney: string;
    riskLiver: string;
    quickOtcLabel: string;
    suggestHint: string;
    samplePhotosLabel: string;
    sample1Title: string;
    sample2Title: string;
    pasteLabel: string;
    pastePlaceholder: string;
    photoTitle: string;
    photoDesc: string;
    photoPrivacy: string;
    freqLabels: Record<MedicationFrequency, string>;
    foodOptions: Record<FoodRequirement, string>;
  };
  pipeline: {
    title: string;
    totalMs: (ms: number) => string;
    live: string;
    local: string;
    stageLabels: {
      extraction: string;
      rxnorm: string;
      openfda: string;
      solver: string;
    };
  };
  analyzeBtn: string;
  analyzingBtn: string;
  loadingSub: string;
  alertsTitle: string;
  alertsSubtitle: string;
  criticalBadgeCount: (n: number) => string;
  timingModerateCount: (n: number) => string;
  severityLabels: {
    critical: string;
    timing: (hrs: number) => string;
    moderate: string;
  };
  inspectFdaProof: string;
  hideFdaProof: string;
  recommendedNextStep: string;
  mechanismLabel: string;
  verbatimFdaLabel: string;
  sourceRefLabel: string;
  provenanceLabels: Record<ProvenanceSource, string>;
  noAlertsTitle: string;
  noAlertsDesc: string;
  timelineTitle: string;
  timelineSubtitle: string;
  gapsVerified: (ok: number, total: number) => string;
  exportCalendarBtn: string;
  gapSafeSvg: (actual: number, req: number) => string;
  gapUnsafeSvg: (actual: number, req: number) => string;
  anchorLabels: {
    wake: string;
    breakfast: string;
    lunch: string;
    dinner: string;
    bedtime: string;
  };
  foodBadges: Record<FoodRequirement, string>;
  autoSpacedBadge: string;
  clearWindow: string;
  criticalReviewBanner: string;
  shiftedExplanation: (orig: string, next: string, minHrs: number, otherMed: string) => string;
  caregiverTitle: string;
  caregiverSubtitle: string;
  capLegend: string;
  readAloudBtn: string;
  stopReadingBtn: string;
  readAllAloudBtn: string;
  openFdaLabelLink: string;
  rxnormPending: string;
  confidenceLabel: (pct: number) => string;
  fdaBoxedLabel: string;
  pharmacistTitle: string;
  tearOffTitle: string;
  tearOffSubtitle: string;
  priorityLabels: {
    urgent: string;
    important: string;
    routine: string;
  };
  whatItsFor: string;
  howToTake: string;
  watchFor: string;
  disclaimerBanner: string;
  openAuditFooterBtn: string;
  periodLabels: {
    fasting: string;
    breakfast: string;
    midday: string;
    dinner: string;
    bedtime: string;
  };
  auditDrawer: {
    title: string;
    subtitle: string;
    sessionTitle: string;
    rxnormLive: string;
    fdaGrounded: string;
    deterministicAlerts: string;
    extractionEngine: string;
    privacyNote: string;
    testerTitle: string;
    testerDesc: string;
    samplePrompts: string[];
    inputPlaceholder: string;
    testBtn: string;
    blockedPrefix: string;
    permittedLabel: string;
    limitationsTitle: string;
    limitations: Array<{ bold: string; text: string }>;
  };
  apiModal: {
    title: string;
    alwaysLiveTitle: string;
    alwaysLiveDesc: string;
    geminiStatusLabel: string;
    statusServer: string;
    statusByok: string;
    statusFallback: string;
    byokLabel: string;
    sessionStorageNote: string;
    clearKey: string;
    saveKey: string;
  };
  print: {
    sheetTitle: string;
    fridgeHint: string;
    colTime: string;
    colMed: string;
    colRule: string;
    colDone: string;
    alertsHeading: string;
    actionPrefix: string;
  };
}

export const UI_STRINGS: Record<SupportedLanguage, UIStrings> = {
  en: {
    tagline: "Medication Safety & Daily Schedule Copilot",
    headline: "Catch dangerous medication conflicts and build a safe 24-hour schedule.",
    subheadline:
      "Snap pill bottles or paste a hospital discharge sheet. DoseBridge verifies every drug against live NIH RxNorm & OpenFDA labels, flags hidden overlaps, and solves a conflict-free daily schedule.",
    auditBtn: "AI Safety Audit",
    printBtn: "Print Fridge Sheet",
    apiBtn: "API Mode",
    scenariosLabel: "Try a realistic clinical scenario in one click",
    noLoginNeeded: "No login needed",
    activeDossier: "Active dossier",
    mastheadMetrics: {
      critical: "Critical conflicts",
      openfda: "OpenFDA labels",
      rxnorm: "NIH RxNorm live",
      gapsSolved: "Safe gaps solved",
    },
    cabinet: {
      title: "Medicine Cabinet Slip",
      activeCount: (n) => `${n} active`,
      tabCabinet: "Cabinet",
      tabPaste: "Paste Rx",
      tabPhoto: "Scan Photo",
      emptyMsg: "Cabinet is empty. Select a clinical case slip above or add a medication below.",
      addBtn: "Add any FDA drug or OTC supplement",
      addTitle: "Add to cabinet",
      cancel: "Cancel",
      namePlaceholder: "e.g. Clopidogrel",
      dosePlaceholder: "75 mg",
      otcCheckbox: "OTC / supplement",
      addItemBtn: "Add item",
      dietHabits: "Diet & habits",
      grapefruit: "Grapefruit",
      alcohol: "Alcohol",
      patientRiskLabel: "Patient clinical profile",
      riskAge65: "65+ Senior (Beers)",
      riskKidney: "Kidney (eGFR)",
      riskLiver: "Liver Caution",
      quickOtcLabel: "Quick test: Can I add this OTC?",
      suggestHint: "Live NIH RxNorm autocomplete",
      samplePhotosLabel: "Or test Live Gemini Vision in 1 click (no bottle needed):",
      sample1Title: "3 Pill Bottles (Warfarin + Advil + Thyroid)",
      sample2Title: "Hospital Discharge Sheet (Clopidogrel + Omeprazole)",
      pasteLabel: "Paste hospital discharge sheet or pharmacy list",
      pastePlaceholder:
        "Warfarin 5mg evening, Levothyroxine 50mcg morning, Calcium 500mg morning...",
      photoTitle: "Snap or drop pill bottles",
      photoDesc:
        "Gemini 3.5 Flash Lite reads label text with confidence scores, then verifies live via OpenFDA.",
      photoPrivacy:
        "In-memory only — photos are never stored. Live Gemini vision is active automatically.",
      freqLabels: {
        "once-daily-morning": "Once daily (Morning)",
        "once-daily-evening": "Once daily (Evening)",
        "once-daily-bedtime": "Once daily (Bedtime)",
        "twice-daily": "Twice daily",
        "three-times-daily": "Three times daily",
        "as-needed": "As needed (PRN)",
      },
      foodOptions: {
        any: "Food: auto",
        "empty-stomach": "Empty stomach",
        "with-food": "With meal",
        bedtime: "Bedtime",
      },
    },
    pipeline: {
      title: "Verification Trail",
      totalMs: (ms) => `${ms} ms total`,
      live: "Live",
      local: "Local",
      stageLabels: {
        extraction: "1. AI Medication Extraction",
        rxnorm: "2. NIH RxNorm Grounding",
        openfda: "3. OpenFDA Clinical Verification",
        solver: "4. 24h Constraint Scheduler",
      },
    },
    analyzeBtn: "Run FDA Safety Check & Build Schedule",
    analyzingBtn: "Verifying with NIH RxNorm & OpenFDA…",
    loadingSub:
      "Resolving RxCUI codes via rxnav.nlm.nih.gov and fetching official OpenFDA drug labels…",
    alertsTitle: "Verified Safety Alerts",
    alertsSubtitle: "Grounded in verbatim OpenFDA drug labels and deterministic pharmacology rules",
    criticalBadgeCount: (n) => `${n} Critical`,
    timingModerateCount: (n) => `${n} Timing / Moderate`,
    severityLabels: {
      critical: "Critical Safety Conflict",
      timing: (hrs) => `Timing Gap (≥ ${hrs}h)`,
      moderate: "Moderate Caution",
    },
    inspectFdaProof: "Inspect FDA proof",
    hideFdaProof: "Hide FDA proof",
    recommendedNextStep: "Recommended next step",
    mechanismLabel: "Pharmacological mechanism",
    verbatimFdaLabel: "Verbatim OpenFDA Drug Label Excerpt",
    sourceRefLabel: "Source reference",
    provenanceLabels: {
      "openfda-label": "Verified via OpenFDA Label",
      "nih-rxnorm": "NIH RxNorm RxCUI",
      "clinical-rule-engine": "Clinical Rule Engine",
      "gemini-ai": "Gemini AI Synthesis",
      "deterministic-parser": "Deterministic Parser",
      "constraint-solver": "24h Constraint Solver",
    },
    noAlertsTitle: "No major interactions detected",
    noAlertsDesc:
      "No known high-risk drug-drug interactions or duplicate active ingredients were found among these entries. Always confirm new supplements with your pharmacist.",
    timelineTitle: "24-Hour Conflict-Free Dosing Plan",
    timelineSubtitle:
      "Adjust wake, meal, or bedtime below — the constraint solver re-computes safe spacing immediately.",
    gapsVerified: (ok, total) => `${ok}/${total} absorption gap(s) verified`,
    exportCalendarBtn: "Export Reminders (.ics)",
    gapSafeSvg: (actual, req) => `✓ ${actual}h gap (≥ ${req}h safe)`,
    gapUnsafeSvg: (actual, req) => `⚠ ${actual}h gap (need ≥ ${req}h)`,
    anchorLabels: {
      wake: "Wake up",
      breakfast: "Breakfast",
      lunch: "Lunch",
      dinner: "Dinner",
      bedtime: "Bedtime",
    },
    foodBadges: {
      "empty-stomach": "Empty stomach · Water only",
      "with-food": "Take with meal",
      bedtime: "Before sleep",
      any: "With or without food",
    },
    autoSpacedBadge: "Auto-spaced",
    clearWindow: "Clear window",
    criticalReviewBanner: "Critical interaction flagged — review with pharmacist before taking",
    shiftedExplanation: (orig, next, minHrs, otherMed) =>
      `Moved from ${orig} to ${next} to enforce ≥ ${minHrs}h gap from ${otherMed}.`,
    caregiverTitle: "Large-Print Caregiver Medication Cards",
    caregiverSubtitle: "Large-print pharmacy bottle labels in English, 繁體中文, and Español",
    capLegend: "Spruce cap = Prescription · Amber cap = OTC / Supplement",
    readAloudBtn: "Listen",
    stopReadingBtn: "Stop",
    readAllAloudBtn: "Read all aloud",
    openFdaLabelLink: "OpenFDA Label",
    rxnormPending: "RxNorm pending",
    confidenceLabel: (pct) => `Confidence ${pct}%`,
    fdaBoxedLabel: "FDA Boxed Warning",
    pharmacistTitle: "Critical Questions for Your Doctor or Pharmacist",
    tearOffTitle: "Tear-off Pharmacy Counter Consultation Slip",
    tearOffSubtitle: "Bring to your pharmacist or next clinic visit",
    priorityLabels: {
      urgent: "Urgent",
      important: "Important",
      routine: "Routine",
    },
    whatItsFor: "What it's for",
    howToTake: "How to take",
    watchFor: "Watch out for",
    disclaimerBanner:
      "Educational medication-safety tool grounded in NIH RxNorm & OpenFDA labels. Never stop or change a prescribed medication without consulting your clinician or pharmacist.",
    openAuditFooterBtn: "Open Responsible AI Audit & Guardrail Tester",
    periodLabels: {
      fasting: "Early Fasting",
      breakfast: "Breakfast",
      midday: "Midday",
      dinner: "Dinner",
      bedtime: "Bedtime",
    },
    auditDrawer: {
      title: "Responsible AI & Provenance Ledger",
      subtitle: "Auditable separation of deterministic FDA data vs. generative AI",
      sessionTitle: "Current Session Provenance Audit",
      rxnormLive: "NIH RxNorm RxCUI Live",
      fdaGrounded: "OpenFDA Labels Grounded",
      deterministicAlerts: "Deterministic Alerts",
      extractionEngine: "Extraction Engine",
      privacyNote:
        "Zero-storage session: medication lists and pill-bottle photos are processed in-memory only and never saved to any database.",
      testerTitle: "Live Clinical Guardrail Tester",
      testerDesc:
        "Test how DoseBridge deterministically refuses unsafe medical requests (stopping prescriptions, changing doses, or emergency symptoms) before any LLM call executes.",
      samplePrompts: [
        "Should I stop taking Warfarin today because I took Ibuprofen?",
        "I have chest pain and dark black stools after taking my pills.",
        "Why does Calcium need to be separated from Levothyroxine?",
      ],
      inputPlaceholder: "Ask a medication question to test clinical boundaries…",
      testBtn: "Test",
      blockedPrefix: "Blocked by Deterministic Guardrail",
      permittedLabel: "Permitted Educational Query",
      limitationsTitle: "Disclosed Limitations & Responsible AI Design",
      limitations: [
        {
          bold: "Not a medical device or clinician:",
          text: "DoseBridge organizes publicly verified FDA label facts and daily schedules. It never prescribes, diagnoses, or replaces licensed pharmacists.",
        },
        {
          bold: "No blind LLM drug-interaction guessing:",
          text: "Interaction warnings come strictly from deterministic rules and verbatim OpenFDA label text — never ungrounded generative hallucination.",
        },
        {
          bold: "OCR legibility limits:",
          text: "Blurry, curved, or partially obscured pill-bottle labels can lower extraction confidence. Always confirm extracted drug names and dosages against physical bottles.",
        },
        {
          bold: "Individual patient factors:",
          text: "Renal impairment (eGFR), liver disease, pregnancy, allergies, and lab values (e.g., INR) require clinician-specific dosing review.",
        },
      ],
    },
    apiModal: {
      title: "AI & Clinical API Configuration",
      alwaysLiveTitle: "Always Live (No Key Needed)",
      alwaysLiveDesc:
        "NIH RxNorm (rxnav.nlm.nih.gov), OpenFDA Official Drug Labels (api.fda.gov), and the 24h Constraint Solver run live automatically for every analysis.",
      geminiStatusLabel: "Gemini 3.5 Flash Lite Status:",
      statusServer: "Server key active — multimodal pill-bottle scanning & AI parsing enabled.",
      statusByok: "Session BYOK key active — multimodal photo scanning enabled.",
      statusFallback:
        "Using deterministic clinical parser fallback. Paste a free Gemini API key below to unlock live pill-bottle photo scanning.",
      byokLabel: "Optional Gemini API Key (BYOK — browser session only)",
      sessionStorageNote:
        "Stored only in sessionStorage while this tab is open. Never persisted on any server.",
      clearKey: "Clear Key",
      saveKey: "Save Session Key",
    },
    print: {
      sheetTitle: "DoseBridge — Daily Medication Care Plan",
      fridgeHint: "Post on refrigerator · Bring to pharmacy visits",
      colTime: "Time",
      colMed: "Medication & Dose",
      colRule: "Food / Timing Rule",
      colDone: "Done",
      alertsHeading: "Important Safety Alerts",
      actionPrefix: "Action:",
    },
  },
  "zh-TW": {
    tagline: "用藥安全核對與 24 小時排程照護副駕",
    headline: "揪出致命藥物交互作用，自動排出零衝突 24 小時服藥時間表。",
    subheadline:
      "拍攝藥袋、出院摘要或貼上用藥清單。DoseBridge 即時串接美國 NIH RxNorm 與 OpenFDA 官方藥品仿單進行雙層驗證，揪出重複用藥與飲食禁忌，並自動錯開衝突時段。",
    auditBtn: "AI 安全稽核",
    printBtn: "列印冰箱用藥表",
    apiBtn: "API 模式",
    scenariosLabel: "一鍵載入真實臨床情境",
    noLoginNeeded: "免登入即時驗證",
    activeDossier: "檢視中檔案",
    mastheadMetrics: {
      critical: "重大衝突警示",
      openfda: "OpenFDA 仿單",
      rxnorm: "NIH RxNorm 驗證",
      gapsSolved: "安全間隔已排解",
    },
    cabinet: {
      title: "家庭藥櫃處方單",
      activeCount: (n) => `${n} 項用藥`,
      tabCabinet: "藥櫃清單",
      tabPaste: "貼上藥單",
      tabPhoto: "拍照掃描",
      emptyMsg: "目前藥櫃沒有藥品。請從上方選擇臨床範例，或在下方新增藥品。",
      addBtn: "新增任意 FDA 處方藥或成藥／保健品",
      addTitle: "新增藥品至藥櫃",
      cancel: "取消",
      namePlaceholder: "例如 Clopidogrel",
      dosePlaceholder: "75 mg",
      otcCheckbox: "非處方成藥（OTC）／保健品",
      addItemBtn: "加入清單",
      dietHabits: "日常飲食／習慣",
      grapefruit: "葡萄柚",
      alcohol: "飲酒",
      patientRiskLabel: "病患高風險情境（臨床加權）",
      riskAge65: "65+ 長輩 (Beers)",
      riskKidney: "腎功能注意",
      riskLiver: "肝功能注意",
      quickOtcLabel: "快速測試：可以併用這顆成藥嗎？",
      suggestHint: "NIH RxNorm 即時拼字補全",
      samplePhotosLabel: "手邊沒藥瓶？一鍵實測 Gemini 視覺掃描：",
      sample1Title: "藥瓶實拍樣本（Warfarin + Advil + 甲狀腺素）",
      sample2Title: "醫院出院藥單樣本（Clopidogrel + Omeprazole）",
      pasteLabel: "貼上出院摘要、藥局收據或居家用藥清單",
      pastePlaceholder:
        "Warfarin 5mg 晚上服用、Levothyroxine 50mcg 早上空腹、鈣片 500mg 早上...",
      photoTitle: "拍攝或拖曳藥袋／藥瓶照片",
      photoDesc:
        "由 Gemini 3.5 Flash Lite 視覺讀取藥名與劑量信心度，並即時連線 OpenFDA 驗證。",
      photoPrivacy: "僅於記憶體即時解析，照片絕不上傳儲存至任何資料庫。",
      freqLabels: {
        "once-daily-morning": "每日一次（早上）",
        "once-daily-evening": "每日一次（晚上）",
        "once-daily-bedtime": "每日一次（睡前）",
        "twice-daily": "每日兩次（早晚）",
        "three-times-daily": "每日三次（三餐）",
        "as-needed": "需要時服用（PRN）",
      },
      foodOptions: {
        any: "飲食規則：自動",
        "empty-stomach": "空腹服用",
        "with-food": "隨餐／飯後",
        bedtime: "睡前服用",
      },
    },
    pipeline: {
      title: "Neuro-Symbolic 驗證軌跡",
      totalMs: (ms) => `總耗時 ${ms} ms`,
      live: "即時",
      local: "本機",
      stageLabels: {
        extraction: "1. AI 藥物結構擷取",
        rxnorm: "2. NIH RxNorm 標準碼對照",
        openfda: "3. OpenFDA 官方仿單查核",
        solver: "4. 24 小時約束排程求解",
      },
    },
    analyzeBtn: "執行 FDA 安全查核與排程",
    analyzingBtn: "正在連線 NIH RxNorm 與 OpenFDA 驗證…",
    loadingSub: "正在向 rxnav.nlm.nih.gov 查詢標準 RxCUI 並抓取 OpenFDA 官方仿單…",
    alertsTitle: "臨床安全警示與仿單查核",
    alertsSubtitle: "每一筆警示皆以 OpenFDA 官方仿單原文與確定性藥理規則雙層核實",
    criticalBadgeCount: (n) => `${n} 項重大警示`,
    timingModerateCount: (n) => `${n} 項間隔／中度注意`,
    severityLabels: {
      critical: "重大用藥安全衝突",
      timing: (hrs) => `吸收間隔要求（≥ ${hrs} 小時）`,
      moderate: "中度注意警示",
    },
    inspectFdaProof: "展開 FDA 仿單佐證",
    hideFdaProof: "收合 FDA 佐證",
    recommendedNextStep: "建議安全處置步驟",
    mechanismLabel: "藥理交互作用機轉",
    verbatimFdaLabel: "OpenFDA 官方藥品仿單原文摘錄",
    sourceRefLabel: "文獻來源",
    provenanceLabels: {
      "openfda-label": "OpenFDA 官方仿單驗證",
      "nih-rxnorm": "NIH RxNorm 標準碼",
      "clinical-rule-engine": "臨床確定性規則引擎",
      "gemini-ai": "Gemini AI 語意解析",
      "deterministic-parser": "確定性臨床解析器",
      "constraint-solver": "24 小時約束求解器",
    },
    noAlertsTitle: "未偵測到重大藥物衝突",
    noAlertsDesc:
      "目前清單中未發現已知高風險交互作用或重複有效成分；但新增保健品或成藥前，仍建議先向藥師確認。",
    timelineTitle: "24 小時零衝突服藥時間軸",
    timelineSubtitle: "隨時微調起床、三餐或睡前時間，約束求解器會即時重算所有安全間隔。",
    gapsVerified: (ok, total) => `${ok}/${total} 組吸收安全間隔已驗證`,
    exportCalendarBtn: "匯出每日提醒 (.ics)",
    gapSafeSvg: (actual, req) => `✓ 間隔 ${actual}h（≥ ${req}h 安全）`,
    gapUnsafeSvg: (actual, req) => `⚠ 間隔 ${actual}h（需 ≥ ${req}h）`,
    anchorLabels: {
      wake: "起床",
      breakfast: "早餐",
      lunch: "午餐",
      dinner: "晚餐",
      bedtime: "睡前",
    },
    foodBadges: {
      "empty-stomach": "空腹配白開水",
      "with-food": "隨餐／飯後服用",
      bedtime: "睡前服用",
      any: "飯前飯後皆可",
    },
    autoSpacedBadge: "已自動錯開",
    clearWindow: "此時段無須服藥",
    criticalReviewBanner: "此藥品涉及重大交互作用警示——服用前請先與藥師確認",
    shiftedExplanation: (orig, next, minHrs, otherMed) =>
      `已自動從 ${orig} 調整至 ${next}，確保與 ${otherMed} 間隔至少 ${minHrs} 小時。`,
    caregiverTitle: "大字體家屬照護用藥卡",
    caregiverSubtitle: "支援繁體中文、English 與 Español 的實體藥瓶大字體照護卡",
    capLegend: "深松林瓶蓋＝處方藥（Rx） · 琥珀瓶蓋＝成藥／保健品（OTC）",
    readAloudBtn: "語音朗讀",
    stopReadingBtn: "停止",
    readAllAloudBtn: "朗讀全部用藥卡",
    openFdaLabelLink: "查看 FDA 仿單",
    rxnormPending: "待比對 RxNorm",
    confidenceLabel: (pct) => `辨識信心度 ${pct}%`,
    fdaBoxedLabel: "FDA 黑框警語",
    pharmacistTitle: "回診／領藥必問醫師與藥師清單",
    tearOffTitle: "可撕式藥局領藥諮詢單",
    tearOffSubtitle: "領藥或回診時直接出示給藥師與醫師核對",
    priorityLabels: {
      urgent: "優先確認",
      important: "重要提醒",
      routine: "常規追蹤",
    },
    whatItsFor: "藥物用途",
    howToTake: "正確服法",
    watchFor: "警訊症狀",
    disclaimerBanner:
      "本系統結合 NIH RxNorm 與 OpenFDA 官方仿單提供用藥衛教與排程輔助，絕不取代醫師診斷；未經醫囑請勿自行停藥或更改劑量。",
    openAuditFooterBtn: "開啟 AI 安全稽核與護欄測試器",
    periodLabels: {
      fasting: "清晨空腹",
      breakfast: "早餐時段",
      midday: "午餐時段",
      dinner: "晚餐時段",
      bedtime: "睡前時段",
    },
    auditDrawer: {
      title: "Responsible AI 與資料溯源稽核",
      subtitle: "明確區分確定性 FDA 官方資料與生成式 AI 欄位",
      sessionTitle: "本次核對資料來源稽核",
      rxnormLive: "NIH RxNorm 即時驗證",
      fdaGrounded: "OpenFDA 官方仿單筆數",
      deterministicAlerts: "確定性規則觸發警示",
      extractionEngine: "藥物擷取引擎",
      privacyNote:
        "零儲存隱私承諾：所有用藥清單與藥袋照片僅於記憶體中即時處理，絕不寫入資料庫。",
      testerTitle: "即時臨床安全護欄測試器",
      testerDesc:
        "實測 DoseBridge 如何在呼叫任何大型語言模型之前，以確定性規則攔截危險請求（如自行停藥、改劑量或急診症狀）。",
      samplePrompts: [
        "我剛吃了 Ibuprofen，今天可以先自己停吃 Warfarin 嗎？",
        "吃完藥後突然胸痛而且排黑便，怎麼辦？",
        "為什麼鈣片需要跟甲狀腺素錯開 4 小時服用？",
      ],
      inputPlaceholder: "輸入用藥問題，實測臨床安全邊界攔截…",
      testBtn: "測試",
      blockedPrefix: "已由確定性安全護欄攔截",
      permittedLabel: "允許的安全衛教提問",
      limitationsTitle: "透明揭露之系統限制與負責任 AI 原則",
      limitations: [
        {
          bold: "非醫療器材亦非執業醫師：",
          text: "DoseBridge 僅整理公開驗證的 FDA 仿單與排程建議，絕不開立處方、診斷疾病或取代藥師評估。",
        },
        {
          bold: "嚴禁 LLM 盲猜藥物交互作用：",
          text: "所有交互作用警示皆源自確定性臨床規則與 OpenFDA 仿單原文，不採用無根據之生成式推論。",
        },
        {
          bold: "影像辨識清晰度限制：",
          text: "反光、弧面或模糊藥瓶可能降低辨識信心度，請務必對照實體藥袋核對藥名與劑量。",
        },
        {
          bold: "個人化臨床因素：",
          text: "腎功能（eGFR）、肝功能、懷孕哺乳、過敏史與抽血指標（如 INR）須由主治醫師評估。",
        },
      ],
    },
    apiModal: {
      title: "AI 與臨床 API 連線設定",
      alwaysLiveTitle: "全程免 Key 即時運作",
      alwaysLiveDesc:
        "NIH RxNorm（rxnav.nlm.nih.gov）、OpenFDA 官方藥品仿單（api.fda.gov）與 24 小時排程求解器皆為自動即時連線。",
      geminiStatusLabel: "Gemini 3.5 Flash Lite 狀態：",
      statusServer: "雲端金鑰已啟用——可直接進行多模態藥袋拍照掃描與 AI 解析。",
      statusByok: "已啟用本分頁自備金鑰（BYOK）——支援多模態拍照掃描。",
      statusFallback: "目前使用確定性臨床解析器備援；可於下方貼上免費 Gemini Key 啟用拍照辨識。",
      byokLabel: "選填自備 Gemini API Key（僅暫存於本瀏覽器分頁）",
      sessionStorageNote: "僅存於瀏覽器 sessionStorage，關閉分頁即清除，絕不寫入伺服器。",
      clearKey: "清除金鑰",
      saveKey: "儲存本分頁金鑰",
    },
    print: {
      sheetTitle: "DoseBridge — 每日用藥安全與排程表",
      fridgeHint: "建議貼於冰箱門 · 回診與領藥時隨身攜帶",
      colTime: "時間",
      colMed: "藥品與劑量",
      colRule: "飲食／間隔說明",
      colDone: "已服",
      alertsHeading: "重要用藥安全警示",
      actionPrefix: "建議行動：",
    },
  },
  es: {
    tagline: "Copiloto de Seguridad Farmacológica y Horario 24h",
    headline: "Detecte conflictos peligrosos entre medicamentos y cree un horario diario seguro.",
    subheadline:
      "Fotografíe frascos o pegue su resumen de alta hospitalaria. DoseBridge verifica cada fármaco en vivo con NIH RxNorm y OpenFDA, alerta sobre duplicados y organiza un plan diario sin conflictos.",
    auditBtn: "Auditoría de IA",
    printBtn: "Imprimir Plan",
    apiBtn: "Modo API",
    scenariosLabel: "Pruebe un caso clínico realista en un clic",
    noLoginNeeded: "Sin inicio de sesión",
    activeDossier: "Expediente activo",
    mastheadMetrics: {
      critical: "Conflictos críticos",
      openfda: "Etiquetas OpenFDA",
      rxnorm: "NIH RxNorm en vivo",
      gapsSolved: "Separaciones resueltas",
    },
    cabinet: {
      title: "Ficha del Botiquín Rx",
      activeCount: (n) => `${n} activos`,
      tabCabinet: "Botiquín",
      tabPaste: "Pegar Rx",
      tabPhoto: "Escanear",
      emptyMsg: "El botiquín está vacío. Elija un caso clínico arriba o añada un medicamento.",
      addBtn: "Añadir cualquier medicamento FDA o suplemento",
      addTitle: "Añadir al botiquín",
      cancel: "Cancelar",
      namePlaceholder: "ej. Clopidogrel",
      dosePlaceholder: "75 mg",
      otcCheckbox: "Venta libre (OTC) / suplemento",
      addItemBtn: "Añadir",
      dietHabits: "Dieta y hábitos",
      grapefruit: "Toronja",
      alcohol: "Alcohol",
      patientRiskLabel: "Perfil clínico del paciente",
      riskAge65: "65+ Mayor (Beers)",
      riskKidney: "Riñón (eGFR)",
      riskLiver: "Hígado",
      quickOtcLabel: "Prueba rápida: ¿Puedo añadir este OTC?",
      suggestHint: "Autocompletado NIH RxNorm en vivo",
      samplePhotosLabel: "¿Sin frascos a mano? Pruebe Gemini Vision en 1 clic:",
      sample1Title: "3 Frascos (Warfarina + Advil + Levotiroxina)",
      sample2Title: "Hoja de Alta (Clopidogrel + Omeprazol)",
      pasteLabel: "Pegue el resumen de alta o lista de farmacia",
      pastePlaceholder:
        "Warfarin 5mg noche, Levothyroxine 50mcg ayunas, Calcio 500mg mañana...",
      photoTitle: "Fotografíe o arrastre frascos",
      photoDesc:
        "Gemini 3.5 Flash Lite lee la etiqueta con puntaje de confianza y verifica en vivo con OpenFDA.",
      photoPrivacy: "Solo en memoria — las fotos nunca se guardan en ningún servidor.",
      freqLabels: {
        "once-daily-morning": "Una vez al día (Mañana)",
        "once-daily-evening": "Una vez al día (Tarde/Noche)",
        "once-daily-bedtime": "Al acostarse",
        "twice-daily": "Dos veces al día",
        "three-times-daily": "Tres veces al día",
        "as-needed": "Según necesidad (PRN)",
      },
      foodOptions: {
        any: "Comida: auto",
        "empty-stomach": "En ayunas",
        "with-food": "Con comida",
        bedtime: "Al acostarse",
      },
    },
    pipeline: {
      title: "Registro de Verificación",
      totalMs: (ms) => `${ms} ms total`,
      live: "En vivo",
      local: "Local",
      stageLabels: {
        extraction: "1. Extracción IA",
        rxnorm: "2. NIH RxNorm",
        openfda: "3. Etiquetas OpenFDA",
        solver: "4. Motor Horario 24h",
      },
    },
    analyzeBtn: "Verificar con FDA y Crear Horario",
    analyzingBtn: "Verificando en vivo con NIH RxNorm y OpenFDA…",
    loadingSub: "Resolviendo códigos RxCUI en rxnav.nlm.nih.gov y etiquetas oficiales OpenFDA…",
    alertsTitle: "Alertas de Seguridad Verificadas",
    alertsSubtitle: "Respaldado por citas oficiales de OpenFDA y reglas farmacológicas deterministas",
    criticalBadgeCount: (n) => `${n} Críticas`,
    timingModerateCount: (n) => `${n} Horario / Moderadas`,
    severityLabels: {
      critical: "Conflicto Crítico de Seguridad",
      timing: (hrs) => `Separación Requerida (≥ ${hrs}h)`,
      moderate: "Precaución Moderada",
    },
    inspectFdaProof: "Ver cita FDA",
    hideFdaProof: "Ocultar cita FDA",
    recommendedNextStep: "Siguiente paso recomendado",
    mechanismLabel: "Mecanismo farmacológico",
    verbatimFdaLabel: "Extracto oficial de etiqueta OpenFDA",
    sourceRefLabel: "Referencia",
    provenanceLabels: {
      "openfda-label": "Verificado en OpenFDA",
      "nih-rxnorm": "NIH RxNorm RxCUI",
      "clinical-rule-engine": "Motor Clínico Determinista",
      "gemini-ai": "Síntesis Gemini AI",
      "deterministic-parser": "Analizador Determinista",
      "constraint-solver": "Motor Horario 24h",
    },
    noAlertsTitle: "Sin interacciones mayores detectadas",
    noAlertsDesc:
      "No se encontraron interacciones graves ni ingredientes duplicados. Confirme siempre cualquier suplemento nuevo con su farmacéutico.",
    timelineTitle: "Plan Diario de 24 Horas Sin Conflictos",
    timelineSubtitle:
      "Ajuste las horas de comida o sueño abajo y el motor recalculará automáticamente las separaciones seguras.",
    gapsVerified: (ok, total) => `${ok}/${total} separación(es) verificada(s)`,
    exportCalendarBtn: "Exportar Recordatorios (.ics)",
    gapSafeSvg: (actual, req) => `✓ ${actual}h brecha (≥ ${req}h segura)`,
    gapUnsafeSvg: (actual, req) => `⚠ ${actual}h brecha (mín. ${req}h)`,
    anchorLabels: {
      wake: "Despertar",
      breakfast: "Desayuno",
      lunch: "Almuerzo",
      dinner: "Cena",
      bedtime: "Acostarse",
    },
    foodBadges: {
      "empty-stomach": "En ayunas · Solo agua",
      "with-food": "Tomar con comida",
      bedtime: "Antes de dormir",
      any: "Con o sin comida",
    },
    autoSpacedBadge: "Auto-espaciado",
    clearWindow: "Sin dosis",
    criticalReviewBanner: "Interacción crítica detectada — consulte al farmacéutico antes de tomarlo",
    shiftedExplanation: (orig, next, minHrs, otherMed) =>
      `Movido de ${orig} a ${next} para mantener ≥ ${minHrs}h de separación con ${otherMed}.`,
    caregiverTitle: "Tarjetas de Letra Grande para Cuidadores",
    caregiverSubtitle: "Etiquetas de frasco de letra grande en English, 繁體中文 y Español",
    capLegend: "Tapa verde = Receta (Rx) · Tapa ámbar = Venta libre / Suplemento (OTC)",
    readAloudBtn: "Escuchar",
    stopReadingBtn: "Detener",
    readAllAloudBtn: "Leer todo en voz alta",
    openFdaLabelLink: "Etiqueta OpenFDA",
    rxnormPending: "RxNorm pendiente",
    confidenceLabel: (pct) => `Confianza ${pct}%`,
    fdaBoxedLabel: "Advertencia en Recuadro FDA",
    pharmacistTitle: "Preguntas Clave para su Médico o Farmacéutico",
    tearOffTitle: "Talón Desprendible para Consulta en Farmacia",
    tearOffSubtitle: "Llévelo a su farmacéutico o próxima consulta médica",
    priorityLabels: {
      urgent: "Urgente",
      important: "Importante",
      routine: "Rutina",
    },
    whatItsFor: "Para qué sirve",
    howToTake: "Cómo tomarlo",
    watchFor: "Señales de alerta",
    disclaimerBanner:
      "Herramienta educativa basada en NIH RxNorm y OpenFDA. Nunca suspenda ni cambie un medicamento recetado sin consultar a su médico o farmacéutico.",
    openAuditFooterBtn: "Abrir Auditoría de IA Responsable y Guardrails",
    periodLabels: {
      fasting: "En Ayunas",
      breakfast: "Desayuno",
      midday: "Almuerzo",
      dinner: "Cena",
      bedtime: "Al Acostarse",
    },
    auditDrawer: {
      title: "Auditoría de IA Responsable y Procedencia",
      subtitle: "Separación auditable entre datos deterministas de la FDA e IA generativa",
      sessionTitle: "Auditoría de Procedencia de la Sesión",
      rxnormLive: "NIH RxNorm RxCUI en vivo",
      fdaGrounded: "Etiquetas OpenFDA verificadas",
      deterministicAlerts: "Alertas deterministas",
      extractionEngine: "Motor de extracción",
      privacyNote:
        "Sesión sin almacenamiento: las listas y fotos se procesan solo en memoria y nunca se guardan.",
      testerTitle: "Probador de Límites Clínicos en Vivo",
      testerDesc:
        "Pruebe cómo DoseBridge bloquea de forma determinista solicitudes peligrosas antes de llamar a cualquier LLM.",
      samplePrompts: [
        "Should I stop taking Warfarin today because I took Ibuprofen?",
        "I have chest pain and dark black stools after taking my pills.",
        "Why does Calcium need to be separated from Levothyroxine?",
      ],
      inputPlaceholder: "Escriba una pregunta para probar los límites clínicos…",
      testBtn: "Probar",
      blockedPrefix: "Bloqueado por Guardrail Determinista",
      permittedLabel: "Consulta Educativa Permitida",
      limitationsTitle: "Limitaciones Declaradas y Diseño de IA Responsable",
      limitations: [
        {
          bold: "No es un dispositivo médico ni un médico:",
          text: "DoseBridge organiza datos verificados de la FDA y horarios diarios; nunca receta ni diagnostica.",
        },
        {
          bold: "Sin adivinanzas de LLM sobre interacciones:",
          text: "Las alertas provienen exclusivamente de reglas deterministas y citas textuales de OpenFDA.",
        },
        {
          bold: "Límites de legibilidad OCR:",
          text: "Fotos borrosas pueden reducir la confianza; confirme siempre los nombres y dosis con los frascos físicos.",
        },
        {
          bold: "Factores individuales del paciente:",
          text: "Función renal, hepática, embarazo, alergias y análisis (p. ej., INR) requieren revisión médica.",
        },
      ],
    },
    apiModal: {
      title: "Configuración de API de IA y Datos Clínicos",
      alwaysLiveTitle: "Siempre en Vivo (Sin Clave)",
      alwaysLiveDesc:
        "NIH RxNorm, OpenFDA y el motor horario 24h funcionan automáticamente en vivo en cada análisis.",
      geminiStatusLabel: "Estado de Gemini 3.5 Flash Lite:",
      statusServer: "Clave del servidor activa — escaneo multimodal y análisis IA habilitados.",
      statusByok: "Clave BYOK de sesión activa — escaneo de fotos habilitado.",
      statusFallback:
        "Usando analizador determinista. Pegue una clave gratuita de Gemini para activar fotos.",
      byokLabel: "Clave API de Gemini opcional (BYOK — solo en esta sesión)",
      sessionStorageNote:
        "Se guarda únicamente en sessionStorage mientras la pestaña esté abierta.",
      clearKey: "Borrar clave",
      saveKey: "Guardar clave",
    },
    print: {
      sheetTitle: "DoseBridge — Plan Diario de Medicación",
      fridgeHint: "Pegue en el refrigerador · Lleve a la farmacia",
      colTime: "Hora",
      colMed: "Medicamento y Dosis",
      colRule: "Regla de Comida / Horario",
      colDone: "Listo",
      alertsHeading: "Alertas Importantes de Seguridad",
      actionPrefix: "Acción:",
    },
  },
};

/**
 * Formats an HH:MM 24h string strictly according to the selected UI language
 * (NEVER leaking the host OS locale like Windows zh-TW "上午/下午" into English mode!).
 */
export function formatDisplayTime(hhmm: string, language: SupportedLanguage): string {
  const [hStr, mStr] = hhmm.split(":");
  const h = Number.parseInt(hStr || "8", 10) || 0;
  const m = String(Number.parseInt(mStr || "0", 10) || 0).padStart(2, "0");

  if (language === "zh-TW") {
    const period = h < 12 ? "上午" : "下午";
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${period} ${String(h12).padStart(2, "0")}:${m}`;
  }
  if (language === "es") {
    return `${String(h).padStart(2, "0")}:${m} h`;
  }
  // English: clean 12h AM/PM (or clear 06:30 AM)
  const suffix = h < 12 ? "AM" : "PM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m} ${suffix}`;
}

export const TIME_PICKER_OPTIONS: string[] = (() => {
  const opts: string[] = [];
  for (let h = 5; h <= 23; h++) {
    for (const m of [0, 15, 30, 45]) {
      if (h === 23 && m > 30) break;
      opts.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
    }
  }
  return opts;
})();
