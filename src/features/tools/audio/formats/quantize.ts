/**
 * Float → integer PCM conversion shared by the WAV, FLAC and MP3 encoders.
 *
 * 16-bit output gets TPDF dither (two uniform variables, ±1 LSB peak), which
 * turns truncation distortion into a constant, signal-independent noise floor
 * about -96 dBFS. Deeper formats are rounded directly (the noise floor of
 * 24-bit rounding is already far below any converter's).
 */

/** Deterministic PRNG (mulberry32): output repeats for the same seed, which keeps exports reproducible. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Quantizer {
  /** Writes `src` quantised to `bits` into `dst` (same length or longer), from `dst[offset]` on. */
  (src: Float32Array, dst: Int32Array | Int16Array, offset?: number): void;
}

/**
 * Returns a stateful quantiser for signed `bits`-bit integers (8…32). The
 * dither generator carries over between calls, so chunked conversion equals
 * one-shot conversion.
 */
export function createQuantizer(bits: number, dither = bits <= 16, seed = 0x4b495353): Quantizer {
  if (!(bits >= 8 && bits <= 32)) throw new RangeError(`Unsupported bit depth ${bits}`);
  const scale = 2 ** (bits - 1);
  const max = scale - 1;
  const min = -scale;
  const rand = mulberry32(seed);
  return (src, dst, offset = 0) => {
    const n = src.length;
    if (dither) {
      for (let i = 0; i < n; i++) {
        let v = src[i];
        if (v !== v) v = 0; // NaN → silence
        let q = Math.round(v * scale + (rand() - rand()));
        if (q > max) q = max;
        else if (q < min) q = min;
        dst[offset + i] = q;
      }
    } else {
      for (let i = 0; i < n; i++) {
        let v = src[i];
        if (v !== v) v = 0;
        let q = Math.round(v * scale);
        if (q > max) q = max;
        else if (q < min) q = min;
        dst[offset + i] = q;
      }
    }
  };
}
