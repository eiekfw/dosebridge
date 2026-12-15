"use client";

import { AlertOctagon, ArrowRightLeft, CheckCircle2, FileCheck2 } from "lucide-react";
import { CLINICAL_SCENARIOS, ClinicalScenario } from "@/lib/scenarios";
import { AnalysisResponse, SupportedLanguage } from "@/lib/types";
import { UI_STRINGS } from "@/lib/i18n";

interface DossierMastheadProps {
  language: SupportedLanguage;
  activeScenarioId: string | null;
  analysis: AnalysisResponse | null;
  onSelectScenario: (scenario: ClinicalScenario) => void;
}

export function DossierMasthead({
  language,
  activeScenarioId,
  analysis,
  onSelectScenario,
}: DossierMastheadProps) {
  const t = UI_STRINGS[language];

  const criticalCount = analysis?.alerts.filter((a) => a.severity === "critical").length ?? 0;
  const rxVerified = analysis?.provenance.nihRxnormVerifiedCount ?? 0;
  const fdaVerified = analysis?.provenance.openFdaVerifiedCount ?? 0;
  const totalMeds = analysis?.medications.length ?? 0;
  const gapsSolved = analysis?.separationBridges.filter((b) => b.satisfied).length ?? 0;

  return (
    <section className="no-print border-b border-[var(--spruce-border)] bg-[var(--spruce-deep)] text-white">
      <div className="mx-auto grid max-w-[1380px] grid-cols-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:items-end lg:px-8 lg:py-10">
        {/* Left 7 Columns: Authoritative Editorial Title + Clinical Dossier Ledger Strip */}
        <div className="space-y-6 lg:col-span-7">
          <div className="space-y-3">
            <h1 className="font-editorial text-3xl font-medium tracking-tight text-white sm:text-[2.6rem] sm:leading-[1.12]">
              {t.headline}
            </h1>
            <p className="max-w-2xl text-[15px] leading-relaxed text-[#C4DADB]">
              {t.subheadline}
            </p>
          </div>

          {/* Architectural Clinical Dossier Stamp Ledger */}
          <div className="grid grid-cols-2 gap-y-4 border-t border-white/15 pt-5 sm:grid-cols-4 sm:divide-x sm:divide-white/15">
            <div className="sm:pr-4">
              <div className="flex items-center gap-1.5 text-xs text-[#A7C5C7]">
                {criticalCount > 0 ? (
                  <AlertOctagon className="h-3.5 w-3.5 text-[#FF8A95]" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#5CE0A8]" aria-hidden="true" />
                )}
                <span>{t.mastheadMetrics.critical}</span>
              </div>
              <p
                className={`tabular-nums mt-1 font-editorial text-3xl font-semibold ${
                  criticalCount > 0 ? "text-[#FF9AA3]" : "text-[#7BE6B9]"
                }`}
              >
                {analysis ? criticalCount : "—"}
              </p>
            </div>

            <div className="sm:px-4">
              <div className="flex items-center gap-1.5 text-xs text-[#A7C5C7]">
                <FileCheck2 className="h-3.5 w-3.5 text-[#7BE6B9]" aria-hidden="true" />
                <span>{t.mastheadMetrics.openfda}</span>
              </div>
              <p className="tabular-nums mt-1 font-editorial text-3xl font-semibold text-white">
                {analysis ? `${fdaVerified}/${totalMeds}` : "—"}
              </p>
            </div>

            <div className="sm:px-4">
              <p className="text-xs text-[#A7C5C7]">{t.mastheadMetrics.rxnorm}</p>
              <p className="tabular-nums mt-1 font-editorial text-3xl font-semibold text-white">
                {analysis ? `${rxVerified}/${totalMeds}` : "—"}
              </p>
            </div>

            <div className="sm:pl-4">
              <div className="flex items-center gap-1.5 text-xs text-[#A7C5C7]">
                <ArrowRightLeft className="h-3.5 w-3.5 text-[#F2B374]" aria-hidden="true" />
                <span>{t.mastheadMetrics.gapsSolved}</span>
              </div>
              <p className="tabular-nums mt-1 font-editorial text-3xl font-semibold text-[#F7C591]">
                {analysis ? gapsSolved : "—"}
              </p>
            </div>
          </div>
        </div>

        {/* Right 5 Columns: Tactile Pharmacy Prescription Case Slips */}
        <div className="space-y-2.5 lg:col-span-5">
          <div className="flex items-center justify-between text-xs text-[#A7C5C7]">
            <span className="font-semibold text-[#E5EFEF]">{t.scenariosLabel}</span>
            <span>{t.noLoginNeeded}</span>
          </div>

          <div className="space-y-2">
            {CLINICAL_SCENARIOS.map((sc, idx) => {
              const isSelected = activeScenarioId === sc.id;
              const stripeColor =
                idx === 0
                  ? "bg-[#E06D6D]"
                  : idx === 1
                  ? "bg-[#E5974E]"
                  : "bg-[#65C4B8]";

              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => onSelectScenario(sc)}
                  className={`group relative flex w-full items-start gap-3 overflow-hidden rounded-lg border px-4 py-3 text-left transition-colors ${
                    isSelected
                      ? "border-[#F2B374] bg-[#FAF8F3] text-[var(--ink-obsidian)]"
                      : "border-white/15 bg-[var(--spruce-mid)]/85 text-white hover:border-white/35 hover:bg-[var(--spruce-mid)]"
                  }`}
                >
                  <span
                    className={`absolute inset-y-0 left-0 w-1.5 ${stripeColor}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1 pl-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-semibold ${
                          isSelected ? "text-[var(--rx-amber)]" : "text-[#F2B374]"
                        }`}
                      >
                        {sc.badge[language]}
                      </span>
                      {isSelected && (
                        <span className="rounded bg-[var(--spruce-deep)] px-2 py-0.5 text-[10px] font-bold text-white">
                          {t.activeDossier}
                        </span>
                      )}
                    </div>
                    <p
                      className={`mt-0.5 text-sm font-bold ${
                        isSelected ? "text-[var(--ink-obsidian)]" : "text-white"
                      }`}
                    >
                      {sc.title[language]}
                    </p>
                    <p
                      className={`mt-0.5 line-clamp-1 text-xs ${
                        isSelected ? "text-[var(--ink-slate)]" : "text-[#BFD7D8]"
                      }`}
                    >
                      {sc.highlights[language][0]}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
