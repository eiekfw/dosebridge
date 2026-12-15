import { AnchorTimes, MedicationInput } from "./types";

export interface ClinicalScenario {
  id: string;
  badge: string;
  title: string;
  patientProfile: string;
  highlights: string[];
  rawText: string;
  lifestyleFactors: string[];
  defaultAnchors: AnchorTimes;
  medications: MedicationInput[];
}

export const CLINICAL_SCENARIOS: ClinicalScenario[] = [
  {
    id: "cardiac-discharge",
    badge: "Post-Hospital Discharge · 72yo",
    title: "Heart, Thyroid & Knee Pain Overlap",
    patientProfile:
      "72-year-old returning home after hospitalization; added OTC Ibuprofen for knee ache and takes morning Calcium with thyroid medication.",
    highlights: [
      "Catches CRITICAL Warfarin + Ibuprofen bleeding hazard",
      "Enforces 4h gap between Levothyroxine & Calcium",
      "Flags Lisinopril + Ibuprofen kidney/BP conflict",
    ],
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
    badge: "Polypharmacy & Diet · 66yo",
    title: "Antibiotic Course + Diabetes & Cholesterol",
    patientProfile:
      "66-year-old managing diabetes and cholesterol, newly prescribed a 7-day Ciprofloxacin course while taking daily Magnesium and morning grapefruit juice.",
    highlights: [
      "Catches CRITICAL Simvastatin + Grapefruit muscle toxicity",
      "Prevents 90% antibiotic absorption loss (Cipro + Magnesium)",
      "Monitors Cipro + Metformin blood sugar swings",
    ],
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
    badge: "Hidden OTC Overlap · 58yo",
    title: "Cold Syrup, Headache Combo & SSRI",
    patientProfile:
      "58-year-old on daily Sertraline catches a winter cold and grabs OTC cough syrup, Tylenol, and Excedrin Extra Strength without realizing the overlapping ingredients.",
    highlights: [
      "Catches CRITICAL Serotonin Syndrome risk (Sertraline + DXM)",
      "Detects hidden Duplicate Active Ingredient (Acetaminophen in 2 products)",
      "Flags Aspirin inside Excedrin interacting with SSRI",
    ],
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
