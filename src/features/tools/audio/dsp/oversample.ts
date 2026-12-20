/**
 * 4× oversampling interpolator for true-peak estimation (BS.1770-4 Annex 2
 * style).
 *
 * Instead of the 48-tap (12 per phase) filter printed in the Annex, this uses
 * a Kaiser-windowed sinc (β = 6, cutoff at the original Nyquist) with
 * `TP_TAPS` = 16 taps per phase. Phase 0 is the original sample itself, so
 * only phases 1–3 (fractional positions ¼, ½, ¾ between x[n] and x[n+1]) are
 * computed: 48 multiply-adds per input sample per channel. Each phase is
 * normalised to unity DC gain. Interpolating the segment n → n+1 needs
 * x[n − 7 … n + 8].
 */
import { kaiserAt, sinc } from "./fft";

/** Taps per phase (even). */
export const TP_TAPS = 16;
/** Samples needed before x[n] (inclusive of n) and after it to interpolate the segment n → n+1. */
export const TP_BEFORE = TP_TAPS / 2 - 1; // 7
export const TP_AFTER = TP_TAPS / 2; // 8

/** Coefficients for phases ¼, ½, ¾: `TP_KERNEL[p][j]` multiplies x[n − TP_BEFORE + j]. */
export const TP_KERNEL: readonly Float64Array[] = [1, 2, 3].map((p) => {
  const frac = p / 4;
  const c = new Float64Array(TP_TAPS);
  let sum = 0;
  for (let j = 0; j < TP_TAPS; j++) {
    const d = j - TP_BEFORE - frac; // tap position relative to the interpolation point
    const v = sinc(d) * kaiserAt(d / (TP_TAPS / 2), 6);
    c[j] = v;
    sum += v;
  }
  for (let j = 0; j < TP_TAPS; j++) c[j] /= sum;
  return c;
});

/**
 * Largest |interpolated value| on the segment between `buf[i]` and `buf[i+1]`
 * (fractional positions only, not the samples themselves). Needs
 * `buf[i − TP_BEFORE … i + TP_AFTER]` in range.
 */
export function segmentPeak(buf: Float32Array | Float64Array, i: number): number {
  const k0 = TP_KERNEL[0];
  const k1 = TP_KERNEL[1];
  const k2 = TP_KERNEL[2];
  let s0 = 0;
  let s1 = 0;
  let s2 = 0;
  const base = i - TP_BEFORE;
  for (let j = 0; j < TP_TAPS; j++) {
    const x = buf[base + j];
    s0 += k0[j] * x;
    s1 += k1[j] * x;
    s2 += k2[j] * x;
  }
  let m = s0 < 0 ? -s0 : s0;
  const a1 = s1 < 0 ? -s1 : s1;
  const a2 = s2 < 0 ? -s2 : s2;
  if (a1 > m) m = a1;
  if (a2 > m) m = a2;
  return m;
}
