// Copied from kissthepdf-web/src/features/tools/utilities/age.ts by scripts/sync-from-web.mjs (source sha256 3d6275400374).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Calendar-exact age: whole years, then whole months, then days, counted the
 * way people do (borrowing the length of the month before the end date).
 * Dates are handled as UTC calendar days so time zones and DST never shift
 * a result by a day.
 */

export type YMD = { years: number; months: number; days: number };

const DAY = 86400000;

/** "2026-12-02" → UTC midnight timestamp. Throws for invalid dates. */
export function parseDay(iso: string): number {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) throw new Error("Pick a date.");
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const t = Date.UTC(y, mo - 1, d);
  const back = new Date(t);
  if (back.getUTCFullYear() !== y || back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d) throw new Error(`${iso} is not a real date.`);
  return t;
}

const daysInMonth = (y: number, m0: number) => new Date(Date.UTC(y, m0 + 1, 0)).getUTCDate();

/** Adds whole months, clamping to the month's last day (31 Jan + 1 month = 28/29 Feb). */
function addMonths(t: number, months: number): number {
  const d = new Date(t);
  const total = d.getUTCMonth() + months;
  const y = d.getUTCFullYear() + Math.floor(total / 12);
  const m0 = ((total % 12) + 12) % 12;
  return Date.UTC(y, m0, Math.min(d.getUTCDate(), daysInMonth(y, m0)));
}

/**
 * Whole months first (as many as fit without passing the end date, with
 * month-end clamping), then the remaining days. 31 Jan → 1 Mar 2000 is
 * 1 month 1 day; 29 Feb 2000 → 28 Feb 2001 is exactly 1 year.
 */
export function diffYMD(fromIso: string, toIso: string): YMD {
  const a = parseDay(fromIso);
  const b = parseDay(toIso);
  if (b < a) throw new Error("The end date is before the start date.");
  const da = new Date(a);
  const db = new Date(b);
  let months = (db.getUTCFullYear() - da.getUTCFullYear()) * 12 + (db.getUTCMonth() - da.getUTCMonth());
  while (months > 0 && addMonths(a, months) > b) months--;
  const days = Math.round((b - addMonths(a, months)) / DAY);
  return { years: Math.floor(months / 12), months: months % 12, days };
}

export const totalDays = (fromIso: string, toIso: string) => Math.round((parseDay(toIso) - parseDay(fromIso)) / DAY);

export const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

/**
 * Next birthday on or after `todayIso`. People born on 29 February celebrate
 * on 28 February in common years (the legal convention in many countries;
 * some use 1 March) — `leapRule` picks which.
 */
export function nextBirthday(dobIso: string, todayIso: string, leapRule: "feb28" | "mar1" = "feb28"): { date: string; daysAway: number; turning: number } {
  const dob = new Date(parseDay(dobIso));
  const today = parseDay(todayIso);
  const ty = new Date(today).getUTCFullYear();
  for (let y = ty; y <= ty + 1; y++) {
    let m = dob.getUTCMonth();
    let d = dob.getUTCDate();
    if (m === 1 && d === 29 && !isLeap(y)) {
      if (leapRule === "feb28") d = 28;
      else {
        m = 2;
        d = 1;
      }
    }
    const t = Date.UTC(y, m, d);
    if (t >= today) {
      const iso = new Date(t).toISOString().slice(0, 10);
      return { date: iso, daysAway: Math.round((t - today) / DAY), turning: y - dob.getUTCFullYear() };
    }
  }
  throw new Error("Could not find the next birthday.");
}

export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const weekday = (iso: string) => WEEKDAYS[new Date(parseDay(iso)).getUTCDay()];
