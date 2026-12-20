/**
 * Pure logic behind the focused audio tools (no DOM, no Web Audio): bitrate
 * for a target size, cutting silences with a kept pause, merge planning and
 * mixing, a short-term loudness timeline and the gain platforms would apply.
 * Positions are in samples unless a name says seconds.
 */
import { channelWeight, kWeighting } from "../dsp/loudness";
import type { SampleRange } from "../dsp/silence";
import { dbToGain, type Channels } from "../dsp/types";
import { fadeGain } from "../engine/fades";
import { estimateSize } from "../formats/encode";
import type { ExportFormat } from "../formats/types";

/* ------------------------------------------------------------------ */
/* Compress: the bitrate that fits a target size                        */
/* ------------------------------------------------------------------ */

export const MB = 1024 * 1024;

export interface SizePlan {
  /** Highest offered bitrate whose expected size fits (the lowest one when none fits). */
  bitrateKbps: number;
  /** Expected size at that bitrate. */
  bytes: number;
  /** False when even the lowest bitrate is bigger than the target. */
  fits: boolean;
  /** Expected size at the lowest bitrate: the smallest file this format can make. */
  smallestBytes: number;
  /** The exact bitrate the target allows (before rounding down to an offered one); may be ≤ 0. */
  idealKbps: number;
}

/**
 * Size ≈ bitrate × duration + container overhead (from `estimateSize`, so
 * the same overhead the UI shows). `margin` keeps a little room because
 * encoders don't hit a byte count exactly.
 */
export function bitrateForSize(
  format: ExportFormat,
  durationSec: number,
  targetBytes: number,
  bitrates: number[],
  sampleRate: number,
  channels: number,
  margin = 0.02,
): SizePlan {
  const sorted = [...bitrates].sort((a, b) => a - b);
  const size = (kbps: number) => estimateSize(format, durationSec, sampleRate, channels, { bitrateKbps: kbps }).bytes;
  const budget = targetBytes * (1 - margin);
  // size(kbps) is affine in kbps: overhead + slope · kbps
  const overhead = size(0);
  const slope = (size(1000) - overhead) / 1000;
  const idealKbps = slope > 0 ? (budget - overhead) / slope : 0;
  let pick = sorted[0];
  for (const b of sorted) if (size(b) <= budget) pick = b;
  const smallestBytes = size(sorted[0]);
  return { bitrateKbps: pick, bytes: size(pick), fits: smallestBytes <= budget, smallestBytes, idealKbps };
}

/** Percentage saved (positive = smaller). */
export function savedPct(original: number, now: number): number {
  return original > 0 ? (1 - now / original) * 100 : 0;
}

/* ------------------------------------------------------------------ */
/* Cutting ranges / shortening silences                                 */
/* ------------------------------------------------------------------ */

/** One kept piece of the source and where it lands in the output (samples). */
export interface Segment {
  srcStart: number;
  srcEnd: number;
  dstStart: number;
}

/**
 * The pieces to keep when each range is shortened to `keepSamples` (half of
 * the kept pause from each side of the range, so the audio either side keeps
 * its natural lead-in and tail). keepSamples = 0 removes the ranges entirely.
 * Ranges shorter than the kept pause are left alone.
 */
export function keepSegments(length: number, ranges: SampleRange[], keepSamples = 0): Segment[] {
  const sorted = ranges
    .map((r) => ({ start: Math.max(0, Math.min(length, Math.round(r.start))), end: Math.max(0, Math.min(length, Math.round(r.end))) }))
    .filter((r) => r.end > r.start)
    .sort((a, b) => a.start - b.start);
  const out: Segment[] = [];
  let pos = 0;
  let dst = 0;
  const keepA = Math.floor(keepSamples / 2);
  const keepB = keepSamples - keepA;
  for (const r of sorted) {
    if (r.end - r.start <= keepSamples) continue;
    const cutFrom = Math.max(pos, r.start + keepA);
    const cutTo = r.end - keepB;
    if (cutTo <= cutFrom) continue;
    if (cutFrom > pos) {
      out.push({ srcStart: pos, srcEnd: cutFrom, dstStart: dst });
      dst += cutFrom - pos;
    }
    pos = Math.max(pos, cutTo);
  }
  if (pos < length) out.push({ srcStart: pos, srcEnd: length, dstStart: dst });
  return out;
}

