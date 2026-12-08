/**
 * Defensive time-zone helpers for Hermes. Same maths as the website's
 * tz-core.ts (src/web/features/tools/everyday/tz-core.ts), but:
 *  - no `era` option (not every Hermes build accepts it),
 *  - formatToParts is optional: falls back to parsing format() output,
 *  - any Intl failure falls back to the phone's own clock (for its own zone)
 *    or UTC, and says so via `ok: false`, instead of throwing.
 * Display strings are built from the numbers (English names), so they don't
 * depend on the device's Intl locale data.
 */

import { offsetLabel, preferredZoneName } from "@web/features/tools/everyday/tz-core";
import type { DateParts } from "@web/features/tools/everyday/time-core";

export type Wall = { year: number; month: number; day: number; hour: number; minute: number; second: number; weekday: number; ok: boolean };

const WD: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const fmtCache = new Map<string, Intl.DateTimeFormat | null>();

function formatter(zone: string): Intl.DateTimeFormat | null {
  if (fmtCache.has(zone)) return fmtCache.get(zone) ?? null;
  let f: Intl.DateTimeFormat | null = null;
  try {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
      weekday: "short",
    });
  } catch {
    f = null;
  }
  fmtCache.set(zone, f);
  return f;
}

function utcWall(ms: number, ok: boolean): Wall {
  const d = new Date(ms);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate(), hour: d.getUTCHours(), minute: d.getUTCMinutes(), second: d.getUTCSeconds(), weekday: d.getUTCDay(), ok };
}

function deviceWall(ms: number): Wall {
  const d = new Date(ms);
  return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour: d.getHours(), minute: d.getMinutes(), second: d.getSeconds(), weekday: d.getDay(), ok: true };
}

function valid(w: Partial<Wall>): w is Wall {
  return [w.year, w.month, w.day, w.hour, w.minute, w.second].every((n) => typeof n === "number" && Number.isFinite(n)) && w.month! >= 1 && w.month! <= 12 && w.day! >= 1 && w.day! <= 31;
}

/** "Tue, 12/8/2026, 14:05:09" → parts (fallback when formatToParts is missing). */
export function parseEnUs(text: string): Partial<Wall> | null {
  const m = /(Sun|Mon|Tue|Wed|Thu|Fri|Sat)\w*,?\s*(\d{1,2})\/(\d{1,2})\/(-?\d{1,6}),?\s*(\d{1,2}):(\d{2}):(\d{2})/.exec(text);
  if (!m) return null;
  return { weekday: WD[m[1]], month: +m[2], day: +m[3], year: +m[4], hour: +m[5] % 24, minute: +m[6], second: +m[7] };
}

/** Wall-clock fields of a Unix time in `zone`. Never throws. */
export function wallTime(epochMs: number, zone: string): Wall {
  if (zone === "UTC" || zone === "Etc/UTC") return utcWall(epochMs, true);
  const f = formatter(zone);
  if (f) {
    try {
      let parts: Partial<Wall> | null = null;
      if (typeof f.formatToParts === "function") {
        const out: Record<string, string> = {};
        for (const p of f.formatToParts(new Date(epochMs))) out[p.type] = p.value;
        parts = { year: Number(out.year), month: Number(out.month), day: Number(out.day), hour: Number(out.hour) % 24, minute: Number(out.minute), second: Number(out.second), weekday: WD[out.weekday] ?? 0 };
      }
      if (!parts || !valid(parts)) parts = parseEnUs(f.format(new Date(epochMs)));
      if (parts && valid(parts)) {
        // Some engines omit the weekday; derive it from the date.
        const wd = Number.isFinite(parts.weekday) ? parts.weekday! : new Date(Date.UTC(parts.year, parts.month - 1, parts.day)).getUTCDay();
        return { ...parts, weekday: wd, ok: true };
      }
    } catch {
      /* fall through */
    }
  }
  if (zone === deviceZone()) return deviceWall(epochMs);
  return utcWall(epochMs, false);
}

/** Offset of `zone` from UTC at that instant, in minutes (IST = 330). */
export function zoneOffset(epochMs: number, zone: string): number {
  const w = wallTime(epochMs, zone);
  const t = Date.UTC(w.year, w.month - 1, w.day, w.hour, w.minute, w.second);
  // Date.UTC treats years 0–99 as 1900+; not a concern for real clocks.
  return Math.round((t - Math.floor(epochMs / 1000) * 1000) / 60000);
}

export type ZonedResolution = { epochMs: number; gap: boolean; ambiguous: boolean };

