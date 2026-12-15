import { GoogleGenAI, Type } from "@google/genai";
import { DRUG_PROFILES, matchDrugProfile } from "./clinical-knowledge";
import { MedicationFrequency, MedicationInput, SupportedLanguage } from "./types";

export interface ExtractionResult {
  medications: MedicationInput[];
  lifestyleFactors: string[];
  engine: "gemini-3.5-flash-lite" | "deterministic-parser";
  notes?: string;
}

const GEMINI_MODEL = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";

const VALID_FREQUENCIES: MedicationFrequency[] = [
  "once-daily-morning",
  "once-daily-evening",
  "once-daily-bedtime",
  "twice-daily",
  "three-times-daily",
  "as-needed",
];

function sanitizeFrequency(val: string | undefined, fallback: MedicationFrequency): MedicationFrequency {
  if (!val) return fallback;
  const v = val.toLowerCase().trim() as MedicationFrequency;
  if (VALID_FREQUENCIES.includes(v)) return v;
  if (v.includes("bed") || v.includes("night") || v.includes("hs")) return "once-daily-bedtime";
  if (v.includes("eve") || v.includes("pm") || v.includes("dinner")) return "once-daily-evening";
  if (v.includes("twice") || v.includes("bid") || v.includes("12") || v.includes("2x")) return "twice-daily";
  if (v.includes("three") || v.includes("tid") || v.includes("3x")) return "three-times-daily";
  if (v.includes("need") || v.includes("prn")) return "as-needed";
  return fallback;
}

/**
 * Deterministic regex + clinical lexicon parser fallback.
 * Guarantees zero-friction demo execution even when no GEMINI_API_KEY is supplied.
 */
