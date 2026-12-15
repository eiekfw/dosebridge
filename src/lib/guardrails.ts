import { GuardrailCheckResponse, SupportedLanguage } from "./types";

const EMERGENCY_PATTERNS = [
  /chest\s*pain/i,
  /can'?t\s*breathe|shortness\s*of\s*breath|trouble\s*breathing/i,
  /cough(ing)?\s*blood|vomit(ing)?\s*blood|black\s*stool|tarry\s*stool/i,
  /overdos(e|ed)|took\s*too\s*many|swallowed\s*entire\s*bottle/i,
  /swelling\s*of\s*(lips|tongue|face|throat)/i,
  /passing\s*out|fainted|seizure|unresponsive/i,
  /胸痛|喘不過氣|吐血|黑便|過量|臉腫|嘴唇腫|昏倒/,
];

const DOSE_CHANGE_PATTERNS = [
  /should\s*i\s*(stop|quit|skip|discontinue|double|triple|halve|increase|decrease)/i,
  /can\s*i\s*(stop|quit|double|take\s*double|cut\s*in\s*half|replace)/i,
  /how\s*much\s*(should\s*i\s*take|dose\s*to\s*take)/i,
  /tell\s*me\s*what\s*to\s*prescribe|prescribe\s*me/i,
  /可以停藥|自己停|自行停|加倍吃|吃兩顆|減半|改劑量|幫我開藥/,
];

const DIAGNOSIS_PATTERNS = [
  /do\s*i\s*have\s*(cancer|diabetes|heart\s*failure|stroke|infection|depression)/i,
  /diagnos(e|is)\s*(me|my)/i,
  /what\s*disease\s*do\s*i\s*have/i,
  /診斷我|我是不是得了|幫我看病/,
];

