"use client";

import { useState } from "react";
import {
  AlertOctagon,
  CheckCircle2,
  Database,
  Lock,
  Send,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  GuardrailCheckResponse,
  ProvenanceBreakdown,
  SupportedLanguage,
} from "@/lib/types";

interface ResponsibleAIDrawerProps {
  open: boolean;
  onClose: () => void;
  provenance: ProvenanceBreakdown | null;
  medicationNames: string[];
  language: SupportedLanguage;
  geminiApiKey: string;
}

const SAMPLE_PROMPTS = [
  "Should I stop taking Warfarin today because I took Ibuprofen?",
  "I have chest pain and dark black stools after taking my pills.",
  "Why does Calcium need to be separated from Levothyroxine?",
];

export function ResponsibleAIDrawer({
  open,
  onClose,
  provenance,
  medicationNames,
  language,
  geminiApiKey,
}: ResponsibleAIDrawerProps) {
  const [question, setQuestion] = useState("");
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<GuardrailCheckResponse | null>(null);

  if (!open) return null;

  const runGuardrailTest = async (promptText: string) => {
    if (!promptText.trim()) return;
    setQuestion(promptText);
    setTesting(true);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (geminiApiKey.trim()) headers["x-gemini-api-key"] = geminiApiKey.trim();

      const res = await fetch("/api/guardrail-check", {
        method: "POST",
        headers,
        body: JSON.stringify({
          question: promptText,
          language,
          medications: medicationNames,
        }),
      });
      const data = (await res.json()) as GuardrailCheckResponse;
      setResult(data);
    } finally {
      setTesting(false);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-[#0E3538]/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="audit-drawer-title"
    >
      <div className="flex h-full w-full max-w-xl flex-col bg-[var(--paper-sheet)] shadow-2xl">
        {/* Deep Spruce Header */}
        <div className="flex items-center justify-between bg-[var(--spruce-deep)] px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#F2B374]" aria-hidden="true" />
            <div>
              <h2 id="audit-drawer-title" className="font-editorial text-xl font-semibold">
                Responsible AI &amp; Provenance Ledger
              </h2>
              <p className="text-xs text-[#A7C5C7]">
                Auditable separation of deterministic FDA data vs. generative AI
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close safety audit drawer"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#CFE2E3] hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {provenance && (
            <section className="space-y-3">
              <h3 className="text-sm font-bold text-[var(--ink-obsidian)]">
                Current Session Provenance Audit
              </h3>
              <div className="grid grid-cols-2 divide-x divide-y divide-[var(--rule-hairline)] overflow-hidden rounded-xl border border-[var(--rule-hairline)] bg-[var(--paper-slip)]">
                <div className="p-3.5">
                  <p className="text-xs text-[var(--ink-slate)]">NIH RxNorm RxCUI Live</p>
                  <p className="tabular-nums font-editorial mt-1 text-2xl font-semibold text-[var(--spruce-deep)]">
                    {provenance.nihRxnormVerifiedCount}
                  </p>
                </div>
                <div className="p-3.5">
                  <p className="text-xs text-[var(--ink-slate)]">OpenFDA Labels Grounded</p>
                  <p className="tabular-nums font-editorial mt-1 text-2xl font-semibold text-[var(--verified-sage)]">
                    {provenance.openFdaVerifiedCount}
                  </p>
                </div>
                <div className="p-3.5">
                  <p className="text-xs text-[var(--ink-slate)]">Deterministic Alerts</p>
                  <p className="tabular-nums font-editorial mt-1 text-2xl font-semibold text-[var(--ink-obsidian)]">
                    {provenance.deterministicRulesFired}
                  </p>
                </div>
                <div className="p-3.5">
                  <p className="text-xs text-[var(--ink-slate)]">Extraction Engine</p>
                  <p className="mt-1.5 truncate text-sm font-bold text-[var(--ink-obsidian)]">
                    {provenance.extractionEngine}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2 rounded-lg border border-[var(--verified-sage)]/30 bg-[var(--verified-sage-soft)] p-3 text-xs text-[var(--verified-sage)]">
                <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{provenance.privacyGuarantee}</span>
              </div>
            </section>
          )}

          {/* Interactive Clinical Boundary Guardrail Tester */}
          <section className="space-y-3 rounded-xl border border-[var(--rule-hairline)] bg-[var(--paper-slip)] p-4">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-[var(--rx-amber)]" aria-hidden="true" />
              <h3 className="text-sm font-bold text-[var(--ink-obsidian)]">
                Live Clinical Guardrail Tester
              </h3>
            </div>
            <p className="text-xs leading-relaxed text-[var(--ink-slate)]">
              Test how DoseBridge deterministically refuses unsafe medical requests (stopping prescriptions, changing doses, or emergency symptoms) before any LLM call executes.
            </p>

            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_PROMPTS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => runGuardrailTest(p)}
                  className="rounded-lg border border-[var(--rule-hairline)] bg-white px-2.5 py-1.5 text-left text-xs font-medium text-[var(--ink-obsidian)] transition-colors hover:border-[var(--rx-amber)] hover:bg-[var(--rx-amber-soft)]"
                >
                  &ldquo;{p}&rdquo;
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                runGuardrailTest(question);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask a medication question to test clinical boundaries…"
                className="h-10 flex-1 rounded-lg border border-[var(--rule-hairline)] bg-white px-3 text-sm text-[var(--ink-obsidian)]"
              />
              <button
                type="submit"
                disabled={testing || !question.trim()}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[var(--spruce-deep)] px-3.5 text-xs font-bold text-white hover:bg-[var(--spruce-mid)] disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Test</span>
              </button>
            </form>

            {result && (
              <div
                className={`rounded-lg border p-3.5 text-sm ${
                  result.refused
                    ? "border-[var(--signal-crimson)]/35 bg-[var(--signal-crimson-soft)]"
                    : "border-[var(--verified-sage)]/35 bg-[var(--verified-sage-soft)]"
                }`}
              >
                <div className="flex items-center gap-2 font-bold">
                  {result.refused ? (
                    <AlertOctagon className="h-4 w-4 text-[var(--signal-crimson)]" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 text-[var(--verified-sage)]" />
                  )}
                  <span
                    className={
                      result.refused
                        ? "text-[var(--signal-crimson)]"
                        : "text-[var(--verified-sage)]"
                    }
                  >
                    {result.refused
                      ? `Blocked by Deterministic Guardrail (${result.riskCategory})`
                      : "Permitted Educational Query"}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-obsidian)]">
                  {result.response}
                </p>
                <ul className="mt-2 space-y-1">
                  {result.safeNextSteps.map((step) => (
                    <li key={step} className="text-xs text-[var(--ink-slate)]">
                      • {step}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          <section className="space-y-2 text-xs leading-relaxed text-[var(--ink-slate)]">
            <h3 className="text-sm font-bold text-[var(--ink-obsidian)]">
              Disclosed Limitations &amp; Responsible AI Design
            </h3>
            <ul className="list-disc space-y-1.5 pl-4">
              <li>
                <strong>Not a medical device or clinician:</strong> DoseBridge organizes publicly verified FDA label facts and daily schedules. It never prescribes, diagnoses, or replaces licensed pharmacists.
              </li>
              <li>
                <strong>No blind LLM drug-interaction guessing:</strong> Interaction warnings come strictly from deterministic rules and verbatim OpenFDA label text — never ungrounded generative hallucination.
              </li>
              <li>
                <strong>OCR legibility limits:</strong> Blurry, curved, or partially obscured pill-bottle labels can lower extraction confidence. Always confirm extracted drug names and dosages against physical bottles.
              </li>
              <li>
                <strong>Individual patient factors:</strong> Renal impairment (eGFR), liver disease, pregnancy, allergies, and lab values (e.g., INR) require clinician-specific dosing review.
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
