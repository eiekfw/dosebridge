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

  return (
    <div className="print-only space-y-5 text-black">
      <div className="flex items-end justify-between border-b-2 border-black pb-3">
        <div>
          <h1 className="text-2xl font-bold">DoseBridge — Daily Medication Care Plan</h1>
          <p className="text-xs">
            Grounded in NIH RxNorm &amp; OpenFDA Labels · Generated{" "}
            {new Date(analysis.analyzedAt).toLocaleDateString()}
          </p>
        </div>
        <p className="text-xs font-semibold">Post on refrigerator · Bring to pharmacy visits</p>
      </div>

      {/* 24h Schedule Table */}
      <div>
        <h2 className="mb-2 text-base font-bold">{t.timelineTitle}</h2>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-black text-left">
              <th className="py-1.5 pr-3">Time</th>
              <th className="py-1.5 pr-3">Medication &amp; Dose</th>
              <th className="py-1.5 pr-3">Food / Timing Rule</th>
              <th className="py-1.5">Done</th>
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
                  {dose.shiftReason ? dose.shiftReason : dose.foodInstruction.replace(/-/g, " ")}
                </td>
                <td className="py-2">[ ]</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Critical Alerts */}
      {analysis.alerts.length > 0 && (
        <div>
          <h2 className="mb-2 text-base font-bold">Important Safety Alerts</h2>
          <ul className="space-y-2 text-xs">
            {analysis.alerts.map((a) => (
              <li key={a.id} className="rounded border border-gray-400 p-2">
                <p className="font-bold">
                  [{a.severity.toUpperCase()}] {a.title}
                </p>
                <p>{a.plainSummary[language]}</p>
                <p className="mt-0.5 font-semibold">Action: {a.actionableStep[language]}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Questions for Doctor / Pharmacist */}
      <div>
        <h2 className="mb-2 text-base font-bold">{t.pharmacistTitle}</h2>
        <ol className="list-decimal space-y-1.5 pl-5 text-xs">
          {analysis.pharmacistQuestions.map((q) => (
            <li key={q.id}>{q.question[language]}</li>
          ))}
        </ol>
      </div>

      <p className="border-t border-gray-400 pt-2 text-[10px]">
        {t.disclaimerBanner}
      </p>
    </div>
  );
}
