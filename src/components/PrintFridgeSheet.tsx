"use client";

import { AnalysisResponse, SupportedLanguage } from "@/lib/types";
import { UI_STRINGS } from "@/lib/i18n";

interface PrintFridgeSheetProps {
  analysis: AnalysisResponse | null;
  language: SupportedLanguage;
}

export function PrintFridgeSheet({ analysis, language }: PrintFridgeSheetProps) {
  if (!analysis) return null;
  const t = UI_STRINGS[language];
  const p = t.print;

  return (
    <div className="print-only space-y-5 text-black">
      <div className="flex items-end justify-between border-b-2 border-black pb-3">
        <div>
          <h1 className="text-2xl font-bold">{p.sheetTitle}</h1>
          <p className="text-xs">
            NIH RxNorm &amp; OpenFDA · {new Date(analysis.analyzedAt).toLocaleDateString()}
          </p>
        </div>
        <p className="text-xs font-semibold">{p.fridgeHint}</p>
      </div>

      <div>
        <h2 className="mb-2 text-base font-bold">{t.timelineTitle}</h2>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-black text-left">
              <th className="py-1.5 pr-3">{p.colTime}</th>
              <th className="py-1.5 pr-3">{p.colMed}</th>
              <th className="py-1.5 pr-3">{p.colRule}</th>
              <th className="py-1.5">{p.colDone}</th>
            </tr>
          </thead>
          <tbody>
            {analysis.schedule.map((dose) => (
              <tr key={dose.id} className="border-b border-gray-300">
                <td className="tabular-nums py-2 pr-3 font-bold">{dose.time}</td>
                <td className="py-2 pr-3 font-semibold">
                  {dose.canonicalName} {dose.dose ? `(${dose.dose})` : ""}
                </td>
                <td className="py-2 pr-3 text-xs">
                  {dose.wasShiftedForSafety && dose.shiftMeta
                    ? t.shiftedExplanation(
                        dose.shiftMeta.originalTime,
                        dose.time,
                        dose.shiftMeta.minGapHours,
                        dose.shiftMeta.referenceMed
                      )
                    : t.foodBadges[dose.foodInstruction]}
                </td>
                <td className="py-2">[ ]</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {analysis.alerts.length > 0 && (
        <div>
          <h2 className="mb-2 text-base font-bold">{p.alertsHeading}</h2>
          <ul className="space-y-2 text-xs">
            {analysis.alerts.map((a) => (
              <li key={a.id} className="rounded border border-gray-400 p-2">
                <p className="font-bold">{a.titleI18n?.[language] ?? a.title}</p>
                <p>{a.plainSummary[language]}</p>
                <p className="mt-0.5 font-semibold">
                  {p.actionPrefix} {a.actionableStep[language]}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <h2 className="mb-2 text-base font-bold">{t.pharmacistTitle}</h2>
        <ol className="list-decimal space-y-1.5 pl-5 text-xs">
          {analysis.pharmacistQuestions.map((q) => (
            <li key={q.id}>{q.question[language]}</li>
          ))}
        </ol>
      </div>

      <p className="border-t border-gray-400 pt-2 text-[10px]">{t.disclaimerBanner}</p>
    </div>
  );
}
