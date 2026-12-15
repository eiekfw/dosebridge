"use client";

import { useState } from "react";
import {
  AlertOctagon,
  ArrowRightLeft,
  Check,
  CheckCircle2,
  Clock,
  Coffee,
  Moon,
  Sun,
  Sunset,
  Utensils,
} from "lucide-react";
import {
  AnchorTimes,
  ScheduledDose,
  SeparationBridge,
  SupportedLanguage,
} from "@/lib/types";
import { parseTimeToMinutes } from "@/lib/scheduler";
import { UI_STRINGS } from "@/lib/i18n";

interface CircadianTimelineProps {
  schedule: ScheduledDose[];
  bridges: SeparationBridge[];
  anchors: AnchorTimes;
  language: SupportedLanguage;
  onAnchorsChange: (anchors: AnchorTimes) => void;
}

const START_MIN = 330; // 05:30
const END_MIN = 1410; // 23:30
const SPAN = END_MIN - START_MIN;

function timeToX(mins: number, width: number, padX: number): number {
  const clamped = Math.max(START_MIN, Math.min(END_MIN, mins));
  const ratio = (clamped - START_MIN) / SPAN;
  return padX + ratio * (width - padX * 2);
}

const FOOD_BADGE: Record<ScheduledDose["foodInstruction"], string> = {
  "empty-stomach": "Empty stomach · Water only",
  "with-food": "Take with meal",
  bedtime: "Before sleep",
  any: "With or without food",
};