export function segmentsLength(segs: Segment[]): number {
  const last = segs[segs.length - 1];
  return last ? last.dstStart + (last.srcEnd - last.srcStart) : 0;
}

/**
 * Joins the kept pieces. At each join the last `xfade` samples before it are
 * a linear crossfade into the audio that led up to the next piece, so a cut
 * never clicks; the output length is exactly the sum of the pieces.
 */
export function spliceSegments(channels: Channels, segs: Segment[], xfade: number): Channels {
  const len = segmentsLength(segs);
  return channels.map((c) => {
    const out = new Float32Array(len);
    segs.forEach((s, i) => {
      out.set(c.subarray(s.srcStart, s.srcEnd), s.dstStart);
      if (i === 0) return;
      const prev = segs[i - 1];
      const k = Math.min(xfade, prev.srcEnd - prev.srcStart, s.srcStart);
      for (let j = 0; j < k; j++) {
        const g = (j + 0.5) / k;
        out[s.dstStart - k + j] = c[prev.srcEnd - k + j] * (1 - g) + c[s.srcStart - k + j] * g;
      }
    });
    return out;
  });
}

/** Source time → output time (seconds). Times inside a removed part map to the join. */
export function srcToDst(segs: Segment[], sampleRate: number, t: number): number {
  const s = t * sampleRate;
  let last = 0;
  for (const g of segs) {
    if (s < g.srcStart) return g.dstStart / sampleRate;
    if (s < g.srcEnd) return (g.dstStart + s - g.srcStart) / sampleRate;
    last = g.dstStart + g.srcEnd - g.srcStart;
  }
  return last / sampleRate;
}

/** Output time → source time (seconds). */
export function dstToSrc(segs: Segment[], sampleRate: number, t: number): number {
  const s = t * sampleRate;
  for (const g of segs) {
    const len = g.srcEnd - g.srcStart;
    if (s < g.dstStart + len) return (g.srcStart + Math.max(0, s - g.dstStart)) / sampleRate;
  }
  const last = segs[segs.length - 1];
  return last ? last.srcEnd / sampleRate : 0;
}

/* ------------------------------------------------------------------ */
/* Merge                                                                */
/* ------------------------------------------------------------------ */

export interface MergePlan {
  /** Where each file starts in the output, samples. */
  offsets: number[];
  /** Crossfade length at each join (n − 1 entries), samples. */
  fades: number[];
  /** Silence at each join (n − 1 entries), samples. */
  gaps: number[];
  total: number;
}

/**
 * Lays files end to end. A crossfade overlaps neighbours (each join is at
 * most half of either file, so a file's fade-in and fade-out never overlap);
 * a gap inserts silence and is ignored while a crossfade is set.
 */
export function planMerge(lengths: number[], crossfade: number, gap: number): MergePlan {
  const offsets: number[] = [];
  const fades: number[] = [];
  const gaps: number[] = [];
  let pos = 0;
  lengths.forEach((len, i) => {
    offsets.push(pos);
    if (i === lengths.length - 1) return;
    const xf = crossfade > 0 ? Math.max(0, Math.min(Math.round(crossfade), Math.floor(len / 2), Math.floor(lengths[i + 1] / 2))) : 0;
    const g = crossfade > 0 ? 0 : Math.max(0, Math.round(gap));
    fades.push(xf);
    gaps.push(g);
    pos += len - xf + g;
  });
  const n = lengths.length;
  return { offsets, fades, gaps, total: n ? offsets[n - 1] + lengths[n - 1] : 0 };
}

/**
 * Mixes the files by the plan into `outChannels` channels (a mono file is
 * copied to both sides of a stereo result; extra channels are dropped), with
 * equal-power crossfades and a per-file gain.
 */
