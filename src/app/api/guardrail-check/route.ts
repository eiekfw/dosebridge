import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateEducationalAnswerWithGemini } from "@/lib/gemini";
import { evaluateClinicalGuardrail } from "@/lib/guardrails";

const guardrailSchema = z.object({
  question: z.string().min(2).max(600),
  language: z.enum(["en", "zh-TW", "es"]).default("en"),
  medications: z.array(z.string()).max(25).default([]),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = guardrailSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please enter a valid question." }, { status: 400 });
    }

    // Step 1: Deterministic clinical safety gate ALWAYS runs before any LLM call
    const verdict = evaluateClinicalGuardrail(parsed.data.question, parsed.data.language);
    if (verdict.refused) {
      return NextResponse.json(verdict);
    }

    // Step 2: If query is safe & educational, enrich with Gemini when available
    const byokKey = req.headers.get("x-gemini-api-key") || undefined;
    const aiAnswer = await generateEducationalAnswerWithGemini(
      parsed.data.question,
      parsed.data.medications,
      parsed.data.language,
      byokKey
    );

    if (aiAnswer) {
      return NextResponse.json({
        ...verdict,
        response: aiAnswer,
        provenance: ["clinical-rule-engine", "gemini-ai"],
      });
    }

    return NextResponse.json(verdict);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Guardrail evaluation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