export function CircadianTimeline({
  schedule,
  bridges,
  anchors,
  language,
  onAnchorsChange,
}: CircadianTimelineProps) {
  const t = UI_STRINGS[language];
  const [selectedDoseId, setSelectedDoseId] = useState<string | null>(
    schedule.find((s) => s.wasShiftedForSafety)?.id ?? schedule[0]?.id ?? null
  );
  const [checkedDoses, setCheckedDoses] = useState<Record<string, boolean>>({});

  const toggleDone = (id: string) => {
    setCheckedDoses((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const selectedDose = schedule.find((s) => s.id === selectedDoseId) ?? schedule[0] ?? null;

  // True 2D lane-packing algorithm so pill boxes NEVER overlap horizontally or with separation badges
  const SVG_W = 920;
  const PAD_X = 68;
  const LANE_HEIGHT = 36;
  const PILL_H = 26;

  const compactLabel = (name: string): string => {
    const clean = name.replace(/\s*\([^)]*\)/g, "").trim();
    if (clean.length <= 16) return clean;
    const firstWord = clean.split(/\s+/)[0];
    if (firstWord.length >= 6 && firstWord.length <= 16) return firstWord;
    return clean.slice(0, 15) + "…";
  };

  const rawLayout = (() => {
    const sorted = [...schedule].sort((a, b) => a.minutesFromMidnight - b.minutesFromMidnight);
    const laneRightEdges: number[] = [];

    return sorted.map((dose) => {
      const label = compactLabel(dose.canonicalName);
      const pillW = Math.max(92, Math.min(144, Math.round(label.length * 7.2 + 26)));
      const rawX = timeToX(dose.minutesFromMidnight, SVG_W, PAD_X);
      // Clamp visual box inside SVG padding while keeping the stem anchored at exact time x
      const boxX = Math.max(pillW / 2 + 8, Math.min(SVG_W - pillW / 2 - 8, rawX));
      const left = boxX - pillW / 2;
      const right = boxX + pillW / 2;

      let lane = 0;
      while (lane < laneRightEdges.length && left < laneRightEdges[lane] + 12) {
        lane++;
      }
      laneRightEdges[lane] = right;

      return { dose, label, pillW, stemX: rawX, boxX, lane };
    });
  })();

  const maxLane = rawLayout.reduce((acc, item) => Math.max(acc, item.lane), 0);
  const bridgeBandHeight = bridges.length > 0 ? 54 + Math.max(0, bridges.length - 1) * 32 : 16;
  const AXIS_Y = bridgeBandHeight + (maxLane + 1) * LANE_HEIGHT + 24;
  const SVG_H = AXIS_Y + 78;

  const dosePositions = rawLayout.map((item) => ({
    ...item,
    x: item.boxX,
    y: AXIS_Y - 28 - item.lane * LANE_HEIGHT,
  }));

  const posMap = new Map(dosePositions.map((p) => [p.dose.id, p]));
  const highestPillTopY = dosePositions.reduce(
    (minY, p) => Math.min(minY, p.y - PILL_H / 2),
    AXIS_Y - 40
  );

  const anchorPoints = [
    { key: "wake" as const, label: "Wake", mins: parseTimeToMinutes(anchors.wake), icon: Sun },
    { key: "breakfast" as const, label: "Breakfast", mins: parseTimeToMinutes(anchors.breakfast), icon: Coffee },
    { key: "lunch" as const, label: "Lunch", mins: parseTimeToMinutes(anchors.lunch), icon: Utensils },
    { key: "dinner" as const, label: "Dinner", mins: parseTimeToMinutes(anchors.dinner), icon: Sunset },
    { key: "bedtime" as const, label: "Bedtime", mins: parseTimeToMinutes(anchors.bedtime), icon: Moon },
  ];

  const periods: Array<{
    id: ScheduledDose["period"];
    label: string;
    icon: typeof Sun;
  }> = [
    { id: "fasting", label: t.periodLabels.fasting, icon: Sun },
    { id: "breakfast", label: t.periodLabels.breakfast, icon: Coffee },
    { id: "midday", label: t.periodLabels.midday, icon: Utensils },
    { id: "dinner", label: t.periodLabels.dinner, icon: Sunset },
    { id: "bedtime", label: t.periodLabels.bedtime, icon: Moon },
  ];

  return (
    <section
      aria-labelledby="timeline-heading"
      className="overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-white shadow-xs"
    >
      {/* Header */}
      <div className="border-b border-[var(--border-hairline)] px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-[var(--clinical-teal)]" aria-hidden="true" />
            <h2 id="timeline-heading" className="text-xl font-bold text-[var(--ink-primary)]">
              {t.timelineTitle}
            </h2>
          </div>
          {bridges.length > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--safe-emerald-soft)] px-3 py-1 text-xs font-semibold text-[var(--safe-emerald)]">
              <ArrowRightLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {bridges.filter((b) => b.satisfied).length}/{bridges.length} absorption gap(s) verified
            </span>
          )}
        </div>
        <p className="mt-1 text-sm text-[var(--ink-secondary)]">{t.timelineSubtitle}</p>
      </div>

      {/* Signature Interactive SVG 24-Hour Circadian Dosing Arc */}
      <div className="overflow-x-auto bg-[var(--surface-paper)]/60 px-4 py-5 sm:px-6">
        <svg
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="h-auto w-full min-w-[680px]"
          role="img"
          aria-label="Interactive 24-hour medication dosing timeline with safety separation arcs"
        >
          <defs>
            <linearGradient id="circadianRibbon" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#D7EDF2" />
              <stop offset="28%" stopColor="#EBF6FA" />
              <stop offset="60%" stopColor="#FFF4DC" />
              <stop offset="85%" stopColor="#DCE8F2" />
              <stop offset="100%" stopColor="#C8D7E6" />
            </linearGradient>
          </defs>

          {/* Subtle daylight-to-evening circadian ribbon */}
          <rect
            x={PAD_X}
            y={AXIS_Y - 6}
            width={SVG_W - PAD_X * 2}
            height={12}
            rx={6}
            fill="url(#circadianRibbon)"
            stroke="#C7D9E6"
            strokeWidth="1"
          />

          {/* Hour tick grid lines */}
          {[6, 9, 12, 15, 18, 21, 23].map((hr) => {
            const x = timeToX(hr * 60, SVG_W, PAD_X);
            return (
              <g key={hr}>
                <line
                  x1={x}
                  y1={AXIS_Y + 6}
                  x2={x}
                  y2={AXIS_Y + 14}
                  stroke="#9CB3C4"
                  strokeWidth="1.2"
                />
                <text
                  x={x}
                  y={AXIS_Y + 30}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  fill="#5F7386"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {String(hr).padStart(2, "0")}:00
                </text>
              </g>
            );
          })}

          {/* Anchor markers along the bottom */}
          {anchorPoints.map((a) => {
            const x = timeToX(a.mins, SVG_W, PAD_X);
            return (
              <g key={a.key}>
                <circle cx={x} cy={AXIS_Y} r={4.5} fill="#0B6E75" />
                <text
                  x={x}
                  y={AXIS_Y + 52}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  fill="#0F1D2B"
                >
                  {a.label}
                </text>
                <text
                  x={x}
                  y={AXIS_Y + 66}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#5F7386"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {anchors[a.key]}
                </text>
              </g>
            );
          })}

          {/* Separation Bridge Arcs cleanly positioned in dedicated top band above all pills */}
          {bridges.map((bridge, idx) => {
            const from = posMap.get(bridge.fromDoseId);
            const to = posMap.get(bridge.toDoseId);
            if (!from || !to) return null;

            const midX = (from.stemX + to.stemX) / 2;
            const badgeY = Math.max(10, highestPillTopY - 40 - idx * 32);
            const arcY = badgeY + 12;
            const strokeColor = bridge.satisfied ? "#157347" : "#C2273B";
            const fillBg = bridge.satisfied ? "#EAF7F0" : "#FDF0F2";

            return (
              <g key={bridge.id}>
                <path
                  d={`M ${from.stemX} ${from.y - PILL_H / 2} C ${from.stemX} ${arcY}, ${to.stemX} ${arcY}, ${to.stemX} ${to.y - PILL_H / 2}`}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth="2"
                  strokeDasharray="5 4"
                />
                <rect
                  x={midX - 92}
                  y={badgeY}
                  width={184}
                  height={24}
                  rx={12}
                  fill={fillBg}
                  stroke={strokeColor}
                  strokeWidth="1.2"
                />
                <text
                  x={midX}
                  y={badgeY + 16}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill={strokeColor}
                >
                  {bridge.satisfied
                    ? `✓ ${bridge.actualGapHours}h gap (≥ ${bridge.requiredGapHours}h safe)`
                    : `⚠ ${bridge.actualGapHours}h gap (need ≥ ${bridge.requiredGapHours}h)`}
                </text>
              </g>
            );
          })}

          {/* Interactive Medication Dose Pins (2D lane-packed — zero horizontal overlap) */}
          {dosePositions.map(({ dose, label, pillW, stemX, x, y }) => {
            const isSelected = selectedDose?.id === dose.id;
            const pillStroke = dose.hasCriticalAlert
              ? "#C2273B"
              : dose.wasShiftedForSafety
              ? "#B45309"
              : "#0B6E75";
            const pillBg = isSelected
              ? pillStroke
              : dose.hasCriticalAlert
              ? "#FDF0F2"
              : dose.wasShiftedForSafety
              ? "#FEF6E7"
              : "#FFFFFF";
            const textColor = isSelected ? "#FFFFFF" : "#0F1D2B";

            return (
              <g
                key={dose.id}
                onClick={() => setSelectedDoseId(dose.id)}
                style={{ cursor: "pointer" }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") setSelectedDoseId(dose.id);
                }}
                aria-label={`${dose.canonicalName} scheduled at ${dose.time}`}
              >
                <line
                  x1={stemX}
                  y1={y + PILL_H / 2}
                  x2={stemX}
                  y2={AXIS_Y - 6}
                  stroke={pillStroke}
                  strokeWidth={isSelected ? "2" : "1.2"}
                  strokeOpacity="0.6"
                />
                <rect
                  x={x - pillW / 2}
                  y={y - PILL_H / 2}
                  width={pillW}
                  height={PILL_H}
                  rx={13}
                  fill={pillBg}
                  stroke={pillStroke}
                  strokeWidth={isSelected ? "2" : "1.4"}
                />
                <text
                  x={x}
                  y={y + 4}
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight="600"
                  fill={textColor}
                >
                  {label}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Selected Dose Inspector Pill */}
        {selectedDose && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-white px-4 py-3 text-sm">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="tabular-nums rounded-lg bg-[var(--clinical-teal)] px-2.5 py-1 text-xs font-bold text-white">
                {selectedDose.time}
              </span>
              <span className="font-bold text-[var(--ink-primary)]">
                {selectedDose.canonicalName}
              </span>
              {selectedDose.dose && (
                <span className="tabular-nums text-[var(--ink-secondary)]">
                  {selectedDose.dose}
                </span>
              )}
              <span className="rounded-md bg-[var(--surface-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--ink-secondary)]">
                {FOOD_BADGE[selectedDose.foodInstruction]}
              </span>
            </div>
            {selectedDose.wasShiftedForSafety && selectedDose.shiftReason && (
              <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--caution-amber)]">
                <ArrowRightLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{selectedDose.shiftReason}</span>
              </p>
            )}
            {selectedDose.hasCriticalAlert && !selectedDose.wasShiftedForSafety && (
              <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--alert-crimson)]">
                <AlertOctagon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Has critical interaction alert — review with pharmacist before taking</span>
              </p>
            )}
          </div>
        )}
      </div>

      {/* Live Meal & Sleep Anchor Adjusters */}
      <div className="border-t border-[var(--border-hairline)] bg-white px-5 py-4 sm:px-6">
        <div className="mb-2.5 flex items-center justify-between">
          <p className="text-xs font-semibold text-[var(--ink-secondary)]">
            Customize patient routine (re-solves separation gaps live)
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {(
            [
              { key: "wake", label: "Wake up" },
              { key: "breakfast", label: "Breakfast" },
              { key: "lunch", label: "Lunch" },
              { key: "dinner", label: "Dinner" },
              { key: "bedtime", label: "Bedtime" },
            ] as const
          ).map(({ key, label }) => (
            <label
              key={key}
              className="flex flex-col rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-paper)] px-3 py-2"
            >
              <span className="text-[11px] font-semibold text-[var(--ink-secondary)]">
                {label}
              </span>
              <input
                type="time"
                value={anchors[key]}
                onChange={(e) =>
                  onAnchorsChange({
                    ...anchors,
                    [key]: e.target.value,
                  })
                }
                className="tabular-nums mt-0.5 bg-transparent text-sm font-bold text-[var(--ink-primary)] focus:outline-none"
              />
            </label>
          ))}
        </div>
      </div>

      {/* Period-by-Period Daily Caregiver Checklist */}
      <div className="grid grid-cols-1 gap-3 border-t border-[var(--border-hairline)] bg-[var(--surface-paper)]/50 p-5 sm:grid-cols-2 lg:grid-cols-5 sm:p-6">
        {periods.map(({ id, label, icon: Icon }) => {
          const items = schedule.filter((s) => s.period === id);
          return (
            <div
              key={id}
              className="flex flex-col rounded-xl border border-[var(--border-hairline)] bg-white p-3.5"
            >
              <div className="mb-2.5 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Icon className="h-4 w-4 text-[var(--clinical-teal)]" aria-hidden="true" />
                  <h3 className="text-sm font-bold text-[var(--ink-primary)]">{label}</h3>
                </div>
                <span className="tabular-nums text-xs font-semibold text-[var(--ink-muted)]">
                  {items.length}
                </span>
              </div>

              {items.length === 0 ? (
                <p className="text-xs text-[var(--ink-muted)]">No doses in this window</p>
              ) : (
                <ul className="space-y-2">
                  {items.map((dose) => {
                    const done = Boolean(checkedDoses[dose.id]);
                    return (
                      <li key={dose.id}>
                        <button
                          type="button"
                          onClick={() => toggleDone(dose.id)}
                          className={`flex w-full items-start gap-2 rounded-lg border p-2.5 text-left transition-colors ${
                            done
                              ? "border-[var(--safe-emerald)]/30 bg-[var(--safe-emerald-soft)]/70"
                              : dose.hasCriticalAlert
                              ? "border-[var(--alert-crimson)]/35 bg-[var(--alert-crimson-soft)]/50 hover:bg-[var(--alert-crimson-soft)]"
                              : "border-[var(--border-hairline)] bg-[var(--surface-paper)] hover:bg-[var(--surface-subtle)]"
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                              done
                                ? "border-[var(--safe-emerald)] bg-[var(--safe-emerald)] text-white"
                                : "border-[var(--ink-muted)] bg-white"
                            }`}
                          >
                            {done && <Check className="h-3 w-3" />}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <span
                                className={`truncate text-xs font-bold ${
                                  done
                                    ? "line-through text-[var(--ink-muted)]"
                                    : "text-[var(--ink-primary)]"
                                }`}
                              >
                                {dose.canonicalName}
                              </span>
                              <span className="tabular-nums shrink-0 text-[11px] font-semibold text-[var(--clinical-teal)]">
                                {dose.time}
                              </span>
                            </div>
                            {dose.dose && (
                              <p className="tabular-nums text-[11px] text-[var(--ink-secondary)]">
                                {dose.dose}
                              </p>
                            )}
                            {dose.wasShiftedForSafety && (
                              <span className="mt-1 inline-flex items-center gap-1 rounded bg-[var(--caution-amber-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--caution-amber)]">
                                <CheckCircle2 className="h-2.5 w-2.5" />
                                Auto-spaced
                              </span>
                            )}
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