export function mixMerge(inputs: { channels: Channels; gainDb?: number }[], plan: MergePlan, outChannels: number): Channels {
  const out = Array.from({ length: outChannels }, () => new Float32Array(plan.total));
  inputs.forEach((inp, i) => {
    const len = inp.channels[0]?.length ?? 0;
    const g = dbToGain(inp.gainDb ?? 0);
    const fin = i > 0 ? plan.fades[i - 1] : 0;
    const fout = i < inputs.length - 1 ? plan.fades[i] : 0;
    const off = plan.offsets[i];
    for (let c = 0; c < outChannels; c++) {
      const src = inp.channels[Math.min(c, inp.channels.length - 1)];
      const dst = out[c];
      for (let s = 0; s < len; s++) {
        let e = g;
        if (s < fin) e *= fadeGain("equal-power", (s + 0.5) / fin);
        if (s >= len - fout) e *= fadeGain("equal-power", (len - s - 0.5) / fout);
        dst[off + s] += src[s] * e;
      }
    }
  });
  return out;
}

/** Gains (dB) that bring each file to the median loudness; silent or unmeasured files get 0. */
export function matchGains(lufs: (number | null)[]): number[] {
  const ok = lufs.filter((l): l is number => l !== null && Number.isFinite(l)).sort((a, b) => a - b);
  if (ok.length < 2) return lufs.map(() => 0);
  const m = ok.length / 2;
  const median = ok.length % 2 ? ok[Math.floor(m)] : (ok[m - 1] + ok[m]) / 2;
  return lufs.map((l) => (l !== null && Number.isFinite(l) ? median - l : 0));
}

/* ------------------------------------------------------------------ */
/* Loudness over time                                                   */
/* ------------------------------------------------------------------ */

export interface Timeline {
  push(chunk: Channels): void;
  /** Short-term (3 s) loudness at the end of each step, LUFS (−Infinity for silence). */
  values(): number[];
}

/**
 * Short-term loudness (BS.1770 K-weighting, 3 s window built from 100 ms
 * sub-blocks, zero-padded at the start like the meter) sampled every
 * `stepSec`. No true-peak work, so it is a few times faster than the full meter.
 */
export function createTimeline(sampleRate: number, channelCount: number, stepSec = 1): Timeline {
  const k = kWeighting(sampleRate);
  const sub = Math.max(1, Math.round(0.1 * sampleRate));
  const subsPerStep = Math.max(1, Math.round(stepSec * 10));
  const weights = Array.from({ length: channelCount }, (_, i) => channelWeight(i, channelCount));
  const filt = new Float64Array(4 * channelCount);
  const acc = new Float64Array(channelCount);
  const ring = new Float64Array(30);
  let nSubs = 0;
  let subPos = 0;
  let sum30 = 0;
  const out: number[] = [];
  const complete = () => {
    let e = 0;
    for (let c = 0; c < channelCount; c++) {
      e += weights[c] * acc[c];
      acc[c] = 0;
    }
    const slot = nSubs % 30;
    sum30 += e - ring[slot];
    ring[slot] = e;
    nSubs++;
    if (nSubs % 30 === 0) sum30 = ring.reduce((a, b) => a + b, 0);
    if (nSubs % subsPerStep === 0) {
      const z = Math.max(0, sum30) / (30 * sub);
      out.push(z > 0 ? -0.691 + 10 * Math.log10(z) : -Infinity);
    }
  };
  const filter = (c: number, x: Float32Array, from: number, to: number) => {
    const { shelf: s, highpass: h } = k;
    const o = 4 * c;
    let s1 = filt[o];
    let s2 = filt[o + 1];
    let h1 = filt[o + 2];
    let h2 = filt[o + 3];
    let sum = acc[c];
    for (let i = from; i < to; i++) {
      const v = x[i];
      const y = s.b0 * v + s1;
      s1 = s.b1 * v - s.a1 * y + s2;
      s2 = s.b2 * v - s.a2 * y;
      const z = y + h1;
      h1 = -2 * y - h.a1 * z + h2;
      h2 = y - h.a2 * z;
      sum += z * z;
    }
    filt[o] = s1;
    filt[o + 1] = s2;
    filt[o + 2] = h1;
    filt[o + 3] = h2;
    acc[c] = sum;
  };
  return {
    push(chunk) {
      const len = chunk[0]?.length ?? 0;
      let pos = 0;
      while (pos < len) {
        const n = Math.min(len - pos, sub - subPos);
        for (let c = 0; c < channelCount; c++) filter(c, chunk[Math.min(c, chunk.length - 1)], pos, pos + n);
        pos += n;
        subPos += n;
        if (subPos === sub) {
          subPos = 0;
          complete();
        }
      }
    },
    values: () => out.slice(),
  };
}

