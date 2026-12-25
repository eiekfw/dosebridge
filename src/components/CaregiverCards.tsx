"use client";

import { useEffect, useState } from "react";
import {
  Check,
  ExternalLink,
  FileCheck2,
  Scissors,
  Square,
  Stethoscope,
  Volume2,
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
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speechLang =
    language === "zh-TW" ? "zh-TW" : language === "es" ? "es-ES" : "en-US";

  const stopSpeaking = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
  };

  const speakText = (id: string, text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speakingId === id) {
      stopSpeaking();
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = speechLang;
    utter.rate = 0.96;
    utter.onend = () => setSpeakingId(null);
    utter.onerror = () => setSpeakingId(null);
    setSpeakingId(id);
    window.speechSynthesis.speak(utter);
  };

  const buildMedSpeech = (med: NormalizedMedication) =>
    `${med.canonicalName}${med.dose ? `, ${med.dose}` : ""}. ${t.whatItsFor}: ${
      med.purpose[language]
    } ${t.howToTake}: ${med.howToTake[language]} ${t.watchFor}: ${med.watchFor[language]}`;

  return (
    <div className="space-y-8">
      {/* Tactile Prescription Bottle Label Caregiver Cards */}
      <section aria-labelledby="caregiver-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[var(--rule-strong)] pb-3">
          <div>
            <h2
              id="caregiver-heading"
              className="font-editorial text-2xl font-semibold text-[var(--ink-obsidian)]"
            >
              {t.caregiverTitle}
            </h2>
            <p className="text-xs text-[var(--ink-slate)]">{t.caregiverSubtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[var(--ink-muted)]">{t.capLegend}</span>
            <button
              type="button"
              onClick={() =>
                speakText(
                  "all-cards",
                  medications.map((m) => buildMedSpeech(m)).join("  ")
                )
              }
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[var(--spruce-deep)]/35 bg-white px-2.5 py-1 text-xs font-bold text-[var(--spruce-deep)] transition-colors hover:bg-[var(--spruce-soft)]"
            >
              {speakingId === "all-cards" ? (
                <Square className="h-3 w-3 fill-current text-[var(--signal-crimson)]" aria-hidden="true" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-[var(--rx-amber)]" aria-hidden="true" />
              )}
              <span>
                {speakingId === "all-cards" ? t.stopReadingBtn : t.readAllAloudBtn}
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {medications.map((med) => {
            const confPct = Math.round((med.extractionConfidence ?? 0.95) * 100);
            const capBg = med.isOTC ? "bg-[var(--rx-amber)]" : "bg-[var(--spruce-deep)]";

            return (
              <article
                key={med.id}
                className="flex flex-col overflow-hidden rounded-xl border border-[var(--rule-hairline)] bg-[var(--paper-sheet)]"
              >
                {/* Authentic Prescription Bottle Top Band */}
                <div className={`flex items-center justify-between gap-2 px-4 py-3 text-white ${capBg}`}>
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                      <h3 className="font-editorial truncate text-lg font-semibold leading-tight">
                        {med.canonicalName}
                      </h3>
                      {med.dose && (
                        <span className="tabular-nums shrink-0 rounded bg-white/20 px-2 py-0.5 text-xs font-bold">
                          {med.dose}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-white/80">
                      {med.drugClass}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => speakText(med.id, buildMedSpeech(med))}
                      aria-label={`${
                        speakingId === med.id ? t.stopReadingBtn : t.readAloudBtn
                      } ${med.canonicalName}`}
                      className="inline-flex h-7 items-center gap-1 rounded bg-white/15 px-2 text-[11px] font-bold text-white transition-colors hover:bg-white/25"
                    >
                      {speakingId === med.id ? (
                        <Square className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                      ) : (
                        <Volume2 className="h-3 w-3" aria-hidden="true" />
                      )}
                      <span>{speakingId === med.id ? t.stopReadingBtn : t.readAloudBtn}</span>
                    </button>
                    <span className="rounded border border-white/30 px-1.5 py-0.5 text-[10px] font-bold">
                      {med.isOTC ? "OTC" : "Rx"}
                    </span>
                  </div>
                </div>

                {/* RxCUI + Live FDA Label Specimen Strip */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rule-hairline)] bg-[var(--paper-slip)] px-4 py-2 text-[11px]">
                  <div className="flex items-center gap-2">
                    {med.rxcui ? (
                      <span className="tabular-nums font-bold text-[var(--spruce-deep)]">
                        RxCUI {med.rxcui}
                      </span>
                    ) : (
                      <span className="text-[var(--ink-muted)]">{t.rxnormPending}</span>
                    )}
                    {med.openfdaStatus === "verified" && med.fdaLabelUrl && (
                      <a
                        href={med.fdaLabelUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-[var(--verified-sage)] hover:underline"
                      >
                        <FileCheck2 className="h-3 w-3" aria-hidden="true" />
                        {t.openFdaLabelLink}
                        <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                  <span className="tabular-nums font-medium text-[var(--ink-muted)]">
                    {t.confidenceLabel(confPct)}
                  </span>
                </div>

                {/* Large-Print Caregiver Rows */}
                <dl className="flex-1 divide-y divide-[var(--rule-hairline)] px-4 py-1 text-sm">
                  <div className="py-2.5">
                    <dt className="text-xs font-bold text-[var(--ink-slate)]">
                      {t.whatItsFor}
                    </dt>
                    <dd className="mt-0.5 leading-snug text-[var(--ink-obsidian)]">
                      {med.purpose[language]}
                    </dd>
                  </div>
                  <div className="py-2.5">
                    <dt className="text-xs font-bold text-[var(--spruce-deep)]">
                      {t.howToTake}
                    </dt>
                    <dd className="mt-0.5 leading-snug text-[var(--ink-obsidian)]">
                      {med.howToTake[language]}
                    </dd>
                  </div>
                  <div className="py-2.5">
                    <dt className="text-xs font-bold text-[var(--signal-crimson)]">
                      {t.watchFor}
                    </dt>
                    <dd className="mt-0.5 leading-snug text-[var(--ink-slate)]">
                      {med.watchFor[language]}
                    </dd>
                  </div>
                </dl>

                {med.boxedWarningExcerpt && (
                  <div className="border-t border-[var(--signal-crimson)]/25 bg-[var(--signal-crimson-soft)] px-4 py-2.5 text-xs leading-snug text-[var(--signal-crimson)]">
                    <span className="font-bold">{t.fdaBoxedLabel}: </span>
                    {med.boxedWarningExcerpt.slice(0, 140)}…
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Perforated Tear-Off Pharmacist Consultation Slip */}
      <section
        aria-labelledby="pharmacist-heading"
        className="overflow-hidden rounded-xl border border-[var(--rule-strong)] bg-[var(--paper-slip)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[var(--paper-inset)] px-5 py-2.5 text-xs font-semibold text-[var(--ink-slate)]">
          <div className="flex items-center gap-1.5">
            <Scissors className="h-3.5 w-3.5 text-[var(--rx-amber)]" aria-hidden="true" />
            <span>{t.tearOffTitle}</span>
          </div>
          <span>{t.tearOffSubtitle}</span>
        </div>
        <div className="rx-perforation" aria-hidden="true" />

        <div className="space-y-4 p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Stethoscope className="h-5 w-5 text-[var(--spruce-deep)]" aria-hidden="true" />
            <h2
              id="pharmacist-heading"
              className="font-editorial text-2xl font-semibold text-[var(--ink-obsidian)]"
            >
              {t.pharmacistTitle}
            </h2>
          </div>

          <ul className="divide-y divide-[var(--rule-hairline)] border-y border-[var(--rule-hairline)]">
            {questions.map((q) => {
              const checked = Boolean(checkedQ[q.id]);
              const prioColor =
                q.priority === "urgent"
                  ? "bg-[var(--signal-crimson)] text-white"
                  : q.priority === "important"
                  ? "bg-[var(--rx-amber)] text-white"
                  : "bg-[var(--spruce-deep)] text-white";
              return (
                <li key={q.id}>
                  <button
                    type="button"
                    onClick={() =>
                      setCheckedQ((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                    }
                    className="flex w-full items-start gap-3 py-3.5 text-left transition-colors hover:bg-white/60"
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                        checked
                          ? "border-[var(--verified-sage)] bg-[var(--verified-sage)] text-white"
                          : "border-[var(--rule-strong)] bg-white"
                      }`}
                    >
                      {checked && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${prioColor}`}>
                          {t.priorityLabels[q.priority]}
                        </span>
                        <span className="text-xs font-semibold text-[var(--ink-muted)]">
                          {q.relatedMeds.join(" + ")}
                        </span>
                      </div>
                      <p
                        className={`text-[15px] font-medium leading-relaxed ${
                          checked
                            ? "line-through text-[var(--ink-muted)]"
                            : "text-[var(--ink-obsidian)]"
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
        </div>
      </section>
    </div>
  );
}
