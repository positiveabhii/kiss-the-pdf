/**
 * Pure helpers for the everyday clock and timer screens (no React Native
 * imports, so Vitest can run them). Mirrors logic that lives inside the
 * website's components (Stopwatch, DateFormatter, TimeCalculator,
 * RelativeTimeCalculator, CountdownToDate).
 */

import { formatClock, parseDuration } from "@web/features/tools/everyday/time-core";
import { nextPhase, phaseMinutes, type Phase, type PomodoroSettings } from "@web/features/tools/everyday/timer-core";
import { zonedToEpoch } from "./safe-tz";

/* ---------------------------------------------------------------- stopwatch */

export type Lap = { lap: number; split: number };

/** Records a lap at `now` ms of elapsed time. */
export function addLap(laps: Lap[], now: number): Lap[] {
  return [...laps, { lap: now - (laps.length ? laps[laps.length - 1].split : 0), split: now }];
}

/** Fastest and slowest lap times (only meaningful with two or more laps; -1 otherwise). */
export function lapExtremes(laps: Lap[]): { best: number; worst: number } {
  if (laps.length < 2) return { best: -1, worst: -1 };
  const t = laps.map((l) => l.lap);
  return { best: Math.min(...t), worst: Math.max(...t) };
}

export function lapsCsv(laps: Lap[]): string {
  return ["Lap,Lap time,Split,Lap ms,Split ms", ...laps.map((l, i) => `${i + 1},${formatClock(l.lap, 3)},${formatClock(l.split, 3)},${Math.round(l.lap)},${Math.round(l.split)}`)].join("\n");
}

export function lapsText(laps: Lap[]): string {
  return laps.map((l, i) => `Lap ${i + 1}: ${formatClock(l.lap, 2)} (split ${formatClock(l.split, 2)})`).join("\n");
}

/* --------------------------------------------------------- local date-times */

const p2 = (n: number) => String(n).padStart(2, "0");

/** Device-local "YYYY-MM-DD HH:MM" for a Unix time. */
export function localInput(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
}

/** Reads "YYYY-MM-DD", "YYYY-MM-DD HH:MM[:SS]" or with a "T", in device-local time. NaN when invalid. */
export function parseLocalInput(s: string): number {
  const m = /^\s*(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?\s*$/.exec(s);
  if (!m) return NaN;
  const [y, mo, d, h, mi, sec] = [+m[1], +m[2], +m[3], +(m[4] ?? 0), +(m[5] ?? 0), +(m[6] ?? 0)];
  if (mo < 1 || mo > 12 || d < 1 || d > 31 || h > 23 || mi > 59 || sec > 59) return NaN;
  const date = new Date(y, mo - 1, d, h, mi, sec);
  // Reject roll-overs such as 2026-02-31.
  if (date.getMonth() !== mo - 1 || date.getDate() !== d) return NaN;
  return date.getTime();
}

/** The website's DateFormatter input: "now", Unix seconds/ms, ISO 8601, RFC 2822 or a zone-less local date-time (read in `zone`). */
export function parseInstant(raw: string, zone: string, now: number): number | null {
  const s = raw.trim();
  if (!s || /^now$/i.test(s)) return now;
  if (/^-?\d{1,11}(\.\d+)?$/.test(s)) return Math.round(Number(s) * 1000);
  if (/^-?\d{12,16}$/.test(s)) return Number(s);
  const local = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?)?$/.exec(s);
  if (local) {
    const [, y, mo, d, h = "0", mi = "0", sec = "0", ms = "0"] = local;
    return zonedToEpoch(+y, +mo, +d, +h, +mi, zone, +sec).epochMs + Number(ms.padEnd(3, "0"));
  }
  const t = Date.parse(s);
  return Number.isNaN(t) ? null : t;
}

/* ------------------------------------------------------------ time calculator */

export type ClockResult = { label: string; twelve: string; dayShift: number; d: number } | { error: string };

