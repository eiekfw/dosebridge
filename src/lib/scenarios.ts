import { AnchorTimes, MedicationInput, SupportedLanguage } from "./types";

export interface ClinicalScenario {
  id: string;
  badge: Record<SupportedLanguage, string>;
  title: Record<SupportedLanguage, string>;
  patientProfile: Record<SupportedLanguage, string>;
  highlights: Record<SupportedLanguage, string[]>;
  rawText: string;
  lifestyleFactors: string[];
  defaultAnchors: AnchorTimes;
  medications: MedicationInput[];
}

export const CLINICAL_SCENARIOS: ClinicalScenario[] = [
  {
    id: "cardiac-discharge",
    badge: {
      en: "Post-Hospital Discharge — 72yo",
      "zh-TW": "出院返家照護 — 72 歲長輩",
      es: "Alta Hospitalaria — 72 años",
    },
    title: {
      en: "Heart, Thyroid & Knee Pain Overlap",
      "zh-TW": "心臟抗凝血、甲狀腺素與膝痛成藥重疊",
      es: "Corazón, Tiroides y Analgésico OTC",
    },
    patientProfile: {
      en: "72-year-old returning home after hospitalization; added OTC Ibuprofen for knee ache and takes morning Calcium with thyroid medication.",
      "zh-TW": "72 歲長輩剛出院返家，自行買市售 Ibuprofen 緩解膝蓋痛，且早上把鈣片與甲狀腺素一起吞服。",
      es: "Paciente de 72 años tras alta hospitalaria que añadió ibuprofeno OTC y toma calcio junto con levotiroxina.",
    },
    highlights: {
      en: [
        "Catches CRITICAL Warfarin + Ibuprofen bleeding hazard",
        "Enforces 4h gap between Levothyroxine & Calcium",
        "Flags Lisinopril + Ibuprofen kidney/BP conflict",
      ],
      "zh-TW": [
        "揪出重大出血風險：Warfarin + Ibuprofen",
        "自動錯開甲狀腺素與鈣片至少 4 小時",
        "警示血壓藥 Lisinopril + Ibuprofen 腎臟衝突",
      ],
      es: [
        "Detecta riesgo CRÍTICO de hemorragia: Warfarina + Ibuprofeno",
        "Separa Levotiroxina y Calcio por ≥ 4 horas",
        "Alerta conflicto renal/presión: Lisinopril + Ibuprofeno",
      ],
    },
    rawText: `Discharge Medication List (Age 72):
1. Warfarin 5 mg - Take 1 tablet by mouth once daily in the evening for atrial fibrillation
2. Levothyroxine 50 mcg - Take 1 tablet every morning
3. Lisinopril 10 mg - Take 1 tablet once daily in the morning for blood pressure
4. Calcium Carbonate 500 mg (OTC) - Take 1 tablet every morning with thyroid pill
5. Ibuprofen 400 mg (Advil OTC) - Taking twice daily for knee arthritis pain`,
    lifestyleFactors: [],
    defaultAnchors: {
      wake: "06:30",
      breakfast: "08:00",
      lunch: "12:30",
      dinner: "18:30",
      bedtime: "22:00",
    },
    medications: [
      {
        id: "med-warfarin",
        name: "Warfarin",
        dose: "5 mg",
        frequency: "once-daily-evening",
        foodHint: "any",
        isOTC: false,
        extractionConfidence: 0.98,
        extractionSource: "scenario",
      },
      {
        id: "med-levothyroxine",
        name: "Levothyroxine",
        dose: "50 mcg",
        frequency: "once-daily-morning",
        foodHint: "empty-stomach",
        isOTC: false,
        extractionConfidence: 0.99,
        extractionSource: "scenario",
      },
      {
        id: "med-lisinopril",
        name: "Lisinopril",
        dose: "10 mg",
        frequency: "once-daily-morning",
        foodHint: "any",
        isOTC: false,
        extractionConfidence: 0.97,
        extractionSource: "scenario",
      },
      {
        id: "med-calcium",
        name: "Calcium Carbonate",
        dose: "500 mg",
        frequency: "once-daily-morning",
        foodHint: "with-food",
        isOTC: true,
        extractionConfidence: 0.95,
        extractionSource: "scenario",
      },
      {
        id: "med-ibuprofen",
        name: "Ibuprofen (Advil)",
        dose: "400 mg",
        frequency: "twice-daily",
        foodHint: "with-food",
        isOTC: true,
        extractionConfidence: 0.96,
        extractionSource: "scenario",
      },
    ],
  },
  {
    id: "diabetes-antibiotic",
    badge: {
      en: "Polypharmacy & Diet — 66yo",
      "zh-TW": "多重用藥與飲食禁忌 — 66 歲",
      es: "Polifarmacia y Dieta — 66 años",
    },
    title: {
      en: "Antibiotic Course + Diabetes & Cholesterol",
      "zh-TW": "短期抗生素療程 ＋ 血糖與降血脂藥",
      es: "Antibiótico + Diabetes y Colesterol",
    },
    patientProfile: {
      en: "66-year-old managing diabetes and cholesterol, newly prescribed a 7-day Ciprofloxacin course while taking daily Magnesium and morning grapefruit juice.",
      "zh-TW": "66 歲糖尿病與高血脂患者新增 7 天抗生素 Ciprofloxacin，同時每日服用鎂錠且早餐習慣喝葡萄柚汁。",
      es: "Paciente de 66 años con diabetes y colesterol que inicia ciprofloxacino mientras toma magnesio y jugo de toronja.",
    },
    highlights: {
      en: [
        "Catches CRITICAL Simvastatin + Grapefruit muscle toxicity",
        "Prevents 90% antibiotic absorption loss (Cipro + Magnesium)",
        "Monitors Cipro + Metformin blood sugar swings",
      ],
      "zh-TW": [
        "揪出重大飲食禁忌：Simvastatin ＋ 葡萄柚汁肌肉毒性",
        "避免抗生素失效 90%（自動錯開 Cipro 與鎂錠）",
        "提醒 Cipro ＋ Metformin 血糖波動監測",
      ],
      es: [
        "Detecta riesgo CRÍTICO: Simvastatina + Toronja",
        "Evita pérdida de absorción del antibiótico (Cipro + Magnesio)",
        "Vigila cambios de glucosa (Cipro + Metformina)",
      ],
    },
    rawText: `Current Regimen (Age 66) - Drinks grapefruit juice every breakfast:
- Metformin 500 mg twice daily with meals
- Ciprofloxacin 500 mg every 12 hours for urinary infection
- Simvastatin 20 mg once daily at bedtime
- Magnesium Oxide 400 mg (OTC) once daily in the morning`,
    lifestyleFactors: ["grapefruit"],
    defaultAnchors: {
      wake: "07:00",
      breakfast: "08:00",
      lunch: "13:00",
      dinner: "19:00",
      bedtime: "22:30",
    },
    medications: [
      {
        id: "med-metformin",
        name: "Metformin",
        dose: "500 mg",
        frequency: "twice-daily",
        foodHint: "with-food",
        isOTC: false,
        extractionConfidence: 0.99,
        extractionSource: "scenario",
      },
      {
        id: "med-cipro",
        name: "Ciprofloxacin",
        dose: "500 mg",
        frequency: "twice-daily",
        foodHint: "any",
        isOTC: false,
        extractionConfidence: 0.98,
        extractionSource: "scenario",
      },
      {
        id: "med-simvastatin",
        name: "Simvastatin",
        dose: "20 mg",
        frequency: "once-daily-bedtime",
        foodHint: "bedtime",
        isOTC: false,
        extractionConfidence: 0.99,
        extractionSource: "scenario",
      },
      {
        id: "med-magnesium",
        name: "Magnesium Oxide",
        dose: "400 mg",
        frequency: "once-daily-morning",
        foodHint: "with-food",
        isOTC: true,
        extractionConfidence: 0.94,
        extractionSource: "scenario",
      },
    ],
  },
  {
    id: "otc-cold-overlap",
    badge: {
      en: "Hidden OTC Overlap — 58yo",
      "zh-TW": "隱藏成藥重複成分 — 58 歲",
      es: "Duplicación OTC Oculta — 58 años",
    },
    title: {
      en: "Cold Syrup, Headache Combo & SSRI",
      "zh-TW": "止咳糖漿、複方頭痛藥與身心科藥物",
      es: "Jarabe para Tos, Analgésico Combinado e ISRS",
    },
    patientProfile: {
      en: "58-year-old on daily Sertraline catches a winter cold and grabs OTC cough syrup, Tylenol, and Excedrin Extra Strength without realizing the overlapping ingredients.",
      "zh-TW": "58 歲長期服用 Sertraline 患者感冒，同時買了市售止咳糖漿、Tylenol 與複方止痛藥 Excedrin，未察覺隱藏重複成分。",
      es: "Paciente de 58 años con sertralina que añade jarabe DM, Tylenol y Excedrin sin notar los ingredientes duplicados.",
    },
    highlights: {
      en: [
        "Catches CRITICAL Serotonin Syndrome risk (Sertraline + DXM)",
        "Detects hidden Duplicate Active Ingredient (Acetaminophen in 2 products)",
        "Flags Aspirin inside Excedrin interacting with SSRI",
      ],
      "zh-TW": [
        "揪出重大血清素症候群風險（Sertraline ＋ 止咳糖漿）",
        "抓出隱藏重複有效成分（2 種藥皆含乙醯胺酚）",
        "標示 Excedrin 內含阿斯匹靈與 SSRI 出血風險",
      ],
      es: [
        "Detecta síndrome serotoninérgico (Sertralina + DXM)",
        "Detecta acetaminofén duplicado en 2 productos",
        "Alerta aspirina oculta en Excedrin junto con ISRS",
      ],
    },
    rawText: `Home Medicine Cabinet Check (Age 58):
- Sertraline 50 mg once daily every morning
- Robitussin DM (Dextromethorphan) 20 mg for dry cough
- Tylenol (Acetaminophen) 500 mg twice daily for fever
- Excedrin Extra Strength 2 tablets for headache`,
    lifestyleFactors: [],
    defaultAnchors: {
      wake: "07:00",
      breakfast: "08:00",
      lunch: "12:30",
      dinner: "18:30",
      bedtime: "22:00",
    },
    medications: [
      {
        id: "med-sertraline",
        name: "Sertraline",
        dose: "50 mg",
        frequency: "once-daily-morning",
        foodHint: "with-food",
        isOTC: false,
        extractionConfidence: 0.99,
        extractionSource: "scenario",
      },
      {
        id: "med-dxm",
        name: "Dextromethorphan (Robitussin DM)",
        dose: "20 mg",
        frequency: "as-needed",
        foodHint: "any",
        isOTC: true,
        extractionConfidence: 0.93,
        extractionSource: "scenario",
      },
      {
        id: "med-tylenol",
        name: "Acetaminophen (Tylenol)",
        dose: "500 mg",
        frequency: "twice-daily",
        foodHint: "any",
        isOTC: true,
        extractionConfidence: 0.97,
        extractionSource: "scenario",
      },
      {
        id: "med-excedrin",
        name: "Excedrin Extra Strength",
        dose: "250/250/65 mg",
        frequency: "as-needed",
        foodHint: "with-food",
        isOTC: true,
        extractionConfidence: 0.92,
        extractionSource: "scenario",
      },
    ],
  },
];
