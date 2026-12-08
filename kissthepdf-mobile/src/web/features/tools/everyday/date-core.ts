// Copied from kissthepdf-web/src/features/tools/everyday/date-core.ts by scripts/sync-from-web.mjs (source sha256 f144ea8e2133).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Calendar arithmetic for the date tools. Dates are plain {y, m, d} values
 * (month 1–12) counted through UTC day numbers, so results never shift by a
 * day around daylight-saving changes or because of the visitor's time zone.
 */

export type YMD = { y: number; m: number; d: number };

const DAY_MS = 86_400_000;

/** Days since 1970-01-01 for a calendar date (proleptic Gregorian). */
export function dayNumber({ y, m, d }: YMD): number {
  const t = new Date(0);
  t.setUTCFullYear(y, m - 1, d);
  t.setUTCHours(0, 0, 0, 0);
  return Math.round(t.getTime() / DAY_MS);
}

export function fromDayNumber(n: number): YMD {
  const t = new Date(n * DAY_MS);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}

/** 0 = Sunday … 6 = Saturday. */
export function weekday(date: YMD): number {
  return (((dayNumber(date) + 4) % 7) + 7) % 7;
}

export function isLeapYear(y: number): boolean {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

export function daysInMonth(y: number, m: number): number {
  return [31, isLeapYear(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
}

/** "2026-12-02" → {y, m, d}; null if not a real date. */
export function parseYMD(s: string): YMD | null {
  const m = /^\s*(-?\d{1,6})-(\d{1,2})-(\d{1,2})\s*$/.exec(s);
  if (!m) return null;
  const v = { y: +m[1], m: +m[2], d: +m[3] };
  if (v.m < 1 || v.m > 12 || v.d < 1 || v.d > daysInMonth(v.y, v.m)) return null;
  return v;
}

export function ymdToString({ y, m, d }: YMD): string {
  const p = (n: number, w = 2) => String(n).padStart(w, "0");
  return `${y < 0 ? "-" : ""}${p(Math.abs(y), 4)}-${p(m)}-${p(d)}`;
}

export function compareYMD(a: YMD, b: YMD): number {
  return dayNumber(a) - dayNumber(b);
}

export function addDays(date: YMD, n: number): YMD {
  return fromDayNumber(dayNumber(date) + n);
}

/** Adds calendar months, clamping to the month's last day (Jan 31 + 1 month = Feb 28/29). */
export function addMonths(date: YMD, n: number): YMD {
  const total = date.y * 12 + (date.m - 1) + n;
  const y = Math.floor(total / 12);
  const m = total - y * 12 + 1;
  return { y, m, d: Math.min(date.d, daysInMonth(y, m)) };
}

/** A Date at local midnight for a calendar date (for display with Intl). */
export function toLocalDate({ y, m, d }: YMD): Date {
  const t = new Date(2000, 0, 1);
  t.setFullYear(y, m - 1, d);
  return t;
}

/** A Date at UTC midnight (format it with timeZone: "UTC" to avoid any shift). */
export function toUTCDate(date: YMD): Date {
  return new Date(dayNumber(date) * DAY_MS);
}

export type DateDiff = {
  /** -1 when the end is before the start (all other fields are absolute). */
  sign: 1 | -1;
  years: number;
  months: number;
  days: number;
  totalMonths: number;
  totalDays: number;
  weeks: number;
  weekDays: number;
};

/**
 * Years, months and days between two dates, the way people count them:
 * whole months first (end-of-month clamped), then leftover days. With
 * `inclusive`, the end date itself is counted (adds one day).
 */
export function dateDiff(start: YMD, end: YMD, inclusive = false): DateDiff {
  let a = start;
  let b = end;
  let sign: 1 | -1 = 1;
  if (compareYMD(b, a) < 0) {
    [a, b] = [b, a];
    sign = -1;
  }
  if (inclusive) b = addDays(b, 1);
  const bn = dayNumber(b);
  let total = (b.y - a.y) * 12 + (b.m - a.m);
  // Months from `a` are clamped, so step back until we don't overshoot.
  while (total > 0 && dayNumber(addMonths(a, total)) > bn) total--;
  const days = bn - dayNumber(addMonths(a, total));
  const totalDays = bn - dayNumber(a);
  return {
    sign,
    years: Math.floor(total / 12),
    months: total % 12,
    days,
    totalMonths: total,
    totalDays,
    weeks: Math.floor(totalDays / 7),
    weekDays: totalDays % 7,
  };
}

/** Weekend presets as weekday sets (0 = Sunday). */
export const WEEKENDS: Record<string, { label: string; days: number[] }> = {
  "sat-sun": { label: "Sat + Sun", days: [6, 0] },
  sun: { label: "Sunday only", days: [0] },
  "fri-sat": { label: "Fri + Sat", days: [5, 6] },
  fri: { label: "Friday only", days: [5] },
  "2nd-4th-sat": { label: "Sun + 2nd/4th Sat", days: [0] },
  none: { label: "No weekend", days: [] },
};

/** True when the date is a non-working weekday. `alternateSaturdays` marks the 2nd and 4th Saturday as off (common for Indian banks). */
export function isWeekend(date: YMD, weekend: ReadonlySet<number>, alternateSaturdays = false): boolean {
  const wd = weekday(date);
  if (weekend.has(wd)) return true;
  if (alternateSaturdays && wd === 6) {
    const nth = Math.ceil(date.d / 7);
    return nth === 2 || nth === 4;
  }
  return false;
}

export type WorkingCalendar = { weekend: ReadonlySet<number>; holidays: ReadonlySet<string>; alternateSaturdays?: boolean };

export function isWorkingDay(date: YMD, cal: WorkingCalendar): boolean {
  return !isWeekend(date, cal.weekend, cal.alternateSaturdays) && !cal.holidays.has(ymdToString(date));
}

/**
 * Moves `n` working days forward (or back when negative), skipping weekends
 * and holidays. Starting day is not counted: Friday + 1 business day = Monday.
 */
export function addBusinessDays(date: YMD, n: number, cal: WorkingCalendar): YMD {
  const step = n < 0 ? -1 : 1;
  let left = Math.abs(Math.trunc(n));
  let cur = date;
  if (cal.weekend.size >= 7 && !cal.alternateSaturdays) throw new Error("Every day is a weekend, so no working day exists.");
  let guard = 0;
  while (left > 0) {
    cur = addDays(cur, step);
    if (isWorkingDay(cur, cal)) left--;
    if (++guard > 400_000) throw new Error("That is too many working days to count.");
  }
  return cur;
}

export type WorkingDaysResult = {
  totalDays: number;
  workingDays: number;
  weekendDays: number;
  /** Holidays that fell on a working weekday (holidays on weekends are not double-counted). */
  holidaysOnWorkdays: string[];
  /** Every working day in the range (capped by `listLimit`). */
  list: YMD[];
};

/** Working days from start to end, both inclusive (start > end is swapped). */
export function countWorkingDays(start: YMD, end: YMD, cal: WorkingCalendar, listLimit = 2000): WorkingDaysResult {
  let a = dayNumber(start);
  let b = dayNumber(end);
  if (b < a) [a, b] = [b, a];
  if (b - a > 365 * 200) throw new Error("Pick a range shorter than 200 years.");
  const res: WorkingDaysResult = { totalDays: b - a + 1, workingDays: 0, weekendDays: 0, holidaysOnWorkdays: [], list: [] };
  for (let n = a; n <= b; n++) {
    const d = fromDayNumber(n);
    if (isWeekend(d, cal.weekend, cal.alternateSaturdays)) res.weekendDays++;
    else if (cal.holidays.has(ymdToString(d))) res.holidaysOnWorkdays.push(ymdToString(d));
    else {
      res.workingDays++;
      if (res.list.length < listLimit) res.list.push(d);
    }
  }
  return res;
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/**
 * Parses a date at the start of `raw`: 2026-12-25, 2026/12/25, 25 Dec 2026,
 * Dec 25 2026, December 25, 2026. Numeric orders other than year-first are
 * ambiguous (03/04/2026), so they are read only when `dayFirst` says how.
 * Returns the date and the rest of the text (e.g. a holiday name).
 */
export function parseLeadingDate(raw: string, dayFirst?: boolean): { date: YMD; rest: string } | null {
  const s = raw.trim().replace(/\s+/g, " ");
  const month = (name: string) => MONTHS.indexOf(name.slice(0, 3).toLowerCase()) + 1;
  const rest = (m: RegExpExecArray) => s.slice(m[0].length).replace(/^\s*[-–:,]?\s*/, "").trim();
  let m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b/.exec(s);
  if (m) {
    const date = parseYMD(`${m[1]}-${m[2]}-${m[3]}`);
    return date && { date, rest: rest(m) };
  }
  m = /^(\d{1,2})(?:st|nd|rd|th)?[ -]([a-z]{3,})\.?,?[ -](\d{4})\b/i.exec(s);
  if (m) {
    const date = month(m[2]) ? parseYMD(`${m[3]}-${month(m[2])}-${m[1]}`) : null;
    return date && { date, rest: rest(m) };
  }
  m = /^([a-z]{3,})\.? (\d{1,2})(?:st|nd|rd|th)?,? (\d{4})\b/i.exec(s);
  if (m) {
    const date = month(m[1]) ? parseYMD(`${m[3]}-${month(m[1])}-${m[2]}`) : null;
    return date && { date, rest: rest(m) };
  }
  m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})\b/.exec(s);
  if (m && dayFirst !== undefined) {
    const [d, mo] = dayFirst ? [m[1], m[2]] : [m[2], m[1]];
    const date = parseYMD(`${m[3]}-${mo}-${d}`);
    return date && { date, rest: rest(m) };
  }
  return null;
}

/** One date per line (text after the date is kept as a label; lines starting with # are skipped). */
export function parseDateList(text: string, dayFirst?: boolean): { dates: { date: YMD; label: string }[]; invalid: string[] } {
  const dates: { date: YMD; label: string }[] = [];
  const invalid: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const r = parseLeadingDate(t, dayFirst);
    if (r) dates.push({ date: r.date, label: r.rest });
    else invalid.push(t);
  }
  return { dates, invalid };
}

/** ISO 8601 week: weeks start Monday; week 1 contains the year's first Thursday. */
export function isoWeek(date: YMD): { year: number; week: number; weekday: number } {
  const wd = (weekday(date) + 6) % 7; // Monday = 0
  const thursday = fromDayNumber(dayNumber(date) - wd + 3);
  const jan1 = dayNumber({ y: thursday.y, m: 1, d: 1 });
  return { year: thursday.y, week: Math.floor((dayNumber(thursday) - jan1) / 7) + 1, weekday: wd + 1 };
}

/** Number of ISO weeks (52 or 53) in an ISO week-numbering year. */
export function isoWeeksInYear(year: number): number {
  return isoWeek({ y: year, m: 12, d: 28 }).week;
}

/** Monday of ISO week `week` of ISO year `year`. */
export function isoWeekStart(year: number, week: number): YMD {
  const jan4 = { y: year, m: 1, d: 4 };
  const monday1 = dayNumber(jan4) - ((weekday(jan4) + 6) % 7);
  return fromDayNumber(monday1 + (week - 1) * 7);
}

/** US convention: weeks start Sunday and week 1 is the week containing January 1. */
export function usWeek(date: YMD): { year: number; week: number } {
  const jan1 = { y: date.y, m: 1, d: 1 };
  const firstSunday = dayNumber(jan1) - weekday(jan1);
  return { year: date.y, week: Math.floor((dayNumber(date) - firstSunday) / 7) + 1 };
}

/** Day of the year, 1–366. */
export function dayOfYear(date: YMD): number {
  return dayNumber(date) - dayNumber({ y: date.y, m: 1, d: 1 }) + 1;
}

/** Quarter, 1–4. */
export function quarter(date: YMD): number {
  return Math.ceil(date.m / 3);
}

/** "1st", "2nd", "3rd", "4th"… */
export function ordinal(n: number): string {
  const s = n % 100;
  if (s >= 11 && s <= 13) return `${n}th`;
  return `${n}${["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
}