/** Time of day ± a duration (the website's TimeCalculator "clock" mode). */
export function clockPlusDuration(clock: string, dur: string, op: "add" | "sub", bare: "m" | "h"): ClockResult {
  const m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(clock.trim());
  if (!m || +m[1] > 23 || +m[2] > 59 || +(m[3] ?? 0) > 59) return { error: "Type a start time like 09:00 or 17:30:15 (24-hour)." };
  const d = parseDuration(dur, bare);
  if (d === null) return { error: "Type a duration like 7:45, 2h 30m or 90 (minutes)." };
  const start = Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3] ?? 0);
  const total = start + (op === "add" ? d : -d);
  const dayShift = Math.floor(total / 86400);
  const t = ((total % 86400) + 86400) % 86400;
  const h = Math.floor(t / 3600);
  const label = `${p2(h)}:${p2(Math.floor((t % 3600) / 60))}:${p2(Math.round(t % 60) % 60)}`;
  const twelve = `${h % 12 || 12}:${p2(Math.floor((t % 3600) / 60))} ${h < 12 ? "AM" : "PM"}`;
  return { label, twelve, dayShift, d };
}

/** Removes "(notes)" and "# comments" from each line of a duration list. */
export function stripNotes(text: string): string {
  return text
    .split(/\r?\n/)
    .map((l) => l.replace(/\(.*?\)|#.*$/g, "").trim())
    .join("\n");
}

/* ------------------------------------------------------------- relative time */

export type RelUnitAll = "year" | "month" | "week" | "day" | "hour" | "minute" | "second";

/** `amount` units before (ago) or after (ahead) `from`, calendar-aware for months and years. */
export function shiftDate(from: number, amount: number, unit: RelUnitAll, dir: "ago" | "ahead"): Date {
  const d = new Date(from);
  const s = dir === "ago" ? -amount : amount;
  if (unit === "year") d.setFullYear(d.getFullYear() + s);
  else if (unit === "month") d.setMonth(d.getMonth() + s);
  else d.setTime(d.getTime() + s * { week: 604800, day: 86400, hour: 3600, minute: 60, second: 1 }[unit] * 1000);
  return d;
}

/* ------------------------------------------------------------ countdown to date */

/** Preset targets (the website's CountdownToDate presets), relative to `nowMs`. */
export function countdownPresets(nowMs: number): { label: string; title: string; at: number }[] {
  const now = new Date(nowMs);
  const y = now.getFullYear();
  const next = (m: number, d: number) => {
    const t = new Date(y, m, d, 0, 0, 0);
    if (t <= now) t.setFullYear(y + 1);
    return t;
  };
  const friday = new Date(now);
  friday.setHours(17, 0, 0, 0);
  friday.setDate(friday.getDate() + ((5 - friday.getDay() + 7) % 7 || (now.getHours() >= 17 ? 7 : 0)));
  const ny = next(0, 1);
  return [
    { label: "New Year", title: `New Year ${ny.getFullYear()}`, at: ny.getTime() },
    { label: "Christmas", title: "Christmas", at: next(11, 25).getTime() },
    { label: "Friday 5 pm", title: "The weekend", at: friday.getTime() },
    { label: "End of month", title: "End of the month", at: new Date(y, now.getMonth() + 1, 1, 0, 0, 0).getTime() },
  ].filter((p) => p.at > nowMs);
}

/* ------------------------------------------------------------------ timers */

/** Milliseconds left until `endAt`, never negative. */
export const remaining = (endAt: number, now: number) => Math.max(0, endAt - now);

/* ----------------------------------------------------------- pomodoro alerts */

export type PhaseEnd = { at: number; next: Phase; minutes: number };

/**
 * When the coming phases end, for scheduling notifications ahead: the current
 * phase ends at `endAt`; with auto-start the cycle carries on (the same rules
 * as the screen's advance(): a finished focus session counts, and every
 * `longEvery`-th one earns a long break), up to `limit` phase ends.
 */
export function upcomingPhaseEnds(phase: Phase, done: number, settings: PomodoroSettings, endAt: number, autoStart: boolean, limit = 8): PhaseEnd[] {
  const out: PhaseEnd[] = [];
  let p = phase;
  let d = done;
  let t = endAt;
  for (let i = 0; i < (autoStart ? limit : 1); i++) {
    if (p === "focus") d += 1;
    const next = nextPhase(p, d, settings);
    const minutes = phaseMinutes(next, settings);
    out.push({ at: t, next, minutes });
    t += minutes * 60_000;
    p = next;
  }
  return out;
}
