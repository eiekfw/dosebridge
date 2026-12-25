"use client";

import { useState } from "react";
import {
  AlertOctagon,
  ArrowRightLeft,
  CalendarPlus,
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
import { formatDisplayTime, TIME_PICKER_OPTIONS, UI_STRINGS } from "@/lib/i18n";
import { generateCarePlanIcs } from "@/lib/calendar-export";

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
  const SVG_W = 860;
  const PAD_X = 62;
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
  const SVG_H = AXIS_Y + 76;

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
    { key: "wake" as const, label: t.anchorLabels.wake, mins: parseTimeToMinutes(anchors.wake) },
    { key: "breakfast" as const, label: t.anchorLabels.breakfast, mins: parseTimeToMinutes(anchors.breakfast) },
    { key: "lunch" as const, label: t.anchorLabels.lunch, mins: parseTimeToMinutes(anchors.lunch) },
    { key: "dinner" as const, label: t.anchorLabels.dinner, mins: parseTimeToMinutes(anchors.dinner) },
    { key: "bedtime" as const, label: t.anchorLabels.bedtime, mins: parseTimeToMinutes(anchors.bedtime) },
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

  const handleExportIcs = () => {
    const ics = generateCarePlanIcs(schedule, language);
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "dosebridge-daily-schedule.ics";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <section aria-labelledby="timeline-heading" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[var(--rule-strong)] pb-3">
        <div>
          <h2
            id="timeline-heading"
            className="font-editorial text-2xl font-semibold text-[var(--ink-obsidian)]"
          >
            {t.timelineTitle}
          </h2>
          <p className="text-xs text-[var(--ink-slate)]">{t.timelineSubtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {bridges.length > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--verified-sage)]/30 bg-[var(--verified-sage-soft)] px-2.5 py-1 text-xs font-bold text-[var(--verified-sage)]">
              <ArrowRightLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {t.gapsVerified(bridges.filter((b) => b.satisfied).length, bridges.length)}
            </span>
          )}
          <button
            type="button"
            onClick={handleExportIcs}
            disabled={schedule.length === 0}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[var(--spruce-deep)]/35 bg-white px-2.5 py-1 text-xs font-bold text-[var(--spruce-deep)] transition-colors hover:bg-[var(--spruce-soft)] disabled:opacity-50"
          >
            <CalendarPlus className="h-3.5 w-3.5 text-[var(--rx-amber)]" aria-hidden="true" />
            <span>{t.exportCalendarBtn}</span>
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-[var(--rule-hairline)] bg-[var(--paper-sheet)]">
        {/* Signature Interactive Apothecary Circadian Instrument */}
        <div className="overflow-x-auto bg-[var(--paper-slip)] px-4 py-5 sm:px-6">
          <svg
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            className="h-auto w-full min-w-[640px]"
            role="img"
            aria-label={t.timelineTitle}
          >
            <defs>
              <linearGradient id="apothecaryRibbon" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#DCEAEA" />
                <stop offset="30%" stopColor="#F8ECDC" />
                <stop offset="60%" stopColor="#F5DFC2" />
                <stop offset="85%" stopColor="#D8E5E5" />
                <stop offset="100%" stopColor="#BACCCE" />
              </linearGradient>
            </defs>

            {/* Apothecary Dawn-to-Dusk Circadian Band */}
            <rect
              x={PAD_X}
              y={AXIS_Y - 5}
              width={SVG_W - PAD_X * 2}
              height={10}
              rx={5}
              fill="url(#apothecaryRibbon)"
              stroke="#C8C3B6"
              strokeWidth="1"
            />

            {/* Precision Hour Ticks */}
            {[6, 9, 12, 15, 18, 21, 23].map((hr) => {
              const x = timeToX(hr * 60, SVG_W, PAD_X);
              return (
                <g key={hr}>
                  <line
                    x1={x}
                    y1={AXIS_Y + 5}
                    x2={x}
                    y2={AXIS_Y + 13}
                    stroke="#A6A092"
                    strokeWidth="1.1"
                  />
                  <text
                    x={x}
                    y={AXIS_Y + 28}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill="#667779"
                    style={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    {String(hr).padStart(2, "0")}:00
                  </text>
                </g>
              );
            })}

            {/* Routine Anchor Dots */}
            {anchorPoints.map((a) => {
              const x = timeToX(a.mins, SVG_W, PAD_X);
              return (
                <g key={a.key}>
                  <circle cx={x} cy={AXIS_Y} r={4.5} fill="#0E3538" />
                  <text
                    x={x}
                    y={AXIS_Y + 49}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill="#101E20"
                  >
                    {a.label}
                  </text>
                  <text
                    x={x}
                    y={AXIS_Y + 63}
                    textAnchor="middle"
                    fontSize="10"
                    fill="#667779"
                    style={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    {anchors[a.key]}
                  </text>
                </g>
              );
            })}

            {/* Separation Bridge Arcs in Dedicated Top Sky Band */}
            {bridges.map((bridge, idx) => {
              const from = posMap.get(bridge.fromDoseId);
              const to = posMap.get(bridge.toDoseId);
              if (!from || !to) return null;

              const midX = (from.stemX + to.stemX) / 2;
              const badgeY = Math.max(10, highestPillTopY - 40 - idx * 32);
              const arcY = badgeY + 12;
              const strokeColor = bridge.satisfied ? "#186A4B" : "#B82334";
              const fillBg = bridge.satisfied ? "#E8F5EE" : "#FDEEEF";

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
                    x={midX - 96}
                    y={badgeY}
                    width={192}
                    height={24}
                    rx={6}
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
                      ? t.gapSafeSvg(bridge.actualGapHours, bridge.requiredGapHours)
                      : t.gapUnsafeSvg(bridge.actualGapHours, bridge.requiredGapHours)}
                  </text>
                </g>
              );
            })}

            {/* Interactive 2D Lane-Packed Dose Tokens */}
            {dosePositions.map(({ dose, label, pillW, stemX, x, y }) => {
              const isSelected = selectedDose?.id === dose.id;
              const pillStroke = dose.hasCriticalAlert
                ? "#B82334"
                : dose.wasShiftedForSafety
                ? "#C46819"
                : "#0E3538";
              const pillBg = isSelected
                ? pillStroke
                : dose.hasCriticalAlert
                ? "#FDEEEF"
                : dose.wasShiftedForSafety
                ? "#FBF0E4"
                : "#FFFFFF";
              const textColor = isSelected ? "#FFFFFF" : "#101E20";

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
                  aria-label={`${dose.canonicalName} ${dose.time}`}
                >
                  <line
                    x1={stemX}
                    y1={y + PILL_H / 2}
                    x2={stemX}
                    y2={AXIS_Y - 5}
                    stroke={pillStroke}
                    strokeWidth={isSelected ? "2" : "1.2"}
                    strokeOpacity="0.6"
                  />
                  <rect
                    x={x - pillW / 2}
                    y={y - PILL_H / 2}
                    width={pillW}
                    height={PILL_H}
                    rx={6}
                    fill={pillBg}
                    stroke={pillStroke}
                    strokeWidth={isSelected ? "2" : "1.4"}
                  />
                  <text
                    x={x}
                    y={y + 4}
                    textAnchor="middle"
                    fontSize="11.5"
                    fontWeight="700"
                    fill={textColor}
                  >
                    {label}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Selected Dose Clinical Inspector Strip */}
          {selectedDose && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 rounded-lg border border-[var(--rule-hairline)] bg-white px-4 py-3 text-sm">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="tabular-nums rounded bg-[var(--spruce-deep)] px-2.5 py-1 text-xs font-bold text-white">
                  {selectedDose.time}
                </span>
                <span className="font-bold text-[var(--ink-obsidian)]">
                  {selectedDose.canonicalName}
                </span>
                {selectedDose.dose && (
                  <span className="tabular-nums text-xs font-semibold text-[var(--ink-slate)]">
                    {selectedDose.dose}
                  </span>
                )}
                <span className="rounded bg-[var(--paper-inset)] px-2 py-0.5 text-xs font-medium text-[var(--ink-slate)]">
                  {t.foodBadges[selectedDose.foodInstruction]}
                </span>
              </div>
              {selectedDose.wasShiftedForSafety && selectedDose.shiftMeta && (
                <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--rx-amber)]">
                  <ArrowRightLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {t.shiftedExplanation(
                      selectedDose.shiftMeta.originalTime,
                      selectedDose.time,
                      selectedDose.shiftMeta.minGapHours,
                      selectedDose.shiftMeta.referenceMed
                    )}
                  </span>
                </p>
              )}
              {selectedDose.hasCriticalAlert && !selectedDose.wasShiftedForSafety && (
                <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--signal-crimson)]">
                  <AlertOctagon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.criticalReviewBanner}</span>
                </p>
              )}
            </div>
          )}
        </div>

        {/* Locale-Controlled Routine Anchor Time Selectors (zero OS locale leakage!) */}
        <div className="grid grid-cols-2 divide-y divide-[var(--rule-hairline)] border-t border-[var(--rule-hairline)] bg-white sm:grid-cols-5 sm:divide-x sm:divide-y-0">
          {(
            [
              { key: "wake", label: t.anchorLabels.wake },
              { key: "breakfast", label: t.anchorLabels.breakfast },
              { key: "lunch", label: t.anchorLabels.lunch },
              { key: "dinner", label: t.anchorLabels.dinner },
              { key: "bedtime", label: t.anchorLabels.bedtime },
            ] as const
          ).map(({ key, label }) => {
            const currentVal = anchors[key];
            const options = TIME_PICKER_OPTIONS.includes(currentVal)
              ? TIME_PICKER_OPTIONS
              : [currentVal, ...TIME_PICKER_OPTIONS].sort();
            return (
              <label key={key} className="flex flex-col px-4 py-2.5 hover:bg-[var(--paper-slip)]">
                <span className="flex items-center justify-between text-[11px] font-bold text-[var(--ink-muted)]">
                  <span>{label}</span>
                  <Clock className="h-3 w-3 text-[var(--rule-strong)]" aria-hidden="true" />
                </span>
                <select
                  value={currentVal}
                  aria-label={label}
                  onChange={(e) =>
                    onAnchorsChange({
                      ...anchors,
                      [key]: e.target.value,
                    })
                  }
                  className="tabular-nums mt-1 w-full bg-transparent text-sm font-bold text-[var(--ink-obsidian)] focus:outline-none"
                >
                  {options.map((opt) => (
                    <option key={opt} value={opt}>
                      {formatDisplayTime(opt, language)}
                    </option>
                  ))}
                </select>
              </label>
            );
          })}
        </div>

        {/* 5-Period Caregiver Daily Ledger */}
        <div className="grid grid-cols-1 divide-y divide-[var(--rule-hairline)] border-t border-[var(--rule-hairline)] bg-[var(--paper-slip)]/60 sm:grid-cols-5 sm:divide-x sm:divide-y-0">
          {periods.map(({ id, label, icon: Icon }) => {
            const items = schedule.filter((s) => s.period === id);
            return (
              <div key={id} className="p-3.5">
                <div className="mb-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Icon className="h-3.5 w-3.5 text-[var(--rx-amber)]" aria-hidden="true" />
                    <h3 className="text-xs font-bold text-[var(--ink-obsidian)]">{label}</h3>
                  </div>
                  <span className="tabular-nums text-[11px] font-bold text-[var(--ink-muted)]">
                    {items.length}
                  </span>
                </div>

                {items.length === 0 ? (
                  <p className="text-[11px] text-[var(--ink-muted)]">{t.clearWindow}</p>
                ) : (
                  <ul className="space-y-2">
                    {items.map((dose) => {
                      const done = Boolean(checkedDoses[dose.id]);
                      return (
                        <li key={dose.id}>
                          <button
                            type="button"
                            onClick={() => toggleDone(dose.id)}
                            className={`flex w-full items-start gap-2 rounded-lg border p-2 text-left transition-colors ${
                              done
                                ? "border-[var(--verified-sage)]/35 bg-[var(--verified-sage-soft)]"
                                : dose.hasCriticalAlert
                                ? "border-[var(--signal-crimson)]/40 bg-[var(--signal-crimson-soft)]/70"
                                : "border-[var(--rule-hairline)] bg-white hover:border-[var(--rule-strong)]"
                            }`}
                          >
                            <span
                              className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                                done
                                  ? "border-[var(--verified-sage)] bg-[var(--verified-sage)] text-white"
                                  : "border-[var(--rule-strong)] bg-white"
                              }`}
                            >
                              {done && <Check className="h-3 w-3" />}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1">
                                <span className="tabular-nums text-[10px] font-bold text-[var(--spruce-deep)]">
                                  {dose.time}
                                </span>
                                {dose.dose && (
                                  <span className="tabular-nums text-[10px] font-medium text-[var(--ink-muted)]">
                                    {dose.dose}
                                  </span>
                                )}
                              </div>
                              <p
                                className={`mt-0.5 text-xs font-bold leading-snug ${
                                  done
                                    ? "line-through text-[var(--ink-muted)]"
                                    : "text-[var(--ink-obsidian)]"
                                }`}
                              >
                                {dose.canonicalName}
                              </p>
                              {dose.wasShiftedForSafety && (
                                <span className="mt-1 inline-flex items-center gap-1 rounded bg-[var(--rx-amber-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--rx-amber)]">
                                  <CheckCircle2 className="h-2.5 w-2.5" />
                                  {t.autoSpacedBadge}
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
      </div>
    </section>
  );
}
