import { SupportedLanguage } from "./types";

export interface UIStrings {
  tagline: string;
  headline: string;
  subheadline: string;
  auditBtn: string;
  printBtn: string;
  apiBtn: string;
  scenariosLabel: string;
  tabPhoto: string;
  tabPaste: string;
  tabManual: string;
  analyzeBtn: string;
  analyzingBtn: string;
  alertsTitle: string;
  noAlertsTitle: string;
  noAlertsDesc: string;
  timelineTitle: string;
  timelineSubtitle: string;
  caregiverTitle: string;
  pharmacistTitle: string;
  whatItsFor: string;
  howToTake: string;
  watchFor: string;
  disclaimerBanner: string;
  periodLabels: {
    fasting: string;
    breakfast: string;
    midday: string;
    dinner: string;
    bedtime: string;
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
    tabPhoto: "Scan Pill Bottle / Sheet",
    tabPaste: "Paste Discharge Text",
    tabManual: "Edit Medications",
    analyzeBtn: "Run FDA Safety Check & Build Schedule",
    analyzingBtn: "Verifying with NIH RxNorm & OpenFDA…",
    alertsTitle: "Verified Safety Alerts",
    noAlertsTitle: "No major interactions detected",
    noAlertsDesc:
      "No known high-risk drug-drug interactions or duplicate active ingredients were found among these entries. Always confirm new supplements with your pharmacist.",
    timelineTitle: "24-Hour Conflict-Free Dosing Plan",
    timelineSubtitle:
      "Adjust wake, meal, or bedtime below — the constraint solver re-computes safe spacing immediately.",
    caregiverTitle: "Large-Print Caregiver Medication Cards",
    pharmacistTitle: "Critical Questions for Your Doctor or Pharmacist",
    whatItsFor: "What it's for",
    howToTake: "How to take",
    watchFor: "Watch out for",
    disclaimerBanner:
      "Educational medication-safety tool grounded in NIH RxNorm & OpenFDA labels. Never stop or change a prescribed medication without consulting your clinician or pharmacist.",
    periodLabels: {
      fasting: "Early Fasting",
      breakfast: "Breakfast",
      midday: "Midday",
      dinner: "Dinner",
      bedtime: "Bedtime",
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
    scenariosLabel: "一鍵載入真實臨床情境（免登入即時驗證）",
    tabPhoto: "拍照掃描藥袋／藥單",
    tabPaste: "貼上出院摘要／藥名",
    tabManual: "手動增減藥品",
    analyzeBtn: "執行 FDA 安全查核與排程",
    analyzingBtn: "正在連線 NIH RxNorm 與 OpenFDA 驗證…",
    alertsTitle: "臨床安全警示與仿單查核",
    noAlertsTitle: "未偵測到重大藥物衝突",
    noAlertsDesc:
      "目前清單中未發現已知高風險交互作用或重複有效成分；但新增保健品或成藥前，仍建議先向藥師確認。",
    timelineTitle: "24 小時零衝突服藥時間軸",
    timelineSubtitle:
      "隨時微調起床、三餐或睡前時間，約束求解器會即時重算所有安全間隔。",
    caregiverTitle: "大字體家屬照護用藥卡",
    pharmacistTitle: "回診／領藥必問醫師與藥師清單",
    whatItsFor: "藥物用途",
    howToTake: "正確服法",
    watchFor: "警訊症狀",
    disclaimerBanner:
      "本系統結合 NIH RxNorm 與 OpenFDA 官方仿單提供用藥衛教與排程輔助，絕不取代醫師診斷；未經醫囑請勿自行停藥或更改劑量。",
    periodLabels: {
      fasting: "清晨空腹",
      breakfast: "早餐時段",
      midday: "午餐時段",
      dinner: "晚餐時段",
      bedtime: "睡前時段",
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
    tabPhoto: "Escanear Frasco / Receta",
    tabPaste: "Pegar Lista de Alta",
    tabManual: "Editar Medicamentos",
    analyzeBtn: "Verificar con FDA y Crear Horario",
    analyzingBtn: "Verificando en vivo con NIH RxNorm y OpenFDA…",
    alertsTitle: "Alertas de Seguridad Verificadas",
    noAlertsTitle: "Sin interacciones mayores detectadas",
    noAlertsDesc:
      "No se encontraron interacciones graves ni ingredientes duplicados. Confirme siempre cualquier suplemento nuevo con su farmacéutico.",
    timelineTitle: "Plan Diario de 24 Horas Sin Conflictos",
    timelineSubtitle:
      "Ajuste las horas de comida o sueño abajo y el motor recalculará automáticamente las separaciones seguras.",
    caregiverTitle: "Tarjetas de Letra Grande para Cuidadores",
    pharmacistTitle: "Preguntas Clave para su Médico o Farmacéutico",
    whatItsFor: "Para qué sirve",
    howToTake: "Cómo tomarlo",
    watchFor: "Señales de alerta",
    disclaimerBanner:
      "Herramienta educativa basada en NIH RxNorm y OpenFDA. Nunca suspenda ni cambie un medicamento recetado sin consultar a su médico o farmacéutico.",
    periodLabels: {
      fasting: "En Ayunas",
      breakfast: "Desayuno",
      midday: "Almuerzo",
      dinner: "Cena",
      bedtime: "Al Acostarse",
    },
  },
};
