export type SupportedLanguage = "en" | "zh-TW" | "es";

export type PatientRiskFactor = "age-65-plus" | "kidney-caution" | "liver-caution";

export type ProvenanceSource =
  | "nih-rxnorm"
  | "openfda-label"
  | "clinical-rule-engine"
  | "gemini-ai"
  | "deterministic-parser"
  | "constraint-solver";

export type AlertSeverity = "critical" | "moderate" | "timing" | "info";

export type AlertCategory =
  | "drug-drug"
  | "duplicate-ingredient"
  | "food-timing"
  | "boxed-warning"
  | "lifestyle"
  | "patient-context";

export type FoodRequirement =
  | "empty-stomach"
  | "with-food"
  | "bedtime"
  | "any";

export type MedicationFrequency =
  | "once-daily-morning"
  | "once-daily-evening"
  | "once-daily-bedtime"
  | "twice-daily"
  | "three-times-daily"
  | "as-needed";

export interface MedicationInput {
  id: string;
  name: string;
  dose?: string;
  frequency: MedicationFrequency;
  foodHint?: FoodRequirement;
  isOTC?: boolean;
  notes?: string;
  extractionConfidence?: number; // 0 to 1
  extractionSource?: "gemini-ai" | "deterministic-parser" | "user-input" | "scenario";
}

export interface NormalizedMedication extends MedicationInput {
  canonicalName: string;
  activeIngredients: string[];
  drugClass: string;
  rxcui: string | null;
  rxnormStatus: "verified" | "fallback" | "unmatched";
  openfdaStatus: "verified" | "not-found" | "rate-limited";
  openfdaGenericName?: string;
  openfdaBrandName?: string;
  boxedWarningExcerpt?: string;
  fdaInteractionExcerpt?: string;
  fdaDosageExcerpt?: string;
  fdaLabelUrl?: string;
  foodRequirement: FoodRequirement;
  purpose: Record<SupportedLanguage, string>;
  howToTake: Record<SupportedLanguage, string>;
  watchFor: Record<SupportedLanguage, string>;
}

export interface SafetyAlert {
  id: string;
  severity: AlertSeverity;
  category: AlertCategory;
  title: string;
  titleI18n?: Record<SupportedLanguage, string>;
  medicationsInvolved: string[];
  plainSummary: Record<SupportedLanguage, string>;
  mechanism: string;
  actionableStep: Record<SupportedLanguage, string>;
  provenance: ProvenanceSource[];
  fdaQuote?: string;
  minSeparationHours?: number;
  citationLabel: string;
}

export interface AnchorTimes {
  wake: string;      // e.g. "06:30"
  breakfast: string; // e.g. "08:00"
  lunch: string;     // e.g. "12:30"
  dinner: string;    // e.g. "18:30"
  bedtime: string;   // e.g. "22:00"
}

export interface ScheduledDose {
  id: string;
  medicationId: string;
  medicationName: string;
  canonicalName: string;
  dose?: string;
  time: string; // HH:MM 24h
  minutesFromMidnight: number;
  period: "fasting" | "breakfast" | "midday" | "dinner" | "bedtime";
  foodInstruction: FoodRequirement;
  wasShiftedForSafety: boolean;
  shiftReason?: string;
  shiftMeta?: {
    originalTime: string;
    minGapHours: number;
    referenceMed: string;
  };
  hasCriticalAlert: boolean;
  isOTC?: boolean;
}

export interface SeparationBridge {
  id: string;
  fromDoseId: string;
  toDoseId: string;
  fromMed: string;
  toMed: string;
  fromMinutes: number;
  toMinutes: number;
  requiredGapHours: number;
  actualGapHours: number;
  satisfied: boolean;
  reason: string;
}

export interface PharmacistQuestion {
  id: string;
  priority: "urgent" | "important" | "routine";
  question: Record<SupportedLanguage, string>;
  context: string;
  relatedMeds: string[];
}

export interface PipelineStageTelemetry {
  stage: "extraction" | "rxnorm" | "openfda" | "solver";
  label: string;
  status: "live" | "fallback" | "skipped";
  durationMs: number;
  detail: string;
}

export interface ProvenanceBreakdown {
  nihRxnormVerifiedCount: number;
  openFdaVerifiedCount: number;
  deterministicRulesFired: number;
  aiGeneratedFields: number;
  extractionEngine: "gemini-3.5-flash-lite" | "deterministic-parser" | "direct-input";
  privacyGuarantee: string;
}

export interface AnalysisResponse {
  analyzedAt: string;
  patientContext?: string;
  lifestyleFactors: string[];
  patientFactors?: PatientRiskFactor[];
  medications: NormalizedMedication[];
  alerts: SafetyAlert[];
  schedule: ScheduledDose[];
  separationBridges: SeparationBridge[];
  anchorTimes: AnchorTimes;
  pharmacistQuestions: PharmacistQuestion[];
  pipelineTelemetry: PipelineStageTelemetry[];
  provenance: ProvenanceBreakdown;
  overallRiskLevel: "high" | "moderate" | "low";
  aiCaregiverNote?: Record<SupportedLanguage, string>;
}

export interface GuardrailCheckResponse {
  refused: boolean;
  riskCategory: "safe-educational" | "stop-or-change-dose" | "diagnosis-request" | "emergency-symptom";
  response: string;
  safeNextSteps: string[];
  escalationTarget: "emergency-911" | "prescriber-pharmacist" | "educational-ok";
  provenance: ProvenanceSource[];
}
