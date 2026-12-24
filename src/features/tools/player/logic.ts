/**
 * Pure helpers for the video player: resolution labels, speed limits, tap
 * zones and double-tap accumulation, A–B loops, time formatting, the keyboard
 * map and resume storage. DOM-free so they can be unit-tested in Node.
 */
import { msg } from "@/i18n/msg";


/** "4K", "1440p (2K)", "1080p (Full HD)"… from the picture's real size (portrait videos use the short side). */
export function resolutionLabel(width: number, height: number): string {
  if (!width || !height) return "";
  const short = Math.min(width, height);
  const long = Math.max(width, height);
  if (short >= 4320 || long >= 7680) return "8K";
  if (short >= 2160 || long >= 3840) return "4K (2160p)";
  if (short >= 1440 || long >= 2560) return "2K (1440p)";
  if (short >= 1080 || long >= 1920) return "Full HD (1080p)";
  if (short >= 720 || long >= 1280) return "HD (720p)";
  if (short >= 480) return "SD (480p)";
  return `${short}p`;
}

export const MIN_SPEED = 0.1;
export const MAX_SPEED = 16;
export const SPEED_PRESETS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, 6, 8, 12, 16] as const;

/** Clamp and round a playback rate to what the player offers (0.1×–16×, 0.05 steps). */
export function clampSpeed(v: number): number {
  if (!Number.isFinite(v)) return 1;
  return Math.round(Math.min(MAX_SPEED, Math.max(MIN_SPEED, v)) * 20) / 20;
}

/** The next preset above / below `current` (for the < and > keys). */
export function stepSpeed(current: number, dir: 1 | -1): number {
  if (dir > 0) return SPEED_PRESETS.find((p) => p > current + 1e-6) ?? MAX_SPEED;
  return [...SPEED_PRESETS].reverse().find((p) => p < current - 1e-6) ?? 0.1;
}

export const speedLabel = (v: number) => `${Number(v.toFixed(2))}×`;

export type TapZone = "back" | "center" | "forward";

/** Left third, middle third or right third of the player. */
export function tapZone(x: number, width: number): TapZone {
  if (width <= 0) return "center";
  const f = x / width;
  return f < 1 / 3 ? "back" : f > 2 / 3 ? "forward" : "center";
}

export interface TapState {
  zone: TapZone | null;
  /** Time of the last tap, ms. */
  at: number;
  /** Seconds skipped in the current run of taps (signed). */
  total: number;
  /** Taps in the current run. */
  count: number;
}

export const EMPTY_TAP: TapState = { zone: null, at: 0, total: 0, count: 0 };
/** Two taps closer than this are a double tap; further taps in the run keep adding. */
export const DOUBLE_TAP_MS = 300;
/** A run of skipping taps continues while taps come within this time. */
export const TAP_RUN_MS = 700;

export type TapResult =
  | { kind: "pending"; state: TapState }
  | { kind: "seek"; delta: number; state: TapState }
  | { kind: "fullscreen"; state: TapState };

/**
 * Feed one tap. The first tap in a side zone is "pending" (it may become a
 * single tap that toggles the controls); a second tap soon after seeks, and
 * every further quick tap in the same zone seeks again, accumulating `total`.
 * A double tap in the centre asks for full screen.
 */
export function feedTap(prev: TapState, zone: TapZone, now: number, skip: number): TapResult {
  const inRun = prev.zone === zone && now - prev.at <= (prev.count >= 2 ? TAP_RUN_MS : DOUBLE_TAP_MS);
  if (!inRun) return { kind: "pending", state: { zone, at: now, total: 0, count: 1 } };
  if (zone === "center") return { kind: "fullscreen", state: EMPTY_TAP };
  const delta = zone === "back" ? -skip : skip;
  const state = { zone, at: now, total: prev.total + delta, count: prev.count + 1 };
  return { kind: "seek", delta, state };
}

export interface AbLoop {
  a: number | null;
  b: number | null;
}

/** The A key: first sets A, then B (swapping if B < A), a third press clears the loop. */
export function nextAb(loop: AbLoop, t: number): AbLoop {
  if (loop.a === null) return { a: t, b: null };
  if (loop.b === null) {
    if (Math.abs(t - loop.a) < 0.2) return loop;
    return t > loop.a ? { a: loop.a, b: t } : { a: t, b: loop.a };
  }
  return { a: null, b: null };
}

/** Where to jump when playing past B, or null to carry on. */
export function abWrap(loop: AbLoop, t: number): number | null {
  if (loop.a === null || loop.b === null) return null;
  return t >= loop.b || t < loop.a - 0.5 ? loop.a : null;
}