/* ------------------------------------------------------------------ */
/* Platform targets                                                     */
/* ------------------------------------------------------------------ */

/**
 * How a target is applied: "down" = only loud files are turned down
 * (YouTube); "peak-limited" = loud files down, quiet ones up only as far as
 * the true peak stays under −1 dBTP (Spotify's default, Apple Sound Check);
 * "deliver" = a delivery spec you normalise to yourself (podcast, broadcast).
 */
export type TargetRule = "down" | "peak-limited" | "deliver";

export interface PlatformTarget {
  name: string;
  target: number;
  rule: TargetRule;
  /** Highest true peak the spec allows, dBTP. */
  ceiling: number;
}

export const PLATFORM_TARGETS: PlatformTarget[] = [
  { name: "Spotify", target: -14, rule: "peak-limited", ceiling: -1 },
  { name: "YouTube", target: -14, rule: "down", ceiling: -1 },
  { name: "Apple Music", target: -16, rule: "peak-limited", ceiling: -1 },
  { name: "Podcast (stereo)", target: -16, rule: "deliver", ceiling: -1 },
  { name: "Podcast (mono)", target: -19, rule: "deliver", ceiling: -1 },
  { name: "Broadcast (EBU R128)", target: -23, rule: "deliver", ceiling: -1 },
];

export interface PlatformGain {
  /** dB the platform (or you, for a delivery spec) would apply. */
  gainDb: number;
  /** Peak-limited: the raise stopped short of the target because of the peaks. */
  limitedByPeak: boolean;
  /** Deliver: reaching the target pushes the true peak over the ceiling, so a limiter is needed. */
  needsLimiter: boolean;
}

export function platformGain(p: PlatformTarget, integrated: number, truePeakDb: number): PlatformGain {
  if (!Number.isFinite(integrated)) return { gainDb: 0, limitedByPeak: false, needsLimiter: false };
  const full = p.target - integrated;
  if (p.rule === "down") return { gainDb: Math.min(0, full), limitedByPeak: false, needsLimiter: false };
  if (p.rule === "peak-limited") {
    if (full <= 0) return { gainDb: full, limitedByPeak: false, needsLimiter: false };
    const room = Number.isFinite(truePeakDb) ? Math.max(0, p.ceiling - truePeakDb) : full;
    return { gainDb: Math.min(full, room), limitedByPeak: room < full - 0.05, needsLimiter: false };
  }
  return { gainDb: full, limitedByPeak: false, needsLimiter: Number.isFinite(truePeakDb) && truePeakDb + full > p.ceiling + 0.05 };
}

/* ------------------------------------------------------------------ */
/* Misc                                                                 */
/* ------------------------------------------------------------------ */

/** "name.mp3", "name (2).mp3"… so files in a ZIP never overwrite each other. */
export function uniqueNames(names: string[]): string[] {
  const seen = new Map<string, number>();
  return names.map((n) => {
    const key = n.toLowerCase();
    const k = seen.get(key) ?? 0;
    seen.set(key, k + 1);
    if (k === 0) return n;
    const dot = n.lastIndexOf(".");
    return dot > 0 ? `${n.slice(0, dot)} (${k + 1})${n.slice(dot)}` : `${n} (${k + 1})`;
  });
}

/** Semitones a tape-style speed change shifts the pitch by. */
export function tapeSemitones(rate: number): number {
  return 12 * Math.log2(rate);
}
