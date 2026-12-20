/**
 * Look-ahead brick-wall limiter (linked channels).
 *
 * Gain pipeline per frame (frame = one sample index across channels):
 *   1. detect: peak = max over channels of |x| — with `truePeak`, also the
 *      4× interpolated values on both neighbouring segments (see
 *      `oversample.ts`), which adds TP_AFTER (8) samples of detection delay;
 *   2. required gain g = min(1, ceiling / peak);
 *   3. sliding minimum of g over L + 1 frames (L = look-ahead samples);
 *   4. release: instant down, one-pole up with `releaseMs`;
 *   5. moving average over L + 1 frames (smooth, zipper-free attack ramp).
 * Steps 3–5 guarantee the gain applied to a frame is ≤ its required gain, so
 * the output never exceeds the ceiling; a final clamp at ±ceiling covers
 * floating-point rounding. Audio is delayed by the same amount as the gain
 * path (`latency` samples) and the streaming API strips that delay, so the
 * output aligns sample-for-sample with the input.
 *
 * Speed (Node 22, Apple silicon, 48 kHz stereo): ~9 M frames/s with truePeak
 * (60 s in 0.32 s), ~28 M frames/s without.
 */
import { segmentPeak, TP_AFTER, TP_TAPS } from "./oversample";
import { dbToGain, throwIfAborted, type Cancel, type Channels } from "./types";

export interface LimiterOptions {
  /** Output ceiling, dBFS (or dBTP with `truePeak`). Default −1. */
  ceilingDb?: number;
  /** ms. Default 50. */
  releaseMs?: number;
  /** ms. Default 5. */
  lookaheadMs?: number;
  /** Detect inter-sample peaks with 4× oversampling. Default true. */
  truePeak?: boolean;
}

export interface StreamingLimiter {
  /** Delay (samples) between input and the output produced by `process`. */
  readonly latency: number;
  /**
   * Feeds a chunk and returns the output that is ready: the first call
   * returns `latency` fewer samples than given; `flush` returns the rest.
   * The concatenated outputs have exactly the input's length and alignment.
   */
  process(chunk: Channels): Channels;
  /** Drains the remaining delayed samples. */
  flush(): Channels;
}

class LimiterCore {
  readonly latency: number;
  private readonly nc: number;
  private readonly ceiling: number;
  private readonly aR: number;
  private readonly L: number;
  private readonly tp: boolean;
  private readonly detDelay: number;
  // delay line (per channel ring of `latency` samples)
  private readonly delay: Float32Array[];
  private dPos = 0;
  // true-peak history: doubled ring of TP_TAPS per channel
  private readonly hist: Float32Array[];
  private hPos = 0;
  private segPrev = 0;
  // sliding-min deque over L + 1 frames
  private readonly dqVal: Float64Array;
  private readonly dqIdx: Float64Array;
  private dqHead = 0;
  private dqLen = 0;
  // release follower and moving average
  private rel = 1;
  private readonly box: Float64Array;
  private boxPos = 0;
  private boxSum: number;
  private frames = 0; // frames consumed
  private emitted = 0; // output frames written (excluding pre-roll)
  private inputFrames = 0; // real (non-flush) frames consumed

  constructor(sampleRate: number, channelCount: number, opts: LimiterOptions) {
    this.nc = channelCount;
    this.ceiling = dbToGain(opts.ceilingDb ?? -1);
    this.aR = Math.exp(-1 / (((opts.releaseMs ?? 50) / 1000) * sampleRate));
    this.L = Math.max(1, Math.round(((opts.lookaheadMs ?? 5) / 1000) * sampleRate));
    this.tp = opts.truePeak !== false;
    this.detDelay = this.tp ? TP_AFTER : 0;
    this.latency = this.L + this.detDelay;
    this.delay = Array.from({ length: channelCount }, () => new Float32Array(this.latency));
    this.hist = Array.from({ length: channelCount }, () => new Float32Array(2 * TP_TAPS));
    this.dqVal = new Float64Array(this.L + 2);
    this.dqIdx = new Float64Array(this.L + 2);
    this.box = new Float64Array(this.L + 1).fill(1);
    this.boxSum = this.L + 1;
  }