/** The Unix time at which the wall clock in `zone` shows the given date and time (same algorithm as tz-core). */
export function zonedToEpoch(y: number, mo: number, d: number, h: number, mi: number, zone: string, s = 0): ZonedResolution {
  const naive = Date.UTC(y, mo - 1, d, h, mi, s);
  const offsets = new Set([zoneOffset(naive - 86_400_000, zone), zoneOffset(naive, zone), zoneOffset(naive + 86_400_000, zone)]);
  const hits: number[] = [];
  for (const off of offsets) {
    const cand = naive - off * 60000;
    if (zoneOffset(cand, zone) === off) hits.push(cand);
  }
  if (hits.length) {
    hits.sort((a, b) => a - b);
    return { epochMs: hits[0], gap: false, ambiguous: new Set(hits).size > 1 };
  }
  const before = zoneOffset(naive - 86_400_000, zone);
  return { epochMs: naive - before * 60000, gap: true, ambiguous: false };
}

export function isValidZone(zone: string): boolean {
  if (zone === "UTC") return true;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

let localCache: string | null = null;
/** This phone's own zone ("UTC" if Intl can't tell). */
export function deviceZone(): string {
  if (localCache) return localCache;
  try {
    localCache = preferredZoneName(Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
  } catch {
    localCache = "UTC";
  }
  return localCache;
}

/** Short abbreviation such as "IST" or "PST" when Intl gives one with letters; "" otherwise. */
export function zoneAbbr(epochMs: number, zone: string): string {
  try {
    const f = new Intl.DateTimeFormat("en-US", { timeZone: zone, timeZoneName: "short" });
    const v = typeof f.formatToParts === "function" ? f.formatToParts(new Date(epochMs)).find((x) => x.type === "timeZoneName")?.value : undefined;
    if (v && /^[A-Z]{2,5}$/.test(v)) return v;
  } catch {
    /* none */
  }
  return zone === "UTC" ? "UTC" : "";
}

/** "IST · UTC+5:30" when there is a letter abbreviation, otherwise "UTC+5:30". */
export function zoneTag(epochMs: number, zone: string): string {
  const off = offsetLabel(zoneOffset(epochMs, zone));
  const abbr = zoneAbbr(epochMs, zone);
  return abbr && abbr !== "UTC" ? `${abbr} · ${off}` : off;
}

const p2 = (n: number) => String(n).padStart(2, "0");

/** "14:05", "2:05 PM", with optional seconds. */
export function clockText(w: Pick<Wall, "hour" | "minute" | "second">, h12: boolean, seconds = false): string {
  const sec = seconds ? `:${p2(w.second)}` : "";
  if (!h12) return `${p2(w.hour)}:${p2(w.minute)}${sec}`;
  return `${w.hour % 12 || 12}:${p2(w.minute)}${sec} ${w.hour < 12 ? "AM" : "PM"}`;
}

/** "Tue, 8 Dec" (optionally with the year). */
export function dateText(w: Pick<Wall, "year" | "month" | "day" | "weekday">, year = false): string {
  return `${WEEKDAYS[w.weekday]}, ${w.day} ${MONTHS[w.month - 1]}${year ? ` ${w.year}` : ""}`;
}

export const ymdOf = (w: Pick<Wall, "year" | "month" | "day">) => `${w.year}-${p2(w.month)}-${p2(w.day)}`;
export const hmOf = (w: Pick<Wall, "hour" | "minute">) => `${p2(w.hour)}:${p2(w.minute)}`;

/** DateParts for time-core's strftime / token formatters, built on the safe wall time. */
export function zonedParts(epochMs: number, zone: string, locale = "en-US"): DateParts {
  const w = wallTime(epochMs, zone);
  const off = zoneOffset(epochMs, zone);
  return {
    year: w.year,
    month: w.month,
    day: w.day,
    hour: w.hour,
    minute: w.minute,
    second: w.second,
    weekday: w.weekday,
    ms: ((epochMs % 1000) + 1000) % 1000,
    offset: off,
    zoneName: zoneAbbr(epochMs, zone) || offsetLabel(off).replace("UTC", "GMT"),
    epochMs,
    locale,
  };
}

/** Next offset change (DST start/end) within about a year, to the minute. */
export function nextTransition(fromMs: number, zone: string): { at: number; from: number; to: number } | null {
  const start = zoneOffset(fromMs, zone);
  let lo = fromMs;
  let hi = 0;
  for (let d = 1; d <= 370; d++) {
    const t = fromMs + d * 86_400_000;
    if (zoneOffset(t, zone) !== start) {
      hi = t;
      lo = t - 86_400_000;
      break;
    }
  }
  if (!hi) return null;
  while (hi - lo > 60_000) {
    const mid = Math.floor((lo + hi) / 2);
    if (zoneOffset(mid, zone) === start) lo = mid;
    else hi = mid;
  }
  return { at: hi, from: start, to: zoneOffset(hi, zone) };
}
