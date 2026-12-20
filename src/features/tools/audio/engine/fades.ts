import type { FadeCurve } from "./types";

/**
 * Fade shapes as gain functions of x in 0..1 (0 = silent end, 1 = full level).
 * A fade-out uses the same shape mirrored: gain(1 - x).
 *
 * - linear: straight line; a linear crossfade dips about 3 dB in the middle for uncorrelated material.
 * - equal-power: sin(x·π/2); fade-in² + fade-out² = 1, so the crossfade keeps constant power.
 * - exponential: a -60 dB → 0 dB ramp in dB (sounds even to the ear), forced to exactly 0 at x = 0.
 * - s-curve: smooth start and end (raised cosine).
 */
export function fadeGain(curve: FadeCurve, x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  switch (curve) {
    case "linear":
      return x;
    case "equal-power":
      return Math.sin((x * Math.PI) / 2);
    case "exponential":
      // -60 dB at x = 0 rising evenly in dB; the first 5 % also ramps linearly to reach true silence.
      return Math.pow(10, (-60 * (1 - x)) / 20) * Math.min(1, x * 20);
    case "s-curve":
      return 0.5 - 0.5 * Math.cos(x * Math.PI);
  }
}

export const FADE_CURVES: { value: FadeCurve; label: string }[] = [
  { value: "equal-power", label: "Equal power" },
  { value: "linear", label: "Linear" },
  { value: "exponential", label: "Exponential" },
  { value: "s-curve", label: "S-curve" },
];

/**
 * The gain of a clip at local time t (seconds from the clip's start), from its fades.
 * Overlapping fades on a very short clip multiply, which is what you hear.
 */
export function clipEnvelopeAt(t: number, duration: number, fadeIn: { duration: number; curve: FadeCurve }, fadeOut: { duration: number; curve: FadeCurve }): number {
  let g = 1;
  if (fadeIn.duration > 0 && t < fadeIn.duration) g *= fadeGain(fadeIn.curve, t / fadeIn.duration);
  const fromEnd = duration - t;
  if (fadeOut.duration > 0 && fromEnd < fadeOut.duration) g *= fadeGain(fadeOut.curve, fromEnd / fadeOut.duration);
  return g;
}

/**
 * Samples of a fade for `AudioParam.setValueCurveAtTime` (which interpolates
 * linearly between points), from local time t0 to t1 of the clip, multiplied by `scale`.
 * About one point per 2 ms keeps the curve accurate to well under 0.1 dB.
 */
export function envelopeCurve(
  t0: number,
  t1: number,
  duration: number,
  fadeIn: { duration: number; curve: FadeCurve },
  fadeOut: { duration: number; curve: FadeCurve },
  scale: number,
): Float32Array {
  const n = Math.max(2, Math.min(8192, Math.ceil((t1 - t0) / 0.002) + 1));
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = scale * clipEnvelopeAt(t0 + ((t1 - t0) * i) / (n - 1), duration, fadeIn, fadeOut);
  return out;
}
