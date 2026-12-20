/**
 * Time helpers for the video tools. All times are seconds (floating point);
 * frames are counted from 0 at a constant frame rate.
 */

/** Keeps `v` within [lo, hi]. */
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Tolerance used when comparing times, well under one frame at 240 fps. */
export const EPS = 1e-6;

/** Frame index that contains time `t` (frame i covers [i/fps, (i+1)/fps)). */
export function frameAt(t: number, fps: number): number {
  return Math.floor(t * fps + EPS);
}

/** Start time of frame `i`. */
export const frameTime = (i: number, fps: number) => i / fps;

/** Snaps a time to the nearest frame boundary. */
export function snapToFrame(t: number, fps: number): number {
  return Math.round(t * fps) / fps;
}

/** Number of frames needed to show `duration` seconds (a partial last frame counts). */
export function frameCount(duration: number, fps: number): number {
  return Math.max(0, Math.ceil(duration * fps - EPS));
}

const pad = (n: number, w = 2) => String(n).padStart(w, "0");

/**
 * Formats seconds for display: "1:05.250" (m:ss.mmm) or "1:02:03.000" with
 * hours. `precision` is the number of decimals (0–3).
 */
export function formatTime(t: number, precision = 1): string {
  if (!Number.isFinite(t)) return "--:--";
  const sign = t < 0 ? "-" : "";
  const p = clamp(Math.round(precision), 0, 3);
  const scale = 10 ** p;
  const total = Math.round(Math.abs(t) * scale);
  const frac = total % scale;
  const secs = Math.floor(total / scale);
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  const tail = p ? `.${pad(frac, p)}` : "";
  return h ? `${sign}${h}:${pad(m)}:${pad(s)}${tail}` : `${sign}${m}:${pad(s)}${tail}`;
}

/** SMPTE-style timecode "HH:MM:SS:FF" (non-drop-frame). */
export function formatTimecode(t: number, fps: number): string {
  const f = Math.max(0, frameAt(t, fps));
  const rate = Math.round(fps);
  const ff = f % rate;
  const secs = Math.floor(f / rate);
  return `${pad(Math.floor(secs / 3600))}:${pad(Math.floor((secs % 3600) / 60))}:${pad(secs % 60)}:${pad(ff)}`;
}

/**
 * Parses what people type into a time box: "75", "75.5", "1:15", "1:15.5",
 * "01:02:03.250", "1m15s", "90s". Returns null for anything else.
 */
export function parseTime(input: string): number | null {
  const s = input.trim().toLowerCase().replace(",", ".");
  if (!s) return null;
  if (/^\d+(\.\d+)?$/.test(s)) return parseFloat(s);
  const units = /^(?:(\d+(?:\.\d+)?)h)?\s*(?:(\d+(?:\.\d+)?)m(?!s))?\s*(?:(\d+(?:\.\d+)?)s)?$/.exec(s);
  if (units && (units[1] || units[2] || units[3])) {
    return (parseFloat(units[1] ?? "0") * 3600) + (parseFloat(units[2] ?? "0") * 60) + parseFloat(units[3] ?? "0");
  }
  const parts = s.split(":");
  if (parts.length < 2 || parts.length > 3) return null;
  if (!parts.every((p, i) => (i === parts.length - 1 ? /^\d+(\.\d+)?$/.test(p) : /^\d+$/.test(p)))) return null;
  const nums = parts.map(parseFloat);
  const [h, m, sec] = nums.length === 3 ? nums : [0, nums[0], nums[1]];
  if (sec >= 60 || (nums.length === 3 && m >= 60)) return null;
  return h * 3600 + m * 60 + sec;
}

/** Friendly duration for copy: "45 s", "3 min 20 s", "1 h 5 min". */
export function humanDuration(t: number): string {
  if (!Number.isFinite(t) || t < 0) return "unknown length";
  if (t < 60) return `${t < 10 ? Math.round(t * 10) / 10 : Math.round(t)} s`;
  const total = Math.round(t);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h) return m ? `${h} h ${m} min` : `${h} h`;
  return s ? `${m} min ${s} s` : `${m} min`;
}
