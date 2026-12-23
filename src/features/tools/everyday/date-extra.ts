import { addUtcDays, diffUtcDays } from "@/features/tools/business/finance/extra-formulas";
import { msg } from "@/i18n/msg";

export function isLeapYear(year: number): boolean {
  if (!Number.isInteger(year)) return false;
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function nearestLeapYears(year: number): { prev: number; next: number } {
  let prev = year - 1;
  while (!isLeapYear(prev)) prev--;
  let next = year + 1;
  while (!isLeapYear(next)) next++;
  return { prev, next };
}

export function leapYearsInRange(start: number, end: number): number[] {
  const lo = Math.min(start, end);
  const hi = Math.max(start, end);
  if (hi - lo > 5000) throw new Error(msg("Choose a range of at most 5,000 years."));
  const out: number[] = [];
  for (let y = lo; y <= hi; y++) {
    if (isLeapYear(y)) out.push(y);
  }
  return out;
}

const EXCEL_EPOCH_UTC = Date.UTC(1899, 11, 31); // Serial 1 = 1900-01-01
const EXCEL_1904_EPOCH_UTC = Date.UTC(1904, 0, 1); // Serial 0 = 1904-01-01

/**
 * Converts Excel serial date to ISO date/time string.
 * Supports Windows 1900 system (accounting for Excel/Lotus 1900-02-29 bug at serial 60)
 * and Mac 1904 system.
 */
export function excelSerialToDate(serial: number, system: "1900" | "1904" = "1900"): {
  isoDate: string;
  isoDateTime: string;
  weekday: string;
  is1900BugDate: boolean;
} {
  if (!Number.isFinite(serial) || serial < 0 || serial > 2958466) {
    throw new Error(msg("Excel serial must be between 0 and 2,958,465 (9999-12-31)."));
  }
  const dayInt = Math.floor(serial);
  const frac = serial - dayInt;
  const totalMsDay = Math.round(frac * 86400000);
  const hours = Math.floor(totalMsDay / 3600000);
  const mins = Math.floor((totalMsDay % 3600000) / 60000);
  const secs = Math.floor((totalMsDay % 60000) / 1000);

  if (system === "1900" && dayInt === 60) {
    const timeStr = `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    return {
      isoDate: "1900-02-29",
      isoDateTime: `1900-02-29 ${timeStr}`,
      weekday: "Wednesday (Excel 1900 bug date)",
      is1900BugDate: true,
    };
  }

  let utcMs: number;
  if (system === "1904") {
    utcMs = EXCEL_1904_EPOCH_UTC + dayInt * 86400000 + totalMsDay;
  } else {
    const adjustedDay = dayInt > 60 ? dayInt - 1 : dayInt;
    utcMs = EXCEL_EPOCH_UTC + adjustedDay * 86400000 + totalMsDay;
  }

  const dt = new Date(utcMs);
  const isoDate = dt.toISOString().slice(0, 10);
  const timeStr = dt.toISOString().slice(11, 19);
  const weekday = new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: "UTC" }).format(dt);
  return { isoDate, isoDateTime: `${isoDate} ${timeStr}`, weekday, is1900BugDate: false };
}

export function dateToExcelSerial(isoDateTime: string, system: "1900" | "1904" = "1900"): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?$/.exec(isoDateTime.trim());
  if (!m) throw new Error(msg("Enter date as YYYY-MM-DD (optionally YYYY-MM-DD HH:MM:SS)."));
  const y = +m[1];
  const mo = +m[2];
  const d = +m[3];
  const h = +(m[4] ?? 0);
  const mi = +(m[5] ?? 0);
  const s = +(m[6] ?? 0);
  const frac = (h * 3600 + mi * 60 + s) / 86400;

  if (system === "1900" && y === 1900 && mo === 2 && d === 29) {
    return 60 + frac;
  }

  const target = Date.UTC(y, mo - 1, d);
  if (system === "1904") {
    return (target - EXCEL_1904_EPOCH_UTC) / 86400000 + frac;
  }
  const daysSince1900Jan1 = (target - EXCEL_EPOCH_UTC) / 86400000;
  return (daysSince1900Jan1 >= 60 ? daysSince1900Jan1 + 1 : daysSince1900Jan1) + frac;
}

/** Astronomical Julian Day (JD starts at 12:00 UTC) and Chronological JDN. */
export function dateToJulian(isoDateTime: string): {
  jd: number;
  jdn: number;
  mjd: number;
  ordinal: string;
} {
  const m = /^(-?\d{1,4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?$/.exec(isoDateTime.trim());
  if (!m) throw new Error(msg("Enter date as YYYY-MM-DD or YYYY-MM-DD HH:MM:SS (UTC)."));
  let y = +m[1];
  let mo = +m[2];
  const d = +m[3];
  const h = +(m[4] ?? 12);
  const mi = +(m[5] ?? 0);
  const s = +(m[6] ?? 0);

  const origY = y;
  const dtUtc = Date.UTC(origY, mo - 1, d);
  const jan1 = Date.UTC(origY, 0, 1);
  const doy = Math.floor((dtUtc - jan1) / 86400000) + 1;

  if (mo <= 2) {
    y -= 1;
    mo += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  const jdn = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (mo + 1)) + d + b - 1524;
  const jd = jdn + (h - 12) / 24 + mi / 1440 + s / 86400;
  const mjd = jd - 2400000.5;
  return {
    jd,
    jdn,
    mjd,
    ordinal: `${String(origY).padStart(4, "0")}-${String(doy).padStart(3, "0")}`,
  };
}

export function julianToDate(jd: number): {
  isoDate: string;
  isoDateTime: string;
  mjd: number;
  weekday: string;
} {
  if (!Number.isFinite(jd)) throw new Error(msg("Enter a valid Julian Date number."));
  const temp = jd + 0.5;
  const z = Math.floor(temp);
  const f = temp - z;
  let a = z;
  if (z >= 2299161) {
    const alpha = Math.floor((z - 1867216.25) / 36524.25);
    a = z + 1 + alpha - Math.floor(alpha / 4);
  }
  const b = a + 1524;
  const c = Math.floor((b - 122.1) / 365.25);
  const d = Math.floor(365.25 * c);
  const e = Math.floor((b - d) / 30.6001);

  const day = b - d - Math.floor(30.6001 * e);
  const month = e < 14 ? e - 1 : e - 13;
  const year = month > 2 ? c - 4716 : c - 4715;

  const totalSec = Math.round(f * 86400);
  const hr = Math.floor(totalSec / 3600) % 24;
  const min = Math.floor((totalSec % 3600) / 60);
  const sec = totalSec % 60;

  const isoDate = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const isoDateTime = `${isoDate} ${String(hr).padStart(2, "0")}:${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")} UTC`;
  const dt = new Date(Date.UTC(year, month - 1, day));
  const weekday = new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: "UTC" }).format(dt);
  return { isoDate, isoDateTime, mjd: jd - 2400000.5, weekday };
}

export function generateRandomDates(
  startYmd: string,
  endYmd: string,
  count: number,
  options?: { weekdaysOnly?: boolean; unique?: boolean; sort?: "none" | "asc" | "desc"; rng?: () => number }
): string[] {
  const span = diffUtcDays(startYmd, endYmd);
  if (span < 0) throw new Error(msg("End date must be on or after the start date."));
  const rand = options?.rng ?? Math.random;
  const pool: string[] = [];

  if (options?.unique || options?.weekdaysOnly) {
    if (span <= 25000) {
      for (let i = 0; i <= span; i++) {
        const ymd = addUtcDays(startYmd, i);
        if (options?.weekdaysOnly) {
          const [y, m, d] = ymd.split("-").map(Number);
          const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
          if (dow === 0 || dow === 6) continue;
        }
        pool.push(ymd);
      }
      if (pool.length === 0) throw new Error(msg("No matching weekdays found in that range."));
      if (options?.unique && count > pool.length) {
        throw new Error(`Only ${pool.length} matching dates exist in this range.`);
      }
      if (options?.unique) {
        // Partial Fisher-Yates shuffle
        const copy = [...pool];
        const result: string[] = [];
        for (let i = 0; i < count; i++) {
          const j = i + Math.floor(rand() * (copy.length - i));
          [copy[i], copy[j]] = [copy[j], copy[i]];
          result.push(copy[i]);
        }
        if (options?.sort === "asc") result.sort();
        if (options?.sort === "desc") result.sort().reverse();
        return result;
      }
      const out = Array.from({ length: count }, () => pool[Math.floor(rand() * pool.length)]);
      if (options?.sort === "asc") out.sort();
      if (options?.sort === "desc") out.sort().reverse();
      return out;
    }
  }

  const out: string[] = [];
  const seen = new Set<string>();
  let attempts = 0;
  while (out.length < count && attempts < count * 50) {
    attempts++;
    const offset = Math.floor(rand() * (span + 1));
    const ymd = addUtcDays(startYmd, offset);
    if (options?.weekdaysOnly) {
      const [y, m, d] = ymd.split("-").map(Number);
      const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
      if (dow === 0 || dow === 6) continue;
    }
    if (options?.unique && seen.has(ymd)) continue;
    seen.add(ymd);
    out.push(ymd);
  }
  if (out.length < count) throw new Error(msg("Could not find enough distinct matching dates in that range."));
  if (options?.sort === "asc") out.sort();
  if (options?.sort === "desc") out.sort().reverse();
  return out;
}
