import { makeTranslate, type Translate } from "@/i18n/format";
/** Pure helpers for the browser info report. */

export type InfoRow = { label: string; value: string; /** Set for feature-support rows. */ ok?: boolean; pending?: boolean };
export type InfoSection = { title: string; rows: InfoRow[] };

/** Fills {placeholders} only; callers pass their `t` to get the page's language. */
const english: Translate = makeTranslate(undefined);

/** "UTC+05:30" from a getTimezoneOffset() value (minutes, positive west of UTC). */
export function utcOffsetLabel(offsetMinutes: number): string {
  const total = -offsetMinutes;
  const sign = total >= 0 ? "+" : "-";
  const abs = Math.abs(total);
  return `UTC${sign}${String(Math.floor(abs / 60)).padStart(2, "0")}:${String(abs % 60).padStart(2, "0")}`;
}

/** Greatest common divisor aspect ratio: 1920×1080 → "16:9". */
export function aspectRatio(w: number, h: number): string {
  if (!w || !h) return "—";
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
  const g = gcd(Math.round(w), Math.round(h));
  const rw = Math.round(w) / g;
  const rh = Math.round(h) / g;
  // Near-standard ratios read better than 683:384.
  if (rw > 50 || rh > 50) return `${(w / h).toFixed(2)}:1`;
  return `${rw}:${rh}`;
}

/** Plain-text report with aligned columns. */
export function reportText(sections: InfoSection[], heading = "Browser information"): string {
  const width = Math.max(0, ...sections.flatMap((s) => s.rows.map((r) => r.label.length))) + 2;
  const out = [heading, "=".repeat(heading.length)];
  for (const s of sections) {
    out.push("", s.title, "-".repeat(s.title.length));
    for (const r of s.rows) out.push(`${(r.label + ":").padEnd(width)}${r.value}`);
  }
  return out.join("\n") + "\n";
}

export const yesNo = (v: boolean | undefined | null, t: Translate = english): string => (v === undefined || v === null ? t("Unknown") : v ? t("Yes") : t("No"));
