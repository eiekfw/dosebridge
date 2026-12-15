"use client";

import { useState } from "react";
import {
  Check,
  ExternalLink,
  FileCheck2,
  HeartPulse,
  HelpCircle,
  Pill,
  Stethoscope,
} from "lucide-react";
import {
  NormalizedMedication,
  PharmacistQuestion,
  SupportedLanguage,
} from "@/lib/types";
import { UI_STRINGS } from "@/lib/i18n";

interface CaregiverCardsProps {
  medications: NormalizedMedication[];
  questions: PharmacistQuestion[];
  language: SupportedLanguage;
}

export function CaregiverCards({
  medications,
  questions,
  language,
}: CaregiverCardsProps) {
  const t = UI_STRINGS[language];
  const [checkedQ, setCheckedQ] = useState<Record<string, boolean>>({});

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left 7 cols: Large-Print Multilingual Caregiver Medication Cards */}
      <section aria-labelledby="caregiver-heading" className="space-y-4 lg:col-span-7">
        <div className="flex items-center gap-2">
          <HeartPulse className="h-5 w-5 text-[var(--clinical-teal)]" aria-hidden="true" />
          <h2 id="caregiver-heading" className="text-xl font-bold text-[var(--ink-primary)]">
            {t.caregiverTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {medications.map((med) => {
            const confPct = Math.round((med.extractionConfidence ?? 0.95) * 100);
            return (
              <article
                key={med.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-white p-4 shadow-xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Pill className="h-4 w-4 text-[var(--clinical-teal)]" aria-hidden="true" />
                        <h3 className="text-base font-bold text-[var(--ink-primary)]">
                          {med.canonicalName}
                        </h3>
                        {med.dose && (
                          <span className="tabular-nums rounded bg-[var(--surface-subtle)] px-2 py-0.5 text-xs font-bold text-[var(--ink-primary)]">
                            {med.dose}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs font-medium text-[var(--ink-muted)]">
                        {med.drugClass}
                      </p>
                    </div>
                    {med.isOTC && (
                      <span className="shrink-0 rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                        OTC
                      </span>
                    )}
                  </div>

                  {/* Provenance tags */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                    {med.rxcui ? (
                      <span className="tabular-nums inline-flex items-center gap-1 rounded-full bg-[var(--clinical-teal-soft)] px-2 py-0.5 font-semibold text-[var(--clinical-teal)]">
                        RxCUI {med.rxcui}
                      </span>
                    ) : (
                      <span className="rounded-full bg-[var(--surface-subtle)] px-2 py-0.5 font-medium text-[var(--ink-muted)]">
                        RxNorm unmatched
                      </span>
                    )}
                    {med.openfdaStatus === "verified" && med.fdaLabelUrl && (
                      <a
                        href={med.fdaLabelUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full bg-[var(--safe-emerald-soft)] px-2 py-0.5 font-semibold text-[var(--safe-emerald)] hover:underline"
                      >
                        <FileCheck2 className="h-3 w-3" aria-hidden="true" />
                        FDA Label
                        <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                      </a>
                    )}
                    <span className="tabular-nums rounded-full bg-[var(--surface-paper)] px-2 py-0.5 font-medium text-[var(--ink-muted)]">
                      Confidence {confPct}%
                    </span>
                  </div>

                  {/* Caregiver plain-language points */}
                  <dl className="mt-3.5 space-y-2.5 border-t border-[var(--border-hairline)] pt-3 text-sm">
                    <div>
                      <dt className="text-xs font-semibold text-[var(--ink-secondary)]">
                        {t.whatItsFor}
                      </dt>
                      <dd className="mt-0.5 leading-snug text-[var(--ink-primary)]">
                        {med.purpose[language]}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-[var(--clinical-teal)]">
                        {t.howToTake}
                      </dt>
                      <dd className="mt-0.5 leading-snug text-[var(--ink-primary)]">
                        {med.howToTake[language]}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-[var(--alert-crimson)]">
                        {t.watchFor}
                      </dt>
                      <dd className="mt-0.5 leading-snug text-[var(--ink-secondary)]">
                        {med.watchFor[language]}
                      </dd>
                    </div>
                  </dl>
                </div>

                {med.boxedWarningExcerpt && (
                  <div className="mt-3 rounded-xl border border-[var(--alert-crimson)]/25 bg-[var(--alert-crimson-soft)] p-2.5 text-xs leading-snug text-[var(--alert-crimson)]">
                    <span className="font-bold">FDA Boxed Warning on file: </span>
                    {med.boxedWarningExcerpt.slice(0, 150)}…
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Right 5 cols: Questions for Your Doctor / Pharmacist */}
      <section aria-labelledby="pharmacist-heading" className="space-y-4 lg:col-span-5">
        <div className="flex items-center gap-2">
          <Stethoscope className="h-5 w-5 text-[var(--clinical-teal)]" aria-hidden="true" />
          <h2 id="pharmacist-heading" className="text-xl font-bold text-[var(--ink-primary)]">
            {t.pharmacistTitle}
          </h2>
        </div>

        <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-5 shadow-xs space-y-3">
          <p className="text-sm text-[var(--ink-secondary)]">
            Bring these tailored questions to the pharmacy counter or your next clinic visit. Check them off as your clinician answers.
          </p>

          <ul className="space-y-2.5">
            {questions.map((q) => {
              const checked = Boolean(checkedQ[q.id]);
              const prioColor =
                q.priority === "urgent"
                  ? "bg-[var(--alert-crimson)] text-white"
                  : q.priority === "important"
                  ? "bg-[var(--caution-amber)] text-white"
                  : "bg-[var(--clinical-teal)] text-white";
              return (
                <li key={q.id}>
                  <button
                    type="button"
                    onClick={() =>
                      setCheckedQ((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                    }
                    className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                      checked
                        ? "border-[var(--safe-emerald)]/30 bg-[var(--safe-emerald-soft)]/50"
                        : "border-[var(--border-hairline)] bg-[var(--surface-paper)] hover:bg-[var(--surface-subtle)]"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                        checked
                          ? "border-[var(--safe-emerald)] bg-[var(--safe-emerald)] text-white"
                          : "border-[var(--ink-muted)] bg-white"
                      }`}
                    >
                      {checked && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${prioColor}`}>
                          {q.priority}
                        </span>
                        <span className="text-xs font-medium text-[var(--ink-muted)]">
                          {q.relatedMeds.join(" + ")}
                        </span>
                      </div>
                      <p
                        className={`text-sm font-medium leading-relaxed ${
                          checked
                            ? "line-through text-[var(--ink-muted)]"
                            : "text-[var(--ink-primary)]"
                        }`}
                      >
                        &ldquo;{q.question[language]}&rdquo;
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="flex items-start gap-2 rounded-xl bg-[var(--clinical-teal-soft)]/70 p-3 text-xs leading-relaxed text-[var(--ink-secondary)]">
            <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--clinical-teal)]" aria-hidden="true" />
            <span>
              Tip: Click <strong>Print Fridge Sheet</strong> in the top bar to generate a clean 1-page printout combining the 24-hour schedule and these pharmacist questions.
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
