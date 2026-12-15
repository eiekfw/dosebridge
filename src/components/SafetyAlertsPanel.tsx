"use client";

import { useState } from "react";
import {
  AlertOctagon,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Clock,
  CheckCircle2,
  Database,
  FileCheck2,
  ShieldAlert,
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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-5 w-5 text-[var(--clinical-teal)]" aria-hidden="true" />
          <h2 id="alerts-heading" className="text-xl font-bold text-[var(--ink-primary)]">
            {t.alertsTitle}
          </h2>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="rounded-full bg-[var(--alert-crimson-soft)] px-2.5 py-1 text-[var(--alert-crimson)]">
            {alerts.filter((a) => a.severity === "critical").length} Critical
          </span>
          <span className="rounded-full bg-[var(--caution-amber-soft)] px-2.5 py-1 text-[var(--caution-amber)]">
            {alerts.filter((a) => a.severity === "timing" || a.severity === "moderate").length}{" "}
            Timing / Moderate
          </span>
        </div>
      </div>

      {alerts.length === 0 ? (
        <div className="flex items-start gap-3 rounded-2xl border border-[var(--safe-emerald)]/30 bg-[var(--safe-emerald-soft)] p-5">
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--safe-emerald)]"
            aria-hidden="true"
          />
          <div>
            <p className="text-base font-semibold text-[var(--ink-primary)]">
              {t.noAlertsTitle}
            </p>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">{t.noAlertsDesc}</p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => {
            const isExpanded = expandedId === alert.id;
            const isCritical = alert.severity === "critical";
            const isTiming = alert.severity === "timing";

            const borderClass = isCritical
              ? "border-l-4 border-l-[var(--alert-crimson)] border-[var(--alert-crimson)]/25 bg-white"
              : isTiming
              ? "border-l-4 border-l-[var(--clinical-teal)] border-[var(--border-hairline)] bg-white"
              : "border-l-4 border-l-[var(--caution-amber)] border-[var(--caution-amber)]/30 bg-white";

            const badgeClass = isCritical
              ? "bg-[var(--alert-crimson)] text-white"
              : isTiming
              ? "bg-[var(--clinical-teal)] text-white"
              : "bg-[var(--caution-amber)] text-white";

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
                className={`overflow-hidden rounded-2xl border shadow-xs ${borderClass}`}
              >
                <div className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeClass}`}
                        >
                          <SeverityIcon className="h-3.5 w-3.5" aria-hidden="true" />
                          {severityLabel}
                        </span>
                        {alert.medicationsInvolved.map((med) => (
                          <span
                            key={med}
                            className="rounded-md border border-[var(--border-hairline)] bg-[var(--surface-paper)] px-2 py-0.5 text-xs font-semibold text-[var(--ink-primary)]"
                          >
                            {med}
                          </span>
                        ))}
                      </div>
                      <h3 className="text-base font-bold text-[var(--ink-primary)] sm:text-lg">
                        {alert.title}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : alert.id)}
                      aria-expanded={isExpanded}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-paper)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
                    >
                      <span>{isExpanded ? "Hide FDA proof" : "Inspect FDA proof"}</span>
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>

                  {/* Plain-language caregiver explanation */}
                  <p className="mt-3 text-[15px] leading-relaxed text-[var(--ink-primary)]">
                    {alert.plainSummary[language]}
                  </p>

                  {/* Actionable safe guidance */}
                  <div className="mt-3 rounded-xl bg-[var(--surface-subtle)] p-3.5">
                    <p className="text-sm font-semibold text-[var(--ink-primary)]">
                      Recommended next step
                    </p>
                    <p className="mt-0.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                      {alert.actionableStep[language]}
                    </p>
                  </div>

                  {/* Provenance Badges */}
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    {alert.provenance.map((src) => (
                      <span
                        key={src}
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[var(--ink-secondary)]"
                      >
                        {src === "openfda-label" ? (
                          <FileCheck2 className="h-3 w-3 text-[var(--safe-emerald)]" />
                        ) : (
                          <Database className="h-3 w-3 text-[var(--clinical-teal)]" />
                        )}
                        {PROVENANCE_LABELS[src]}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Expandable Clinical Mechanism & Verbatim OpenFDA Citation */}
                {isExpanded && (
                  <div className="border-t border-[var(--border-hairline)] bg-[var(--surface-paper)] px-5 py-4 space-y-3">
                    <div>
                      <p className="text-xs font-semibold text-[var(--ink-secondary)]">
                        Pharmacological mechanism
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--ink-primary)]">
                        {alert.mechanism}
                      </p>
                    </div>

                    {alert.fdaQuote ? (
                      <div className="rounded-xl border border-[var(--clinical-teal)]/25 bg-white p-3.5">
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--clinical-teal)]">
                          <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Verbatim OpenFDA Drug Label Excerpt ({alert.citationLabel})
                        </p>
                        <blockquote className="mt-1.5 border-l-2 border-[var(--clinical-teal)] pl-3 text-xs leading-relaxed text-[var(--ink-secondary)]">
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
