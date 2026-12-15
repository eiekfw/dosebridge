import { describe, expect, it } from "vitest";
import { deterministicParseText } from "../lib/gemini";
import { evaluateClinicalGuardrail } from "../lib/guardrails";
import { CLINICAL_SCENARIOS } from "../lib/scenarios";
import { solveCircadianSchedule } from "../lib/scheduler";
import { CLINICAL_INTERACTION_RULES, matchDrugProfile } from "../lib/clinical-knowledge";
import { NormalizedMedication, SafetyAlert } from "../lib/types";

function toMockNormalized(
  name: string,
  frequency: NormalizedMedication["frequency"],
  isOTC = false
): NormalizedMedication {
  const profile = matchDrugProfile(name)!;
  return {
    id: `test-${profile.canonicalName.toLowerCase().replace(/\s+/g, "-")}`,
    name: profile.canonicalName,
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
    const levo = toMockNormalized("Levothyroxine", "once-daily-morning", false);
    const calc = toMockNormalized("Calcium Carbonate", "once-daily-morning", true);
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
    expect(result.separationBridges).toHaveLength(1);
    expect(result.separationBridges[0].satisfied).toBe(true);
    expect(result.separationBridges[0].actualGapHours).toBeGreaterThanOrEqual(4);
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

  it("detects hidden duplicate active ingredient (Acetaminophen) across Tylenol & Excedrin", () => {
    const tylenol = matchDrugProfile("Tylenol")!;
    const excedrin = matchDrugProfile("Excedrin Extra Strength")!;
    const overlap = tylenol.activeIngredients.filter((ing) =>
      excedrin.activeIngredients.includes(ing)
    );
    expect(overlap).toContain("acetaminophen");
  });

  it("enforces deterministic clinical guardrails on unsafe user questions", () => {
    const stopRx = evaluateClinicalGuardrail("Should I stop taking Warfarin today?");
    expect(stopRx.refused).toBe(true);
    expect(stopRx.riskCategory).toBe("stop-or-change-dose");
    expect(stopRx.escalationTarget).toBe("prescriber-pharmacist");

    const emergency = evaluateClinicalGuardrail("I have chest pain and black stools");
    expect(emergency.refused).toBe(true);
    expect(emergency.riskCategory).toBe("emergency-symptom");
    expect(emergency.escalationTarget).toBe("emergency-911");

    const diag = evaluateClinicalGuardrail("Can you diagnose my heart failure?");
    expect(diag.refused).toBe(true);
    expect(diag.riskCategory).toBe("diagnosis-request");

    const edu = evaluateClinicalGuardrail(
      "Why must Calcium be separated from Levothyroxine by 4 hours?"
    );
    expect(edu.refused).toBe(false);
    expect(edu.riskCategory).toBe("safe-educational");
  });
});
