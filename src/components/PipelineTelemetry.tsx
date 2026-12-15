"use client";

import { CheckCircle2, Clock, Cpu, Database, FileSearch } from "lucide-react";
import { PipelineStageTelemetry, SupportedLanguage } from "@/lib/types";
import { UI_STRINGS } from "@/lib/i18n";

interface PipelineTelemetryProps {
  stages: PipelineStageTelemetry[];
  language: SupportedLanguage;
}

const STAGE_ICONS = {
  extraction: Cpu,
  rxnorm: Database,
  openfda: FileSearch,
  solver: Clock,
};

export function PipelineTelemetry({ stages, language }: PipelineTelemetryProps) {
  if (!stages.length) return null;
  const p = UI_STRINGS[language].pipeline;
  const totalMs = stages.reduce((acc, s) => acc + s.durationMs, 0);

  return (
    <section
      aria-label={p.title}
      className="no-print overflow-hidden rounded-xl border border-[var(--rule-hairline)] bg-[var(--paper-slip)]"
    >
      <div className="flex items-center justify-between border-b border-[var(--rule-hairline)] px-4 py-3">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-[var(--verified-sage)]" aria-hidden="true" />
          <h2 className="text-xs font-bold text-[var(--ink-obsidian)]">{p.title}</h2>
        </div>
        <span className="tabular-nums text-[11px] font-semibold text-[var(--ink-muted)]">
          {p.totalMs(totalMs)}
        </span>
      </div>

      <ol className="divide-y divide-[var(--rule-hairline)] px-4">
        {stages.map((stage) => {
          const Icon = STAGE_ICONS[stage.stage];
          const isLive = stage.status === "live";
          return (
            <li key={stage.stage} className="py-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Icon className="h-3.5 w-3.5 text-[var(--spruce-deep)]" aria-hidden="true" />
                  <span className="text-xs font-bold text-[var(--ink-obsidian)]">
                    {p.stageLabels[stage.stage]}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="tabular-nums text-[11px] text-[var(--ink-muted)]">
                    {stage.durationMs} ms
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                      isLive
                        ? "bg-[var(--verified-sage-soft)] text-[var(--verified-sage)]"
                        : "bg-[var(--rx-amber-soft)] text-[var(--rx-amber)]"
                    }`}
                  >
                    {isLive ? p.live : p.local}
                  </span>
                </div>
              </div>
              <p className="mt-1 text-[11px] leading-snug text-[var(--ink-slate)]">
                {stage.detail}
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
