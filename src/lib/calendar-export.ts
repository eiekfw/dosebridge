import { ScheduledDose, SupportedLanguage } from "./types";
import { UI_STRINGS } from "./i18n";

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/**
 * Generates an RFC 5545 recurring daily calendar (.ics) file with built-in
 * 5-minute VALARM alerts so caregivers can import the solved 24h dosing plan
 * directly into Apple Calendar, Google Calendar, or Outlook in one click.
 */
export function generateCarePlanIcs(
  schedule: ScheduledDose[],
  language: SupportedLanguage = "en",
  baseDate: Date = new Date()
): string {
  const t = UI_STRINGS[language];
  const y = baseDate.getFullYear();
  const m = pad2(baseDate.getMonth() + 1);
  const d = pad2(baseDate.getDate());
  const dateStamp = `${y}${m}${d}`;
  const dtStamp = `${y}${m}${d}T000000Z`;

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//DoseBridge//24h Medication Safety Schedule//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeIcsText(t.print.sheetTitle)}`,
  ];

  for (const dose of schedule) {
    const [hStr, minStr] = dose.time.split(":");
    const startH = Number.parseInt(hStr || "8", 10) || 0;
    const startM = Number.parseInt(minStr || "0", 10) || 0;

    // 15-minute calendar block
    const endTotal = Math.min(23 * 60 + 59, startH * 60 + startM + 15);
    const endH = Math.floor(endTotal / 60);
    const endM = endTotal % 60;

    const dtStart = `${dateStamp}T${pad2(startH)}${pad2(startM)}00`;
    const dtEnd = `${dateStamp}T${pad2(endH)}${pad2(endM)}00`;

    const summary = dose.dose
      ? `${dose.canonicalName} (${dose.dose})`
      : dose.canonicalName;

    const foodLine = t.foodBadges[dose.foodInstruction];
    const shiftLine =
      dose.wasShiftedForSafety && dose.shiftMeta
        ? t.shiftedExplanation(
            dose.shiftMeta.originalTime,
            dose.time,
            dose.shiftMeta.minGapHours,
            dose.shiftMeta.referenceMed
          )
        : "";
    const critLine = dose.hasCriticalAlert ? t.criticalReviewBanner : "";

    const description = [foodLine, shiftLine, critLine, t.disclaimerBanner]
      .filter(Boolean)
      .join("\n");

    lines.push(
      "BEGIN:VEVENT",
      `UID:dosebridge-${dose.id}-${dateStamp}@dosebridge.vercel.app`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART:${dtStart}`,
      `DTEND:${dtEnd}`,
      "RRULE:FREQ=DAILY",
      `SUMMARY:${escapeIcsText(summary)}`,
      `DESCRIPTION:${escapeIcsText(description)}`,
      "BEGIN:VALARM",
      "TRIGGER:-PT5M",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escapeIcsText(summary)}`,
      "END:VALARM",
      "END:VEVENT"
    );
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}
