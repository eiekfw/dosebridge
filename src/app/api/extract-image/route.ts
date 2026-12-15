import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { extractMedicationsFromImage } from "@/lib/gemini";
import { runNeuroSymbolicPipeline } from "@/lib/pipeline";

const imageSchema = z.object({
  imageBase64: z.string().min(40),
  mimeType: z.string().default("image/jpeg"),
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

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = imageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please upload a valid pill bottle or discharge sheet image." },
        { status: 400 }
      );
    }

    const byokKey = req.headers.get("x-gemini-api-key") || undefined;
    const extraction = await extractMedicationsFromImage(
      parsed.data.imageBase64,
      parsed.data.mimeType,
      byokKey
    );

    if (extraction.medications.length === 0) {
      return NextResponse.json(
        {
          error:
            "No legible medication names were found in this image. Try a clearer photo with label text facing the camera, or paste the medication list directly.",
        },
        { status: 422 }
      );
    }

    const analysis = await runNeuroSymbolicPipeline({
      medications: extraction.medications,
      lifestyleFactors: extraction.lifestyleFactors,
      anchorTimes: parsed.data.anchorTimes,
      patientContext: "Extracted from uploaded pill bottle / discharge photo via Gemini 3.5 Flash Lite Vision",
      geminiApiKey: byokKey,
    });

    // Reflect live Gemini Vision in Stage 1 telemetry
    if (analysis.pipelineTelemetry[0]) {
      analysis.pipelineTelemetry[0].status = "live";
      analysis.pipelineTelemetry[0].detail = `Gemini 3.5 Flash Lite Vision read ${extraction.medications.length} medication(s) from photo`;
    }
    analysis.provenance.extractionEngine = "gemini-3.5-flash-lite";
    analysis.provenance.aiGeneratedFields = extraction.medications.length;

    return NextResponse.json(analysis);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Image extraction failed";
    const status = message.includes("GEMINI_API_KEY_REQUIRED") ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
