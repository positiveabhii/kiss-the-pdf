/**
 * Hermes' Intl may lack RelativeTimeFormat on some builds. The copied jwt-core
 * uses it for "in 3 hours" / "5 minutes ago"; install a small English-only
 * stand-in when it's missing. Import for its side effect.
 */

type Unit = "year" | "month" | "week" | "day" | "hour" | "minute" | "second";

export function formatRelativeEn(value: number, unit: string, numericAuto = true): string {
  const u = unit.replace(/s$/, "") as Unit;
  if (numericAuto) {
    if (value === 0) return u === "day" ? "today" : u === "second" ? "now" : `this ${u}`;
    if (u === "day" && value === 1) return "tomorrow";
    if (u === "day" && value === -1) return "yesterday";
    if (value === 1 && u !== "second" && u !== "minute" && u !== "hour") return `next ${u}`;
    if (value === -1 && u !== "second" && u !== "minute" && u !== "hour") return `last ${u}`;
  }
  const n = Math.abs(value);
  const word = `${n.toLocaleString("en")} ${u}${n === 1 ? "" : "s"}`;
  return value < 0 || Object.is(value, -0) ? `${word} ago` : `in ${word}`;
}

class RelativeTimeFormatEn {
  private auto: boolean;
  constructor(_locale?: string, options: { numeric?: "auto" | "always" } = {}) {
    this.auto = options.numeric === "auto";
  }
  format(value: number, unit: string) {
    return formatRelativeEn(value, unit, this.auto);
  }
}

const I = Intl as unknown as { RelativeTimeFormat?: unknown };
if (typeof I.RelativeTimeFormat === "undefined") I.RelativeTimeFormat = RelativeTimeFormatEn;
