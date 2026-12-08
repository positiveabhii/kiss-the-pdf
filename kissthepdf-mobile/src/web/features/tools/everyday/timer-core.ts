// Copied from kissthepdf-web/src/features/tools/everyday/timer-core.ts by scripts/sync-from-web.mjs (source sha256 b509ae15af8a).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/** Pure state logic for the Pomodoro timer and countdown parsing. */

export type PomodoroSettings = { focus: number; short: number; long: number; longEvery: number };
export type Phase = "focus" | "short" | "long";

/** What comes after `phase`, given how many focus sessions have been completed (including the one just finished). */
export function nextPhase(phase: Phase, completedFocus: number, s: PomodoroSettings): Phase {
  if (phase !== "focus") return "focus";
  return completedFocus > 0 && completedFocus % Math.max(1, s.longEvery) === 0 ? "long" : "short";
}

export function phaseMinutes(phase: Phase, s: PomodoroSettings): number {
  return phase === "focus" ? s.focus : phase === "short" ? s.short : s.long;
}

/** h, m, s fields → milliseconds, clamped to 0–99:59:59. */
export function hmsToMs(h: number, m: number, s: number): number {
  const v = (Number.isFinite(h) ? h : 0) * 3600 + (Number.isFinite(m) ? m : 0) * 60 + (Number.isFinite(s) ? s : 0);
  return Math.max(0, Math.min(v, 99 * 3600 + 59 * 60 + 59)) * 1000;
}

/** Remaining time for a countdown display: "1:02:03", "02:03". Rounds up so 0.2 s left shows 00:01. */
export function countdownLabel(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const p = (n: number) => String(n).padStart(2, "0");
  return h ? `${h}:${p(m)}:${p(s)}` : `${p(m)}:${p(s)}`;
}
