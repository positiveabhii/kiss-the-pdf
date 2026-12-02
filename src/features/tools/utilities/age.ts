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

export function diffYMD(fromIso: string, toIso: string): YMD {
  const a = new Date(parseDay(fromIso));
  const b = new Date(parseDay(toIso));
  if (b < a) throw new Error("The end date is before the date of birth.");
  let years = b.getUTCFullYear() - a.getUTCFullYear();
  let months = b.getUTCMonth() - a.getUTCMonth();
  let days = b.getUTCDate() - a.getUTCDate();
  if (days < 0) {
    months -= 1;
    // Borrow the days of the month before the end date's month.
    const pm = b.getUTCMonth() === 0 ? 11 : b.getUTCMonth() - 1;
    const py = b.getUTCMonth() === 0 ? b.getUTCFullYear() - 1 : b.getUTCFullYear();
    days += daysInMonth(py, pm);
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return { years, months, days };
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
