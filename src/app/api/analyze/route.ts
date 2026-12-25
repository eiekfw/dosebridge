import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { runNeuroSymbolicPipeline } from "@/lib/pipeline";

const medicationSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  dose: z.string().optional(),
  frequency: z.enum([
    "once-daily-morning",
    "once-daily-evening",
    "once-daily-bedtime",
    "twice-daily",
    "three-times-daily",
    "as-needed",
  ]),
  foodHint: z.enum(["empty-stomach", "with-food", "bedtime", "any"]).optional(),
  isOTC: z.boolean().optional(),
  notes: z.string().optional(),
  extractionConfidence: z.number().min(0).max(1).optional(),
  extractionSource: z
    .enum(["gemini-ai", "deterministic-parser", "user-input", "scenario"])
    .optional(),
});

const analyzeSchema = z.object({
  rawText: z.string().max(12000).optional(),
  medications: z.array(medicationSchema).max(25).optional(),
  lifestyleFactors: z.array(z.string()).max(10).optional(),
  patientFactors: z.array(z.enum(["age-65-plus", "kidney-caution", "liver-caution"])).max(5).optional(),
  patientContext: z.string().max(500).optional(),
  anchorTimes: z
    .object({
      wake: z.string(),
      breakfast: z.string(),
      lunch: z.string(),
      dinner: z.string(),
      bedtime: z.string(),
    })
    .optional(),
});

export async function GET() {
  return NextResponse.json({
    service: "DoseBridge Neuro-Symbolic Clinical Grounding API",
    serverGeminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    liveClinicalApis: ["NIH RxNorm REST (rxnav.nlm.nih.gov)", "OpenFDA Drug Label (api.fda.gov)"],
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = analyzeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid medication payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const byokKey = req.headers.get("x-gemini-api-key") || undefined;

    const result = await runNeuroSymbolicPipeline({
      ...parsed.data,
      geminiApiKey: byokKey,
    });

    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected analysis error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
