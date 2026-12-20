/**
 * De-esser.
 *
 * Sidechain: 4th-order high-pass at frequency·⅔ (two Butterworth biquads)
 * followed by a 2nd-order low-pass at frequency·1.7, i.e. the 4–10 kHz region
 * for the default 6 kHz. A peak follower (instant attack, 20 ms decay) on
 * the sidechain, max-linked across channels, gives the sibilance level; every
 * dB over `thresholdDb` asks for 1 dB of reduction, capped at
 * `maxReductionDb`, smoothed with 1 ms attack / 40 ms release.
 *
 * Mode "split" reduces only the high band. The bands are complementary by
 * construction: low = first-order low-pass at frequency/2, high = x − low
 * (a matched first-order high-pass), so output = low + g·high =
 * x − (1 − g)·high, which is exactly x when no reduction is applied. With a
 * first-order pair the response stays between g and 1 at every frequency, so
 * the reduction never exceeds `maxReductionDb` (higher orders overshoot).
 * At 7 kHz a full 8 dB request yields ≈ 5.4 dB; at 2 kHz ≈ 1.3 dB.
 * Mode "wideband" applies the gain to the whole signal.
 *
 * Speed (Node 22, Apple silicon): ~40 M samples/s.
 */
import { biquadCoefficients, type BiquadCoefficients } from "./biquad";
import { dbToGain, throwIfAborted, type Cancel, type Channels } from "./types";
import { timeCoef } from "./dynamics";

export interface DeEssOptions {
  /** Centre of the sibilance region, Hz. Default 6000. */
  frequency?: number;
  /** Sidechain level above which reduction starts, dBFS. Default −30. */
  thresholdDb?: number;
  /** Maximum high-band reduction, dB. Default 8. */
  maxReductionDb?: number;
  mode?: "split" | "wideband";
}

const BUTTERWORTH_Q_DB = 20 * Math.log10(Math.SQRT1_2); // Web Audio lowpass/highpass Q is in dB
const LOG_SCALE = 20 / Math.LN10;

interface Stage {
  c: BiquadCoefficients;
  z: Float64Array; // per channel: z1, z2
}

const stage = (c: BiquadCoefficients, nc: number): Stage => ({ c, z: new Float64Array(2 * nc) });

/** Runs one TDF-II step of `s` for channel `ch`. */
function tick(s: Stage, ch: number, x: number): number {
  const { b0, b1, b2, a1, a2 } = s.c;
  const z = s.z;
  const o = 2 * ch;
  const y = b0 * x + z[o];
  z[o] = b1 * x - a1 * y + z[o + 1];
  z[o + 1] = b2 * x - a2 * y;
  return y;
}

/** First-order (bilinear) low-pass at `f` Hz as biquad coefficients. */
function onePoleLowpass(f: number, sampleRate: number): BiquadCoefficients {
  const k = Math.tan((Math.PI * f) / sampleRate);
  return { b0: k / (1 + k), b1: k / (1 + k), b2: 0, a1: (k - 1) / (k + 1), a2: 0 };
}

const BLOCK = 1 << 16;

/** De-esses `channels` in place. */
export function deEss(channels: Channels, sampleRate: number, opts: DeEssOptions = {}, signal?: Cancel): void {
  const nc = channels.length;
  if (nc === 0) return;
  const freq = opts.frequency ?? 6000;
  const thresholdLin = dbToGain(opts.thresholdDb ?? -30);
  const threshold = opts.thresholdDb ?? -30;
  const maxRed = Math.abs(opts.maxReductionDb ?? 8);
  const split = (opts.mode ?? "split") === "split";
  const nyq = sampleRate / 2;
  const splitF = Math.min(freq / 2, nyq * 0.9);
  const lp = stage(onePoleLowpass(splitF, sampleRate), nc);
  const scF = Math.min(freq * (2 / 3), nyq * 0.9);
  const hp1 = stage(biquadCoefficients("highpass", scF, BUTTERWORTH_Q_DB, 0, sampleRate), nc);
  const hp2 = stage(biquadCoefficients("highpass", scF, BUTTERWORTH_Q_DB, 0, sampleRate), nc);
  const sclp = stage(biquadCoefficients("lowpass", freq * 1.7, BUTTERWORTH_Q_DB, 0, sampleRate), nc);
  const aDet = timeCoef(20, sampleRate);
  const aA = timeCoef(1, sampleRate);
  const aR = timeCoef(40, sampleRate);
  const high = new Float64Array(nc);
  const len = channels[0].length;
  let env = 0;
  let gr = 0; // dB, ≤ 0

  for (let s = 0; s < len; s += BLOCK) {
    throwIfAborted(signal);
    const e = Math.min(len, s + BLOCK);
    for (let i = s; i < e; i++) {
      let lvl = 0;
      for (let c = 0; c < nc; c++) {
        const x = channels[c][i];
        high[c] = x - tick(lp, c, x);
        const sc = tick(sclp, c, tick(hp2, c, tick(hp1, c, x)));
        const a = sc < 0 ? -sc : sc;
        if (a > lvl) lvl = a;
      }
      env = lvl > env ? lvl : aDet * env;
      const target = env > thresholdLin ? -Math.min(maxRed, LOG_SCALE * Math.log(env) - threshold) : 0;
      gr = target < gr ? aA * gr + (1 - aA) * target : aR * gr + (1 - aR) * target;
      if (gr < -1e-6) {
        const g = Math.exp(gr / LOG_SCALE);
        for (let c = 0; c < nc; c++) {
          if (split) channels[c][i] -= (1 - g) * high[c];
          else channels[c][i] *= g;
        }
      } else gr = gr > -1e-9 ? 0 : gr;
    }
  }
}
