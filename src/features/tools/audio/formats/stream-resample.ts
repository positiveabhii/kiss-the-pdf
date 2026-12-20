/**
 * Chunked sample-rate conversion on top of the DSP layer's `resample`, giving
 * the same output as resampling the whole signal at once (no clicks at chunk
 * boundaries). Pure.
 *
 * How: with g = gcd(from, to), every q = from/g input samples map to exactly
 * p = to/g output samples. Input is processed in blocks that are multiples of
 * q, each with q-aligned context on both sides wider than the interpolation
 * kernel, and only the outputs belonging to the block itself are kept. This
 * adds one block (≈ 0.5 s) of latency; `flush()` returns the rest.
 */
import { resample } from "../dsp";
import type { Channels } from "../dsp/types";
import type { StreamingEncoder } from "./types";

export interface StreamResampler {
  readonly fromRate: number;
  readonly toRate: number;
  /** Feeds a chunk; returns whatever output is ready (may be zero-length). */
  push(chunk: Channels): Channels;
  /** Returns the remaining output; total output length = round(totalInput · to / from). */
  flush(): Channels;
}

function gcd(a: number, b: number): number {
  while (b) [a, b] = [b, a % b];
  return a;
}

export function createStreamResampler(fromRate: number, toRate: number, channelCount: number): StreamResampler {
  if (!(Number.isInteger(fromRate) && Number.isInteger(toRate) && fromRate > 0 && toRate > 0)) {
    throw new RangeError("Sample rates must be positive integers");
  }
  const g = gcd(fromRate, toRate);
  const q = fromRate / g;
  const p = toRate / g;
  // Kernel half-width in input samples (see dsp/stretch.ts: 32 zero crossings at cutoff 0.945·min(1, to/from)).
  const half = Math.ceil(32 / (Math.min(1, toRate / fromRate) * 0.945)) + 2;
  const C = Math.ceil(half / q) * q;
  const B = q * Math.max(1, Math.ceil(fromRate / 2 / q));
  let data: Float32Array[] = Array.from({ length: channelCount }, () => new Float32Array(Math.max(1024, 2 * C + B)));
  let len = C; // starts with C zeros of left context
  let consumed = 0;
  let emitted = 0;
  let done = false;

  const empty = (): Channels => Array.from({ length: channelCount }, () => new Float32Array(0));

  const append = (chunk: Channels, n: number) => {
    if (len + n > data[0].length) {
      let size = data[0].length * 2;
      while (size < len + n) size *= 2;
      data = data.map((d) => {
        const next = new Float32Array(size);
        next.set(d.subarray(0, len));
        return next;
      });
    }
    for (let c = 0; c < channelCount; c++) data[c].set(chunk[c].subarray(0, n), len);
    len += n;
  };

  const segment = (segLen: number, count: number): Channels => {
    const seg = data.map((d) => d.subarray(0, segLen));
    const out = resample(seg, fromRate, toRate);
    const from = (C / q) * p;
    emitted += count;
    return out.map((o) => o.slice(from, from + count));
  };

  return {
    fromRate,
    toRate,
    push(chunk) {
      if (done) throw new Error("Resampler already flushed");
      if (chunk.length !== channelCount) throw new RangeError(`Expected ${channelCount} channel(s)`);
      if (fromRate === toRate) {
        consumed += chunk[0].length;
        return chunk.map((c) => c.slice());
      }
      const n = chunk[0].length;
      append(chunk, n);
      consumed += n;
      const outs: Channels[] = [];
      while (len >= 2 * C + B) {
        outs.push(segment(2 * C + B, (B / q) * p));
        // Drop the processed block, keep C samples of left context.
        for (let c = 0; c < channelCount; c++) data[c].copyWithin(0, B, len);
        len -= B;
      }
      if (outs.length === 1) return outs[0];
      if (!outs.length) return empty();
      return Array.from({ length: channelCount }, (_, c) => {
        const total = outs.reduce((s, o) => s + o[c].length, 0);
        const y = new Float32Array(total);
        let o = 0;
        for (const part of outs) {
          y.set(part[c], o);
          o += part[c].length;
        }
        return y;
      });
    },
    flush() {
      if (done) throw new Error("Resampler already flushed");
      done = true;
      if (fromRate === toRate) return empty();
      const totalOut = Math.round((consumed * toRate) / fromRate);
      const count = totalOut - emitted;
      if (count <= 0) return empty();
      // Right context: zeros, as the one-shot resampler assumes past the end. Pad to a multiple of q.
      const tail = len - C; // real samples after the left context
      const segLen = C + Math.ceil((tail + C) / q) * q;
      append(Array.from({ length: channelCount }, () => new Float32Array(segLen - len)), segLen - len);
      return segment(segLen, count);
    },
  };
}

/** Wraps an encoder so audio written at `fromRate` reaches it at `toRate`. */
export function resampleInto(inner: StreamingEncoder, fromRate: number, toRate: number, channelCount: number): StreamingEncoder {
  if (fromRate === toRate) return inner;
  const rs = createStreamResampler(fromRate, toRate, channelCount);
  return {
    async write(chunk: Channels) {
      const out = rs.push(chunk);
      if (out[0]?.length) await inner.write(out);
    },
    async finish() {
      const out = rs.flush();
      if (out[0]?.length) await inner.write(out);
      return inner.finish();
    },
    abort: () => inner.abort(),
  };
}
