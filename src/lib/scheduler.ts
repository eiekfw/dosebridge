import {
  AnchorTimes,
  NormalizedMedication,
  SafetyAlert,
  ScheduledDose,
  SeparationBridge,
} from "./types";

export const DEFAULT_ANCHORS: AnchorTimes = {
  wake: "06:30",
  breakfast: "08:00",
  lunch: "12:30",
  dinner: "18:30",
  bedtime: "22:00",
};

export function parseTimeToMinutes(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(":");
  const h = Math.max(0, Math.min(23, Number.parseInt(hStr || "8", 10) || 0));
  const m = Math.max(0, Math.min(59, Number.parseInt(mStr || "0", 10) || 0));
  return h * 60 + m;
}

export function formatMinutesToTime(totalMinutes: number): string {
  const clamped = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function classifyPeriod(
  minutes: number,
  anchors: Record<keyof AnchorTimes, number>
): ScheduledDose["period"] {
  if (minutes < anchors.breakfast - 15) return "fasting";
  if (minutes < (anchors.breakfast + anchors.lunch) / 2) return "breakfast";
  if (minutes < (anchors.lunch + anchors.dinner) / 2) return "midday";
  if (minutes < (anchors.dinner + anchors.bedtime) / 2) return "dinner";
  return "bedtime";
}

interface SeparationConstraint {
  medA: string; // canonical lowercase ingredient
  medB: string;
  minHours: number;
  reason: string;
}

export interface SolverOutput {
  schedule: ScheduledDose[];
  separationBridges: SeparationBridge[];
}

/**
 * Deterministic 24-Hour Circadian Constraint Solver.
 * Places medications onto patient meal/sleep anchors respecting fasting, with-food,
 * bedtime, and pairwise drug-separation constraints (e.g. Levothyroxine <-> Calcium >= 4h).
 */
export function solveCircadianSchedule(
  medications: NormalizedMedication[],
  alerts: SafetyAlert[],
  anchors: AnchorTimes = DEFAULT_ANCHORS
): SolverOutput {
  const anchorMins: Record<keyof AnchorTimes, number> = {
    wake: parseTimeToMinutes(anchors.wake),
    breakfast: parseTimeToMinutes(anchors.breakfast),
    lunch: parseTimeToMinutes(anchors.lunch),
    dinner: parseTimeToMinutes(anchors.dinner),
    bedtime: parseTimeToMinutes(anchors.bedtime),
  };

  // Ensure fasting window is at least 45 minutes before breakfast if user sets wake == breakfast
  const fastingSlot = Math.min(anchorMins.wake, Math.max(300, anchorMins.breakfast - 45));

  const criticalMedNames = new Set<string>();
  const separationConstraints: SeparationConstraint[] = [];

  for (const alert of alerts) {
    if (alert.severity === "critical") {
      for (const m of alert.medicationsInvolved) {
        criticalMedNames.add(m.toLowerCase());
      }
    }
    if (alert.minSeparationHours && alert.medicationsInvolved.length >= 2) {
      separationConstraints.push({
        medA: alert.medicationsInvolved[0].toLowerCase(),
        medB: alert.medicationsInvolved[1].toLowerCase(),
        minHours: alert.minSeparationHours,
        reason: alert.title,
      });
    }
  }

  // Step 1: Assign initial candidate times based on frequency & food rules
  const doses: ScheduledDose[] = [];

  for (const med of medications) {
    const isCritical =
      criticalMedNames.has(med.canonicalName.toLowerCase()) ||
      criticalMedNames.has(med.name.toLowerCase());

    const makeDose = (suffix: string, mins: number): ScheduledDose => ({
      id: `${med.id}-${suffix}`,
      medicationId: med.id,
      medicationName: med.name,
      canonicalName: med.canonicalName,
      dose: med.dose,
      time: formatMinutesToTime(mins),
      minutesFromMidnight: mins,
      period: classifyPeriod(mins, anchorMins),
      foodInstruction: med.foodRequirement,
      wasShiftedForSafety: false,
      hasCriticalAlert: isCritical,
      isOTC: med.isOTC,
    });

    if (med.foodRequirement === "empty-stomach" && med.frequency === "once-daily-morning") {
      doses.push(makeDose("am", fastingSlot));
    } else if (med.frequency === "once-daily-morning") {
      doses.push(makeDose("am", anchorMins.breakfast));
    } else if (med.frequency === "once-daily-evening") {
      doses.push(makeDose("pm", anchorMins.dinner));
    } else if (med.frequency === "once-daily-bedtime" || med.foodRequirement === "bedtime") {
      doses.push(makeDose("bed", anchorMins.bedtime));
    } else if (med.frequency === "twice-daily") {
      doses.push(makeDose("am", anchorMins.breakfast));
      doses.push(makeDose("pm", anchorMins.dinner));
    } else if (med.frequency === "three-times-daily") {
      doses.push(makeDose("am", anchorMins.breakfast));
      doses.push(makeDose("mid", anchorMins.lunch));
      doses.push(makeDose("pm", anchorMins.dinner));
    } else {
      // as-needed OTCs shown at lunch window for conflict visualization unless flagged
      doses.push(makeDose("prn", anchorMins.lunch));
    }
  }

  // Step 2: Enforce pairwise separation constraints by shifting the more flexible (usually OTC/mineral) dose
  const candidateWindows = [
    { name: "midday lunch", mins: anchorMins.lunch },
    { name: "mid-afternoon", mins: Math.round((anchorMins.lunch + anchorMins.dinner) / 2) },
    { name: "dinner", mins: anchorMins.dinner },
    { name: "bedtime", mins: anchorMins.bedtime },
    { name: "breakfast", mins: anchorMins.breakfast },
  ];

  const medMatchesConstraint = (dose: ScheduledDose, target: string): boolean => {
    const medObj = medications.find((m) => m.id === dose.medicationId);
    const names = [
      dose.canonicalName.toLowerCase(),
      dose.medicationName.toLowerCase(),
      ...(medObj?.activeIngredients ?? []),
    ];
    return names.some((n) => n.includes(target) || target.includes(n));
  };

  for (const constraint of separationConstraints) {
    const requiredMins = constraint.minHours * 60;
    const groupA = doses.filter((d) => medMatchesConstraint(d, constraint.medA));
    const groupB = doses.filter((d) => medMatchesConstraint(d, constraint.medB));

    if (groupA.length === 0 || groupB.length === 0) continue;

    // Prefer keeping prescription / fasting drugs fixed, shifting OTC / mineral supplements
    const isBMoreFlexible =
      groupB.every((d) => d.isOTC || d.foodInstruction !== "empty-stomach") &&
      groupB.length <= groupA.length;

    const fixedGroup = isBMoreFlexible ? groupA : groupB;
    const movableGroup = isBMoreFlexible ? groupB : groupA;

    for (const movable of movableGroup) {
      const currentMinGap = Math.min(
        ...fixedGroup.map((f) => Math.abs(movable.minutesFromMidnight - f.minutesFromMidnight))
      );

      if (currentMinGap < requiredMins) {
        // Pick candidate window that maximizes minimum distance from ALL fixed doses
        let bestWindow = candidateWindows[0];
        let bestGap = -1;

        for (const win of candidateWindows) {
          const minGapToFixed = Math.min(
            ...fixedGroup.map((f) => Math.abs(win.mins - f.minutesFromMidnight))
          );
          if (minGapToFixed >= requiredMins && minGapToFixed > bestGap) {
            bestGap = minGapToFixed;
            bestWindow = win;
            break; // prefer earliest comfortable meal anchor (e.g. lunch) that satisfies >= requiredMins
          }
          if (minGapToFixed > bestGap) {
            bestGap = minGapToFixed;
            bestWindow = win;
          }
        }

        const originalTime = movable.time;
        movable.minutesFromMidnight = bestWindow.mins;
        movable.time = formatMinutesToTime(bestWindow.mins);
        movable.period = classifyPeriod(bestWindow.mins, anchorMins);
        movable.wasShiftedForSafety = true;
        movable.shiftReason = `Moved from ${originalTime} to ${movable.time} (${bestWindow.name}) to enforce ≥ ${constraint.minHours}h gap from ${fixedGroup[0].canonicalName}.`;
        movable.shiftMeta = {
          originalTime,
          minGapHours: constraint.minHours,
          referenceMed: fixedGroup[0].canonicalName,
        };
      }
    }
  }

  // Step 3: Build separation bridges for SVG visual rendering
  const separationBridges: SeparationBridge[] = [];
  for (const constraint of separationConstraints) {
    const groupA = doses.filter((d) => medMatchesConstraint(d, constraint.medA));
    const groupB = doses.filter((d) => medMatchesConstraint(d, constraint.medB));
    if (groupA.length === 0 || groupB.length === 0) continue;

    // Connect the closest pair across A and B so the diagram shows the binding gap
    let closestPair: { a: ScheduledDose; b: ScheduledDose; gapMins: number } | null = null;
    for (const a of groupA) {
      for (const b of groupB) {
        const gap = Math.abs(a.minutesFromMidnight - b.minutesFromMidnight);
        if (!closestPair || gap < closestPair.gapMins) {
          closestPair = { a, b, gapMins: gap };
        }
      }
    }

    if (closestPair) {
      const first =
        closestPair.a.minutesFromMidnight <= closestPair.b.minutesFromMidnight
          ? closestPair.a
          : closestPair.b;
      const second = first === closestPair.a ? closestPair.b : closestPair.a;
      const actualHours = Math.round((closestPair.gapMins / 60) * 10) / 10;

      separationBridges.push({
        id: `bridge-${first.id}-${second.id}`,
        fromDoseId: first.id,
        toDoseId: second.id,
        fromMed: first.canonicalName,
        toMed: second.canonicalName,
        fromMinutes: first.minutesFromMidnight,
        toMinutes: second.minutesFromMidnight,
        requiredGapHours: constraint.minHours,
        actualGapHours: actualHours,
        satisfied: actualHours >= constraint.minHours,
        reason: constraint.reason,
      });
    }
  }

  doses.sort((a, b) => a.minutesFromMidnight - b.minutesFromMidnight);

  return { schedule: doses, separationBridges };
}