/** 75 → "1:15", 3725 → "1:02:05". */
export function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) sec = 0;
  const s = Math.floor(sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${r}` : `${m}:${r}`;
}

export type KeyAction =
  | { kind: "toggle-play" }
  | { kind: "seek"; by: number }
  | { kind: "seek-skip"; dir: 1 | -1 }
  | { kind: "seek-percent"; pct: number }
  | { kind: "seek-to"; where: "start" | "end" }
  | { kind: "volume"; by: number }
  | { kind: "mute" }
  | { kind: "fullscreen" }
  | { kind: "theater" }
  | { kind: "pip" }
  | { kind: "captions" }
  | { kind: "speed"; dir: 1 | -1 }
  | { kind: "frame"; dir: 1 | -1 }
  | { kind: "ab" }
  | { kind: "screenshot" }
  | { kind: "help" }
  | { kind: "next" }
  | { kind: "prev" }
  | { kind: "escape" };

export interface KeyLike {
  key: string;
  shiftKey?: boolean;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
}

/** The player's keyboard map (YouTube-familiar). Null for keys the player leaves alone. */
export function keyAction(e: KeyLike): KeyAction | null {
  if (e.ctrlKey || e.metaKey || e.altKey) return null;
  const k = e.key;
  if (k === "?" || (k === "/" && e.shiftKey)) return { kind: "help" };
  if (e.shiftKey && (k === "N" || k === "n")) return { kind: "next" };
  if (e.shiftKey && (k === "P" || k === "p")) return { kind: "prev" };
  if (k === "<") return { kind: "speed", dir: -1 };
  if (k === ">") return { kind: "speed", dir: 1 };
  switch (k.length === 1 ? k.toLowerCase() : k) {
    case " ":
    case "k":
      return { kind: "toggle-play" };
    case "j":
      return { kind: "seek-skip", dir: -1 };
    case "l":
      return { kind: "seek-skip", dir: 1 };
    case "ArrowLeft":
      return { kind: "seek", by: -5 };
    case "ArrowRight":
      return { kind: "seek", by: 5 };
    case "ArrowUp":
      return { kind: "volume", by: 0.05 };
    case "ArrowDown":
      return { kind: "volume", by: -0.05 };
    case "m":
      return { kind: "mute" };
    case "f":
      return { kind: "fullscreen" };
    case "t":
      return { kind: "theater" };
    case "i":
      return { kind: "pip" };
    case "c":
      return { kind: "captions" };
    case ",":
      return { kind: "frame", dir: -1 };
    case ".":
      return { kind: "frame", dir: 1 };
    case "a":
      return { kind: "ab" };
    case "s":
      return { kind: "screenshot" };
    case "Home":
      return { kind: "seek-to", where: "start" };
    case "End":
      return { kind: "seek-to", where: "end" };
    case "Escape":
      return { kind: "escape" };
  }
  if (/^[0-9]$/.test(k)) return { kind: "seek-percent", pct: Number(k) * 10 };
  return null;
}

/** Shortcut list for the help sheet; keep in step with keyAction. */
export const SHORTCUTS: [string, string][] = [
  ["Space / K", msg("Play or pause")],
  ["J / L", msg("Back / forward by the skip setting")],
  ["← / →", msg("Back / forward 5 seconds")],
  ["↑ / ↓", msg("Volume")],
  ["M", msg("Mute")],
  ["< / >", msg("Slower / faster")],
  [", / .", msg("Previous / next frame (paused)")],
  ["0–9", msg("Jump to 0%–90%")],
  ["Home / End", msg("Start / end")],
  ["A", msg("Set loop start, then end; again to clear")],
  ["F", msg("Full screen")],
  ["T", msg("Theater mode")],
  ["I", msg("Picture-in-picture")],
  ["C", msg("Captions on or off")],
  ["S", msg("Save a screenshot of the frame")],
  ["Shift+N / Shift+P", msg("Next / previous video")],
  ["?", msg("This list")],
];

/** Key for remembering where a file was left: name, size and duration together. */
export function resumeKey(name: string, size: number, duration: number): string {
  return `${name}|${size}|${Math.round(duration)}`;
}

export interface KeyValueStore {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
}

const RESUME_STORE = "kp:player:resume";
const RESUME_MAX = 50;

type ResumeMap = Record<string, { t: number; at: number }>;

function readMap(store: KeyValueStore): ResumeMap {
  try {
    const v = JSON.parse(store.getItem(RESUME_STORE) ?? "{}");
    return v && typeof v === "object" ? (v as ResumeMap) : {};
  } catch {
    return {};
  }
}

/** The saved position, if it's worth resuming (more than 10 s in and more than 15 s from the end). */
export function loadResume(store: KeyValueStore, key: string, duration: number): number | null {
  const e = readMap(store)[key];
  if (!e || !Number.isFinite(e.t)) return null;
  return e.t > 10 && e.t < duration - 15 ? e.t : null;
}

/** Save a position (keeps the 50 most recent files; drops finished ones). */
export function saveResume(store: KeyValueStore, key: string, t: number, duration: number, now = Date.now()): void {
  const map = readMap(store);
  if (t < 10 || t > duration - 15) delete map[key];
  else map[key] = { t: Math.round(t * 10) / 10, at: now };
  const entries = Object.entries(map).sort((a, b) => b[1].at - a[1].at).slice(0, RESUME_MAX);
  try {
    store.setItem(RESUME_STORE, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // Storage full or blocked: resuming is a convenience.
  }
}

/** Sleep timer choices, minutes; "end" stops at the end of the current video. */
export const SLEEP_CHOICES = [15, 30, 45, 60, 90] as const;
