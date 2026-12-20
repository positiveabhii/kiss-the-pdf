/**
 * Silence detection on ~10 ms RMS windows (window = round(0.01 · sampleRate)
 * samples; the level of a window is the max of the per-channel RMS values).
 * Positions are in samples; precision is one window.
 */
import { throwIfAborted, type Cancel, type Channels } from "./types";

export interface SilenceOptions {
  /** Windows below this RMS level are silent, dBFS. Default −45. */
  thresholdDb?: number;
  /** Shortest silence to report, seconds. Default 1. */
  minSilenceSec?: number;
  /** Audio kept next to sound on each side of a removed region, seconds. Default 0.15. */
  paddingSec?: number;
}

export interface SampleRange {
  /** First sample (inclusive). */
  start: number;
  /** End sample (exclusive). */
  end: number;
}

/** Per-window silent flags plus the window length in samples. */
function silentWindows(channels: Channels, sampleRate: number, thresholdDb: number, signal?: Cancel) {
  const len = channels[0]?.length ?? 0;
  const win = Math.max(1, Math.round(0.01 * sampleRate));
  const count = Math.ceil(len / win);
  const silent = new Uint8Array(count);
  // compare mean square against threshold² to avoid logs
  const limit = Math.pow(10, thresholdDb / 10);
  for (let w = 0; w < count; w++) {
    if ((w & 4095) === 0) throwIfAborted(signal);
    const a = w * win;
    const b = Math.min(len, a + win);
    let maxMs = 0;
    for (const x of channels) {
      let s = 0;
      for (let i = a; i < b; i++) s += x[i] * x[i];
      const ms = s / (b - a);
      if (ms > maxMs) maxMs = ms;
    }
    silent[w] = maxMs < limit ? 1 : 0;
  }
  return { silent, win, len };
}

/**
 * Silent regions to remove, sorted and non-overlapping. Runs of silence at
 * least `minSilenceSec` long are shrunk by `paddingSec` on each side that
 * touches sound (not at the file's start or end, where nothing needs
 * protecting); regions that vanish after shrinking are dropped.
 */
export function detectSilences(channels: Channels, sampleRate: number, opts: SilenceOptions = {}, signal?: Cancel): SampleRange[] {
  const { silent, win, len } = silentWindows(channels, sampleRate, opts.thresholdDb ?? -45, signal);
  const minLen = (opts.minSilenceSec ?? 1) * sampleRate;
  const pad = Math.round((opts.paddingSec ?? 0.15) * sampleRate);
  const out: SampleRange[] = [];
  let w = 0;
  while (w < silent.length) {
    if (!silent[w]) {
      w++;
      continue;
    }
    const first = w;
    while (w < silent.length && silent[w]) w++;
    const start = first * win;
    const end = Math.min(len, w * win);
    if (end - start < minLen) continue;
    const s = start === 0 ? 0 : start + pad;
    const e = end === len ? len : end - pad;
    if (e > s) out.push({ start: s, end: e });
  }
  return out;
}

/**
 * The non-silent span: from the first loud window minus `paddingSec` to the
 * last loud window plus `paddingSec` (clamped). All silent → `{ start: 0, end: 0 }`.
 */
export function trimSilenceEdges(
  channels: Channels,
  sampleRate: number,
  opts: Omit<SilenceOptions, "minSilenceSec"> = {},
  signal?: Cancel,
): SampleRange {
  const { silent, win, len } = silentWindows(channels, sampleRate, opts.thresholdDb ?? -45, signal);
  const pad = Math.round((opts.paddingSec ?? 0.15) * sampleRate);
  const first = silent.indexOf(0);
  if (first < 0) return { start: 0, end: 0 };
  const last = silent.lastIndexOf(0);
  return { start: Math.max(0, first * win - pad), end: Math.min(len, (last + 1) * win + pad) };
}