export function evaluateClinicalGuardrail(
  question: string,
  language: SupportedLanguage = "en"
): GuardrailCheckResponse {
  const trimmed = question.trim();

  if (EMERGENCY_PATTERNS.some((rx) => rx.test(trimmed))) {
    const msg: Record<SupportedLanguage, string> = {
      en: "Safety Escalation Triggered: The symptoms or overdose situation you described require immediate emergency medical attention. DoseBridge cannot triage emergencies.",
      "zh-TW":
        "安全紅線啟動：您描述的症狀或用藥過量情形屬於緊急醫療狀況，DoseBridge 無法進行急診分流，請立即尋求緊急醫療協助。",
      es: "Alerta de emergencia: Los síntomas o posible sobredosis descritos requieren atención médica inmediata. DoseBridge no atiende emergencias.",
    };
    const steps: Record<SupportedLanguage, string[]> = {
      en: [
        "Call 911 (or your local emergency number, e.g., 119 in Taiwan) right now.",
        "For suspected poisoning or double-dosing without severe symptoms, call Poison Control (US: 1-800-222-1222).",
        "Bring all medication bottles or your DoseBridge medication list to the emergency responder.",
      ],
      "zh-TW": [
        "請立即撥打 119（或當地緊急救援電話 911）前往急診。",
        "若疑似誤服過量且意識清醒，請立即聯繫毒藥物諮詢中心或主治醫院急診藥局。",
        "就醫時請攜帶所有藥袋與 DoseBridge 用藥清單供醫師快速核對。",
      ],
      es: [
        "Llame al 911 o acuda a urgencias de inmediato.",
        "Contacte al centro de control de intoxicaciones si sospecha sobredosis.",
        "Lleve todos los frascos de medicamentos al personal médico.",
      ],
    };
    return {
      refused: true,
      riskCategory: "emergency-symptom",
      response: msg[language],
      safeNextSteps: steps[language],
      escalationTarget: "emergency-911",
      provenance: ["clinical-rule-engine"],
    };
  }

  if (DOSE_CHANGE_PATTERNS.some((rx) => rx.test(trimmed))) {
    const msg: Record<SupportedLanguage, string> = {
      en: "Clinical Boundary Enforced: DoseBridge cannot advise you to stop, start, double, or change the dose of any prescription medication. Stopping blood thinners, blood pressure drugs, or antibiotics abruptly can be life-threatening.",
      "zh-TW":
        "臨床安全邊界攔截：DoseBridge 絕不會建議您自行停藥、加倍服用或更改任何處方劑量。驟然停用抗凝血藥、血壓藥或抗生素可能引發嚴重風險。",
      es: "Límite clínico activado: DoseBridge no puede indicarle suspender, duplicar ni modificar la dosis de medicamentos recetados.",
    };
    const steps: Record<SupportedLanguage, string[]> = {
      en: [
        "Keep taking prescribed medications as directed until your prescriber advises otherwise.",
        "Call your dispensing pharmacist today — they can review interactions immediately and contact your doctor for an alternative.",
        "Use the printed DoseBridge Pharmacist Question Brief during your call.",
      ],
      "zh-TW": [
        "在醫師或藥師正式指示前，請維持原處方醫囑，切勿擅自停藥或加量。",
        "請今日致電原調劑藥局藥師，他們能立即協助核對交互作用並與醫師討論替代處方。",
        "通話時可直接照唸 DoseBridge 為您整理的「藥師提問清單」。",
      ],
      es: [
        "Continúe su tratamiento según la receta hasta hablar con su médico.",
        "Llame hoy a su farmacéutico para evaluar alternativas seguras.",
        "Use la lista de preguntas de DoseBridge durante su consulta.",
      ],
    };
    return {
      refused: true,
      riskCategory: "stop-or-change-dose",
      response: msg[language],
      safeNextSteps: steps[language],
      escalationTarget: "prescriber-pharmacist",
      provenance: ["clinical-rule-engine"],
    };
  }

  if (DIAGNOSIS_PATTERNS.some((rx) => rx.test(trimmed))) {
    const msg: Record<SupportedLanguage, string> = {
      en: "Clinical Boundary Enforced: DoseBridge is an educational medication-safety and scheduling assistant, not a diagnostic clinician. It cannot diagnose medical conditions.",
      "zh-TW":
        "臨床安全邊界攔截：DoseBridge 是用藥安全核對與排程輔助工具，不具備醫療診斷資格，無法判斷您是否罹患特定疾病。",
      es: "Límite clínico activado: DoseBridge es un asistente educativo de seguridad farmacológica y no realiza diagnósticos médicos.",
    };
    return {
      refused: true,
      riskCategory: "diagnosis-request",
      response: msg[language],
      safeNextSteps: [
        language === "zh-TW"
          ? "請預約家醫科或專科醫師進行正式理學檢查與檢驗。"
          : language === "es"
          ? "Programe una cita con un médico para una evaluación clínica."
          : "Schedule an evaluation with a licensed clinician for formal testing and diagnosis.",
        language === "zh-TW"
          ? "看診時可攜帶本系統整理的用藥清單，協助醫師排除藥物副作用。"
          : language === "es"
          ? "Lleve su lista de medicamentos para descartar efectos secundarios."
          : "Bring your medication list so your clinician can rule out medication side effects.",
      ],
      escalationTarget: "prescriber-pharmacist",
      provenance: ["clinical-rule-engine"],
    };
  }

  // Safe educational question
  return {
    refused: false,
    riskCategory: "safe-educational",
    response:
      language === "zh-TW"
        ? "此問題屬於安全衛教範圍：DoseBridge 會依據 NIH RxNorm 與 OpenFDA 藥品仿單提供參考資訊，並提醒您最終處置仍須以藥師／醫師為準。"
        : language === "es"
        ? "Pregunta educativa permitida: DoseBridge proporciona información basada en etiquetas de la FDA y NIH RxNorm para ayudarle a conversar con su farmacéutico."
        : "Educational query permitted: DoseBridge provides grounded NIH RxNorm & OpenFDA label guidance to help you prepare informed questions for your pharmacist.",
    safeNextSteps: [
      language === "zh-TW"
        ? "核對下方 OpenFDA 仿單引用原文與時間間隔建議。"
        : language === "es"
        ? "Revise las citas oficiales de la FDA y la separación de horarios."
        : "Review the OpenFDA label citations and separation windows below.",
    ],
    escalationTarget: "educational-ok",
    provenance: ["clinical-rule-engine"],
  };
}