  /**
   * Consumes `count` frames from `input` at `inStart` (or zeros when `input`
   * is null) and writes ready output frames into `out` from `outPos`.
   * Returns the new `outPos`.
   */
  run(input: Channels | null, inStart: number, count: number, out: Channels, outPos: number): number {
    const { nc, ceiling, aR, L, tp, delay, hist, dqVal, dqIdx, box, latency } = this;
    const cap = L + 2;
    const boxLen = L + 1;
    const invBox = 1 / boxLen;
    const total = input ? Infinity : this.inputFrames; // when flushing, stop after the real input
    let { dPos, hPos, segPrev, dqHead, dqLen, rel, boxPos, boxSum, frames, emitted } = this;

    for (let f = 0; f < count; f++) {
      const n = frames++;
      // 1. detection for frame j = n − detDelay
      let pk = 0;
      if (tp) {
        hPos = hPos + 1 === TP_TAPS ? 0 : hPos + 1;
        let seg = 0;
        let cur = 0;
        for (let c = 0; c < nc; c++) {
          const v = input ? input[c][inStart + f] : 0;
          const h = hist[c];
          h[hPos] = v;
          h[hPos + TP_TAPS] = v;
          const s = segmentPeak(h, hPos + TP_AFTER);
          if (s > seg) seg = s;
          const xj = h[hPos + TP_AFTER]; // x[j]
          const a = xj < 0 ? -xj : xj;
          if (a > cur) cur = a;
        }
        pk = cur > seg ? cur : seg;
        if (segPrev > pk) pk = segPrev;
        segPrev = seg;
      } else {
        for (let c = 0; c < nc; c++) {
          const v = input ? input[c][inStart + f] : 0;
          const a = v < 0 ? -v : v;
          if (a > pk) pk = a;
        }
      }
      const j = n - this.detDelay;
      // 2. required gain
      const g = pk > ceiling ? ceiling / pk : 1;
      // 3. sliding minimum over frames j − L … j
      while (dqLen > 0 && dqVal[(dqHead + dqLen - 1) % cap] >= g) dqLen--;
      const tail = (dqHead + dqLen) % cap;
      dqVal[tail] = g;
      dqIdx[tail] = j;
      dqLen++;
      while (dqIdx[dqHead] < j - L) {
        dqHead = dqHead + 1 === cap ? 0 : dqHead + 1;
        dqLen--;
      }
      const hmin = dqVal[dqHead];
      // 4. release
      rel = hmin < rel ? hmin : rel + (1 - aR) * (hmin - rel);
      // 5. moving average
      boxSum += rel - box[boxPos];
      box[boxPos] = rel;
      boxPos = boxPos + 1 === boxLen ? 0 : boxPos + 1;
      let gain = boxSum * invBox;
      if (gain > 1) gain = 1;

      // audio delay line: read x[n − latency], write x[n]
      const outIdx = n - latency;
      const write = outIdx >= 0 && emitted < total;
      for (let c = 0; c < nc; c++) {
        const d = delay[c];
        const old = d[dPos];
        d[dPos] = input ? input[c][inStart + f] : 0;
        if (write) {
          let y = old * gain;
          if (y > ceiling) y = ceiling;
          else if (y < -ceiling) y = -ceiling;
          out[c][outPos] = y;
        }
      }
      dPos = dPos + 1 === latency ? 0 : dPos + 1;
      if (write) {
        outPos++;
        emitted++;
      }
      if ((n & 0xffff) === 0xffff) boxSum = box.reduce((s, v) => s + v, 0); // cancel drift
    }
    if (input) this.inputFrames += count;
    Object.assign(this, { dPos, hPos, segPrev, dqHead, dqLen, rel, boxPos, boxSum, frames, emitted });
    return outPos;
  }

  /** Output frames still owed by `flush`. */
  pending(): number {
    return this.inputFrames - this.emitted;
  }
}

/** Creates a streaming limiter; see `StreamingLimiter`. */
export function createLimiter(sampleRate: number, channelCount: number, opts: LimiterOptions = {}): StreamingLimiter {
  const core = new LimiterCore(sampleRate, channelCount, opts);
  const alloc = (n: number) => Array.from({ length: channelCount }, () => new Float32Array(n));
  return {
    latency: core.latency,
    process(chunk) {
      const len = chunk[0]?.length ?? 0;
      const before = core.pending();
      const ready = Math.max(0, Math.min(len, before + len - core.latency));
      const out = alloc(ready);
      core.run(chunk, 0, len, out, 0);
      return out;
    },
    flush() {
      const out = alloc(core.pending());
      core.run(null, 0, core.latency, out, 0);
      return out;
    },
  };
}

const BLOCK = 1 << 16;

/** Limits `channels` in place (no time shift). */
export function limit(channels: Channels, sampleRate: number, opts: LimiterOptions = {}, signal?: Cancel): void {
  if (channels.length === 0) return;
  const core = new LimiterCore(sampleRate, channels.length, opts);
  const len = channels[0].length;
  let outPos = 0;
  for (let s = 0; s < len; s += BLOCK) {
    throwIfAborted(signal);
    // in place is safe: output index n − latency is always behind the read position n
    outPos = core.run(channels, s, Math.min(BLOCK, len - s), channels, outPos);
  }
  core.run(null, 0, core.latency, channels, outPos);
}
