/** Deterministic test signals shared by the format tests (not part of the public API). */
import { rng } from "../dsp/test-utils";

/** Music-like: a few detuned harmonic voices with vibrato, slow envelope and a little noise. */
export function musicLike(sampleRate: number, seconds: number, seed = 7): Float32Array {
  const n = Math.round(sampleRate * seconds);
  const out = new Float32Array(n);
  const r = rng(seed);
  const notes = [110, 164.81, 220, 277.18, 329.63];
  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    let v = 0;
    for (let k = 0; k < notes.length; k++) {
      const f = notes[k] * (1 + 0.003 * Math.sin(2 * Math.PI * 5 * t + k));
      for (let h = 1; h <= 6; h++) v += (Math.sin(2 * Math.PI * f * h * t + k * h) / (h * h)) * (0.5 + 0.5 * Math.sin(2 * Math.PI * 0.3 * t + k));
    }
    out[i] = 0.12 * v + 0.004 * (r() - 0.5);
  }
  return out;
}

/** Speech-like: voiced bursts (pitch ~120 Hz, formant-ish harmonics) separated by quiet gaps with room noise. */
export function speechLike(sampleRate: number, seconds: number, seed = 3): Float32Array {
  const n = Math.round(sampleRate * seconds);
  const out = new Float32Array(n);
  const r = rng(seed);
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    const syl = (t * 4) % 1; // four syllables per second
    const env = syl < 0.6 ? Math.sin((Math.PI * syl) / 0.6) : 0;
    const f0 = 120 * (1 + 0.1 * Math.sin(2 * Math.PI * 0.7 * t));
    let v = 0;
    for (let h = 1; h <= 20; h++) {
      const fh = f0 * h;
      const formant = Math.exp(-(((fh - 700) / 300) ** 2)) + 0.5 * Math.exp(-(((fh - 1200) / 400) ** 2)) + 0.05;
      v += formant * Math.sin(2 * Math.PI * fh * t);
    }
    lp = 0.9 * lp + 0.1 * (r() - 0.5);
    out[i] = 0.25 * env * v + 0.002 * lp;
  }
  return out;
}
