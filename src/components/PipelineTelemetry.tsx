"use client";

import { CheckCircle2, Cpu, Database, Clock, FileSearch } from "lucide-react";
import { PipelineStageTelemetry } from "@/lib/types";

interface PipelineTelemetryProps {
  stages: PipelineStageTelemetry[];
}

const STAGE_ICONS = {
  extraction: Cpu,
  rxnorm: Database,
  openfda: FileSearch,
  solver: Clock,
};

export function PipelineTelemetry({ stages }: PipelineTelemetryProps) {
  if (!stages.length) return null;

  return (
    <section
      aria-label="Neuro-symbolic verification pipeline status"
      className="no-print rounded-2xl border border-[var(--border-hairline)] bg-white p-4 shadow-xs"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-[var(--safe-emerald)]" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
            Neuro-Symbolic Verification Pipeline
          </h2>
        </div>
        <span className="tabular-nums text-xs text-[var(--ink-muted)]">
          Total runtime:{" "}
          {stages.reduce((acc, s) => acc + s.durationMs, 0)} ms
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {stages.map((stage) => {
          const Icon = STAGE_ICONS[stage.stage];
          const isLive = stage.status === "live";
          return (
            <div
              key={stage.stage}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-paper)] p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Icon className="h-4 w-4 text-[var(--clinical-teal)]" aria-hidden="true" />
                  <span className="text-xs font-semibold text-[var(--ink-primary)]">
                    {stage.label}
                  </span>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    isLive
                      ? "bg-[var(--safe-emerald-soft)] text-[var(--safe-emerald)]"
                      : "bg-[var(--caution-amber-soft)] text-[var(--caution-amber)]"
                  }`}
                >
                  {isLive ? "Live" : "Local"}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-snug text-[var(--ink-secondary)]">
                {stage.detail}
              </p>
              <p className="tabular-nums mt-1 text-[11px] text-[var(--ink-muted)]">
                {stage.durationMs} ms
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
