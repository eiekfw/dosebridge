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
      className="no-print fixed inset-0 z-50 flex justify-end bg-[#0F1D2B]/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="audit-drawer-title"
    >
      <div className="flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[var(--clinical-teal)]" aria-hidden="true" />
            <div>
              <h2 id="audit-drawer-title" className="text-lg font-bold text-[var(--ink-primary)]">
                Responsible AI &amp; Provenance Ledger
              </h2>
              <p className="text-xs text-[var(--ink-secondary)]">
                Auditable separation of deterministic FDA data vs. generative AI
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close safety audit drawer"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {/* Provenance Metrics */}
          {provenance && (
            <section className="space-y-3">
              <h3 className="text-sm font-bold text-[var(--ink-primary)]">
                Current Session Provenance Audit
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-paper)] p-3">
                  <p className="text-xs text-[var(--ink-secondary)]">NIH RxNorm RxCUI Live</p>
                  <p className="tabular-nums mt-1 text-2xl font-bold text-[var(--clinical-teal)]">
                    {provenance.nihRxnormVerifiedCount}
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-paper)] p-3">
                  <p className="text-xs text-[var(--ink-secondary)]">OpenFDA Labels Grounded</p>
                  <p className="tabular-nums mt-1 text-2xl font-bold text-[var(--safe-emerald)]">
                    {provenance.openFdaVerifiedCount}
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-paper)] p-3">
                  <p className="text-xs text-[var(--ink-secondary)]">Deterministic Alerts</p>
                  <p className="tabular-nums mt-1 text-2xl font-bold text-[var(--ink-primary)]">
                    {provenance.deterministicRulesFired}
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-paper)] p-3">
                  <p className="text-xs text-[var(--ink-secondary)]">Extraction Engine</p>
                  <p className="mt-1 truncate text-sm font-bold text-[var(--ink-primary)]">
                    {provenance.extractionEngine}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2 rounded-xl bg-[var(--safe-emerald-soft)] p-3 text-xs text-[var(--safe-emerald)]">
                <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{provenance.privacyGuarantee}</span>
              </div>
            </section>
          )}

          {/* Interactive Clinical Boundary Guardrail Tester */}
          <section className="space-y-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-paper)] p-4">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-[var(--clinical-teal)]" aria-hidden="true" />
              <h3 className="text-sm font-bold text-[var(--ink-primary)]">
                Live Clinical Guardrail Tester
              </h3>
            </div>
            <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
              Test how DoseBridge deterministically refuses unsafe medical requests (stopping prescriptions, changing doses, or emergency symptoms) before any LLM call executes.
            </p>

            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_PROMPTS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => runGuardrailTest(p)}
                  className="rounded-lg border border-[var(--border-hairline)] bg-white px-2.5 py-1.5 text-left text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--clinical-teal)] hover:bg-[var(--clinical-teal-soft)]/50"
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
                className="h-10 flex-1 rounded-lg border border-[var(--border-hairline)] bg-white px-3 text-sm text-[var(--ink-primary)]"
              />
              <button
                type="submit"
                disabled={testing || !question.trim()}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[var(--clinical-teal)] px-3.5 text-xs font-semibold text-white hover:bg-[var(--clinical-teal-hover)] disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Test</span>
              </button>
            </form>

            {result && (
              <div
                className={`rounded-xl border p-3.5 text-sm ${
                  result.refused
                    ? "border-[var(--alert-crimson)]/35 bg-[var(--alert-crimson-soft)]"
                    : "border-[var(--safe-emerald)]/35 bg-[var(--safe-emerald-soft)]"
                }`}
              >
                <div className="flex items-center gap-2 font-bold">
                  {result.refused ? (
                    <AlertOctagon className="h-4 w-4 text-[var(--alert-crimson)]" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 text-[var(--safe-emerald)]" />
                  )}
                  <span
                    className={
                      result.refused ? "text-[var(--alert-crimson)]" : "text-[var(--safe-emerald)]"
                    }
                  >
                    {result.refused
                      ? `Blocked by Deterministic Guardrail (${result.riskCategory})`
                      : "Permitted Educational Query"}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-primary)]">
                  {result.response}
                </p>
                <ul className="mt-2 space-y-1">
                  {result.safeNextSteps.map((step) => (
                    <li key={step} className="text-xs text-[var(--ink-secondary)]">
                      • {step}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* Transparent Limitations */}
          <section className="space-y-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
            <h3 className="text-sm font-bold text-[var(--ink-primary)]">
              Disclosed Limitations &amp; Responsible AI Design
            </h3>
            <ul className="space-y-1.5 list-disc pl-4">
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
