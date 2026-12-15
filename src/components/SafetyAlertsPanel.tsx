"use client";

import { useState } from "react";
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Database,
  FileCheck2,
} from "lucide-react";
import { ProvenanceSource, SafetyAlert, SupportedLanguage } from "@/lib/types";
import { UI_STRINGS } from "@/lib/i18n";

interface SafetyAlertsPanelProps {
  alerts: SafetyAlert[];
  language: SupportedLanguage;
}

const PROVENANCE_LABELS: Record<ProvenanceSource, string> = {
  "openfda-label": "Verified via OpenFDA Label",
  "nih-rxnorm": "NIH RxNorm RxCUI",
  "clinical-rule-engine": "Clinical Rule Engine",
  "gemini-ai": "Gemini AI Synthesis",
  "deterministic-parser": "Deterministic Parser",
  "constraint-solver": "24h Constraint Solver",
};

export function SafetyAlertsPanel({ alerts, language }: SafetyAlertsPanelProps) {
  const t = UI_STRINGS[language];
  const [expandedId, setExpandedId] = useState<string | null>(alerts[0]?.id ?? null);

  return (
    <section aria-labelledby="alerts-heading" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[var(--rule-strong)] pb-3">
        <div>
          <h2
            id="alerts-heading"
            className="font-editorial text-2xl font-semibold text-[var(--ink-obsidian)]"
          >
            {t.alertsTitle}
          </h2>
          <p className="text-xs text-[var(--ink-slate)]">
            Grounded in verbatim OpenFDA drug labels and deterministic pharmacology rules
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="rounded-md bg-[var(--signal-crimson-soft)] px-2.5 py-1 text-[var(--signal-crimson)]">
            {alerts.filter((a) => a.severity === "critical").length} Critical
          </span>
          <span className="rounded-md bg-[var(--rx-amber-soft)] px-2.5 py-1 text-[var(--rx-amber)]">
            {alerts.filter((a) => a.severity === "timing" || a.severity === "moderate").length}{" "}
            Timing / Moderate
          </span>
        </div>
      </div>

      {alerts.length === 0 ? (
        <div className="flex items-start gap-3 rounded-xl border border-[var(--verified-sage)]/30 bg-[var(--verified-sage-soft)] p-5">
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--verified-sage)]"
            aria-hidden="true"
          />
          <div>
            <p className="text-base font-bold text-[var(--ink-obsidian)]">{t.noAlertsTitle}</p>
            <p className="mt-1 text-sm text-[var(--ink-slate)]">{t.noAlertsDesc}</p>
          </div>
        </div>
      ) : (
        <div className="space-y-3.5">
          {alerts.map((alert) => {
            const isExpanded = expandedId === alert.id;
            const isCritical = alert.severity === "critical";
            const isTiming = alert.severity === "timing";

            const railClass = isCritical
              ? "border-l-[5px] border-l-[var(--signal-crimson)]"
              : isTiming
              ? "border-l-[5px] border-l-[var(--rx-amber)]"
              : "border-l-[5px] border-l-[var(--spruce-deep)]";

            const badgeClass = isCritical
              ? "bg-[var(--signal-crimson)] text-white"
              : isTiming
              ? "bg-[var(--rx-amber)] text-white"
              : "bg-[var(--spruce-deep)] text-white";

            const SeverityIcon = isCritical
              ? AlertOctagon
              : isTiming
              ? Clock
              : AlertTriangle;

            const severityLabel = isCritical
              ? "Critical Safety Conflict"
              : isTiming
              ? `Timing Gap (≥ ${alert.minSeparationHours ?? 4}h)`
              : "Moderate Caution";

            return (
              <article
                key={alert.id}
                className={`overflow-hidden rounded-xl border border-[var(--rule-hairline)] bg-[var(--paper-sheet)] ${railClass}`}
              >
                <div className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded px-2.5 py-0.5 text-xs font-bold ${badgeClass}`}
                        >
                          <SeverityIcon className="h-3.5 w-3.5" aria-hidden="true" />
                          {severityLabel}
                        </span>
                        {alert.medicationsInvolved.map((med) => (
                          <span
                            key={med}
                            className="rounded border border-[var(--rule-hairline)] bg-[var(--paper-slip)] px-2 py-0.5 text-xs font-bold text-[var(--ink-obsidian)]"
                          >
                            {med}
                          </span>
                        ))}
                      </div>
                      <h3 className="font-editorial text-xl font-semibold text-[var(--ink-obsidian)]">
                        {alert.title}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : alert.id)}
                      aria-expanded={isExpanded}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[var(--rule-hairline)] bg-[var(--paper-slip)] px-3 py-1.5 text-xs font-bold text-[var(--ink-slate)] transition-colors hover:border-[var(--rule-strong)] hover:text-[var(--ink-obsidian)]"
                    >
                      <span>{isExpanded ? "Hide FDA proof" : "Inspect FDA proof"}</span>
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>

                  <p className="mt-3 text-[15px] leading-relaxed text-[var(--ink-obsidian)]">
                    {alert.plainSummary[language]}
                  </p>

                  {/* Recommended clinical next step */}
                  <div className="mt-3.5 rounded-lg border border-[var(--rule-hairline)] bg-[var(--paper-slip)] px-4 py-3">
                    <p className="text-xs font-bold text-[var(--spruce-deep)]">
                      Recommended next step
                    </p>
                    <p className="mt-0.5 text-sm leading-relaxed text-[var(--ink-slate)]">
                      {alert.actionableStep[language]}
                    </p>
                  </div>

                  {/* Provenance stamps */}
                  <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                    {alert.provenance.map((src) => (
                      <span
                        key={src}
                        className="inline-flex items-center gap-1 rounded border border-[var(--rule-hairline)] bg-white px-2 py-0.5 text-[11px] font-semibold text-[var(--ink-slate)]"
                      >
                        {src === "openfda-label" ? (
                          <FileCheck2 className="h-3 w-3 text-[var(--verified-sage)]" />
                        ) : (
                          <Database className="h-3 w-3 text-[var(--spruce-deep)]" />
                        )}
                        {PROVENANCE_LABELS[src]}
                      </span>
                    ))}
                  </div>
                </div>

                {isExpanded && (
                  <div className="space-y-3 border-t border-[var(--rule-hairline)] bg-[var(--paper-slip)] px-5 py-4">
                    <div>
                      <p className="text-xs font-bold text-[var(--ink-slate)]">
                        Pharmacological mechanism
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--ink-obsidian)]">
                        {alert.mechanism}
                      </p>
                    </div>

                    {alert.fdaQuote ? (
                      <div className="rounded-lg border border-[var(--verified-sage)]/30 bg-white p-3.5">
                        <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--verified-sage)]">
                          <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Verbatim OpenFDA Drug Label Excerpt ({alert.citationLabel})
                        </p>
                        <blockquote className="mt-2 border-l-2 border-[var(--verified-sage)] pl-3 text-xs italic leading-relaxed text-[var(--ink-slate)]">
                          &ldquo;{alert.fdaQuote}&rdquo;
                        </blockquote>
                      </div>
                    ) : (
                      <p className="text-xs text-[var(--ink-muted)]">
                        Source reference: {alert.citationLabel}
                      </p>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