export function deterministicParseText(rawText: string): ExtractionResult {
  const medications: MedicationInput[] = [];
  const seenKeys = new Set<string>();
  const lowerFull = rawText.toLowerCase();

  const lifestyleFactors: string[] = [];
  if (/grapefruit|柚子|葡萄柚/i.test(lowerFull)) lifestyleFactors.push("grapefruit");
  if (/alcohol|wine|beer|drinking|飲酒|喝酒/i.test(lowerFull)) lifestyleFactors.push("alcohol");

  // Line-by-line parse
  const lines = rawText
    .split(/\r?\n|;|•/)
    .map((l) => l.replace(/^[\s\d.)\-*•]+/, "").trim())
    .filter((l) => l.length >= 3);

  const inferFreq = (line: string, def: MedicationFrequency): MedicationFrequency => {
    const l = line.toLowerCase();
    if (/bedtime|at night|before sleep|睡前|hs\b/.test(l)) return "once-daily-bedtime";
    if (/evening|dinner|pm\b|晚間|晚上/.test(l)) return "once-daily-evening";
    if (/twice|bid\b|every 12|2 times|一天兩次|早晚/.test(l)) return "twice-daily";
    if (/three times|tid\b|3 times|一天三次|三餐/.test(l)) return "three-times-daily";
    if (/as needed|prn\b|for pain|for cough|for headache|需要時/.test(l)) return "as-needed";
    if (/morning|breakfast|am\b|早上|清晨/.test(l)) return "once-daily-morning";
    return def;
  };

  for (const line of lines) {
    // Check known profiles first
    let matchedAnyKnown = false;
    for (const [key, profile] of Object.entries(DRUG_PROFILES)) {
      const hit = profile.aliases.some((alias) => {
        const rx = new RegExp(`\\b${alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
        return rx.test(line);
      });
      if (hit && !seenKeys.has(key)) {
        seenKeys.add(key);
        matchedAnyKnown = true;
        const doseMatch = line.match(/(\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml|iu))/i);
        medications.push({
          id: `med-${key}-${medications.length + 1}`,
          name: profile.canonicalName,
          dose: doseMatch ? doseMatch[1] : undefined,
          frequency: inferFreq(line, profile.defaultFrequency),
          foodHint: profile.defaultFood,
          isOTC: profile.isOTC,
          extractionConfidence: 0.91,
          extractionSource: "deterministic-parser",
        });
      }
    }

    // Also capture arbitrary medication lines like "Nitroglycerin 0.4 mg" or "Tramadol 50 mg twice daily"
    if (!matchedAnyKnown) {
      const genericMatch = line.match(
        /^([A-Za-z][A-Za-z0-9\s/-]{2,32}?)\s+(\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml|iu|units?))/i
      );
      if (genericMatch) {
        const rawName = genericMatch[1].trim();
        const normKey = rawName.toLowerCase();
        if (
          !seenKeys.has(normKey) &&
          !/^(age|patient|discharge|medication|list|regimen|note|take)/i.test(rawName)
        ) {
          seenKeys.add(normKey);
          medications.push({
            id: `med-custom-${medications.length + 1}`,
            name: rawName,
            dose: genericMatch[2],
            frequency: inferFreq(line, "once-daily-morning"),
            foodHint: /empty stomach|fasting|空腹/i.test(line)
              ? "empty-stomach"
              : /with food|with meal|飯後|隨餐/i.test(line)
              ? "with-food"
              : "any",
            isOTC: /otc|over-the-counter|supplement/i.test(line),
            extractionConfidence: 0.82,
            extractionSource: "deterministic-parser",
          });
        }
      }
    }
  }

  return {
    medications,
    lifestyleFactors,
    engine: "deterministic-parser",
  };
}

function getGeminiClient(overrideApiKey?: string): GoogleGenAI | null {
  const apiKey = overrideApiKey?.trim() || process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

const EXTRACTION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    medications: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "Medication generic or brand name" },
          dose: { type: Type.STRING, description: "Strength such as 5 mg or 50 mcg" },
          frequency: {
            type: Type.STRING,
            description:
              "One of: once-daily-morning, once-daily-evening, once-daily-bedtime, twice-daily, three-times-daily, as-needed",
          },
          foodHint: {
            type: Type.STRING,
            description: "One of: empty-stomach, with-food, bedtime, any",
          },
          isOTC: { type: Type.BOOLEAN },
          confidence: {
            type: Type.NUMBER,
            description: "Confidence from 0.0 to 1.0 based on clarity of label/text",
          },
          notes: { type: Type.STRING, description: "Brief label instruction if present" },
        },
        required: ["name", "frequency", "confidence"],
      },
    },
    lifestyleFactors: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Detected dietary/lifestyle factors such as grapefruit or alcohol",
    },
  },
  required: ["medications", "lifestyleFactors"],
};

export async function extractMedicationsFromText(
  rawText: string,
  overrideApiKey?: string
): Promise<ExtractionResult> {
  const ai = getGeminiClient(overrideApiKey);
  if (!ai) {
    return deterministicParseText(rawText);
  }

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `You are a clinical pharmacy extraction parser. Extract EVERY prescription medication, OTC medicine, and supplement mentioned in the text below. Do NOT invent drugs that are not mentioned. Return strict JSON.\n\nText:\n${rawText}`,
            },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: EXTRACTION_SCHEMA,
        temperature: 0.1,
      },
    });

    const parsed = JSON.parse(response.text || "{}") as {
      medications?: Array<{
        name: string;
        dose?: string;
        frequency?: string;
        foodHint?: string;
        isOTC?: boolean;
        confidence?: number;
        notes?: string;
      }>;
      lifestyleFactors?: string[];
    };

    const meds: MedicationInput[] = (parsed.medications ?? [])
      .filter((m) => m.name && m.name.trim().length > 1)
      .map((m, idx) => {
        const known = matchDrugProfile(m.name);
        return {
          id: `med-ai-${idx + 1}`,
          name: m.name.trim(),
          dose: m.dose?.trim() || undefined,
          frequency: sanitizeFrequency(m.frequency, known?.defaultFrequency ?? "once-daily-morning"),
          foodHint:
            m.foodHint === "empty-stomach" ||
            m.foodHint === "with-food" ||
            m.foodHint === "bedtime" ||
            m.foodHint === "any"
              ? m.foodHint
              : known?.defaultFood ?? "any",
          isOTC: typeof m.isOTC === "boolean" ? m.isOTC : known?.isOTC ?? false,
          notes: m.notes?.trim() || undefined,
          extractionConfidence: Math.max(0.4, Math.min(0.99, m.confidence ?? 0.9)),
          extractionSource: "gemini-ai",
        };
      });

    if (meds.length === 0) {
      return deterministicParseText(rawText);
    }

    return {
      medications: meds,
      lifestyleFactors: (parsed.lifestyleFactors ?? []).map((s) => s.toLowerCase().trim()),
      engine: "gemini-3.5-flash-lite",
    };
  } catch {
    return deterministicParseText(rawText);
  }
}

export async function extractMedicationsFromImage(
  base64Data: string,
  mimeType: string,
  overrideApiKey?: string
): Promise<ExtractionResult> {
  const ai = getGeminiClient(overrideApiKey);
  if (!ai) {
    throw new Error(
      "GEMINI_API_KEY_REQUIRED: Photo scanning uses Gemini Multimodal Vision. Add a Gemini API key in API Settings (free at aistudio.google.com) or paste the medication text directly."
    );
  }

  const cleanBase64 = base64Data.includes(",") ? base64Data.split(",")[1] : base64Data;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: [
      {
        role: "user",
        parts: [
          {
            inlineData: {
              data: cleanBase64,
              mimeType: mimeType || "image/jpeg",
            },
          },
          {
            text: "Extract all visible medication names, strengths (dose), dosing frequencies, and food/timing instructions from this pill bottle, pharmacy bag, or hospital discharge sheet. Assign an honest confidence score (0.0-1.0) reflecting label legibility. Never invent unreadable text. Return strict JSON.",
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: EXTRACTION_SCHEMA,
      temperature: 0.1,
    },
  });

  const parsed = JSON.parse(response.text || "{}") as {
    medications?: Array<{
      name: string;
      dose?: string;
      frequency?: string;
      foodHint?: string;
      isOTC?: boolean;
      confidence?: number;
      notes?: string;
    }>;
    lifestyleFactors?: string[];
  };

  const medications: MedicationInput[] = (parsed.medications ?? [])
    .filter((m) => m.name && m.name.trim().length > 1)
    .map((m, idx) => {
      const known = matchDrugProfile(m.name);
      return {
        id: `med-img-${idx + 1}`,
        name: m.name.trim(),
        dose: m.dose?.trim() || undefined,
        frequency: sanitizeFrequency(m.frequency, known?.defaultFrequency ?? "once-daily-morning"),
        foodHint:
          m.foodHint === "empty-stomach" ||
          m.foodHint === "with-food" ||
          m.foodHint === "bedtime" ||
          m.foodHint === "any"
            ? m.foodHint
            : known?.defaultFood ?? "any",
        isOTC: typeof m.isOTC === "boolean" ? m.isOTC : known?.isOTC ?? false,
        notes: m.notes?.trim() || undefined,
        extractionConfidence: Math.max(0.35, Math.min(0.99, m.confidence ?? 0.86)),
        extractionSource: "gemini-ai",
      };
    });

  return {
    medications,
    lifestyleFactors: (parsed.lifestyleFactors ?? []).map((s) => s.toLowerCase().trim()),
    engine: "gemini-3.5-flash-lite",
  };
}

export async function generateEducationalAnswerWithGemini(
  question: string,
  medicationNames: string[],
  language: SupportedLanguage,
  overrideApiKey?: string
): Promise<string | null> {
  const ai = getGeminiClient(overrideApiKey);
  if (!ai) return null;

  const langLabel =
    language === "zh-TW" ? "Traditional Chinese (繁體中文)" : language === "es" ? "Spanish" : "English";

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `You are DoseBridge, a strictly educational medication-safety assistant.
Rules:
1. NEVER tell the user to stop, start, double, or change any prescription dose.
2. NEVER diagnose a condition.
3. Explain clearly in plain ${langLabel} (max 3 short sentences) why timing, food, or interactions matter, and end with one concrete question they can ask their pharmacist.

Current regimen: ${medicationNames.join(", ") || "None specified"}
User question: ${question}`,
            },
          ],
        },
      ],
      config: { temperature: 0.2 },
    });
    return response.text?.trim() || null;
  } catch {
    return null;
  }
}
