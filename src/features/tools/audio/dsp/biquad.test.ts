import { describe, expect, it } from "vitest";
import { applyBiquad, applyEq, biquadCoefficients, biquadMagnitudeDb, eqMagnitudeDb, type BiquadType } from "./biquad";
import { db, sine, toneAmplitude } from "./test-utils";

const SR = 48000;

/** Steady-state gain in dB of a sine at `freq` through filter `c`. */
function measure(type: BiquadType, f0: number, q: number, g: number, freq: number) {
  const x = sine(freq, SR, 1);
  applyBiquad(x, biquadCoefficients(type, f0, q, g, SR));
  return db(toneAmplitude(x, freq, SR, SR / 2, SR));
}

describe("biquadCoefficients", () => {
  it("peaking +6 dB at 1 kHz", () => {
    expect(measure("peaking", 1000, 1, 6, 1000)).toBeCloseTo(6, 1);
    expect(Math.abs(measure("peaking", 1000, 1, 6, 50))).toBeLessThan(0.1);
  });

  it("highpass 100 Hz strongly attenuates 20 Hz and passes 1 kHz", () => {
    expect(measure("highpass", 100, 0, 0, 20)).toBeLessThan(-25);
    expect(Math.abs(measure("highpass", 100, 0, 0, 1000))).toBeLessThan(0.1);
  });

  it("lowpass Q is resonance in dB (spec semantics)", () => {
    const c = biquadCoefficients("lowpass", 1000, 6, 0, SR);
    // at the corner the resonance in dB roughly equals Q (in dB)
    expect(biquadMagnitudeDb(c, 1000, SR)).toBeCloseTo(6, 0);
  });

  it("matches published cookbook values (lowpass 1 kHz, Q 0 dB at 48 kHz)", () => {
    const c = biquadCoefficients("lowpass", 1000, 0, 0, SR);
    const w = (2 * Math.PI * 1000) / SR;
    const alpha = Math.sin(w) / 2;
    expect(c.b0).toBeCloseTo((1 - Math.cos(w)) / 2 / (1 + alpha), 14);
    expect(c.a1).toBeCloseTo((-2 * Math.cos(w)) / (1 + alpha), 14);
  });

  it("magnitude function agrees with measured gain", () => {
    const cases: [BiquadType, number, number, number, number][] = [
      ["lowshelf", 200, 1, -8, 100],
      ["highshelf", 5000, 1, 5, 9000],
      ["bandpass", 2000, 2, 0, 2500],
      ["notch", 3000, 4, 0, 2800],
      ["peaking", 800, 0.7, -9, 600],
      ["lowpass", 3000, 3, 0, 2000],
    ];
    for (const [t, f0, q, g, f] of cases) {
      const predicted = biquadMagnitudeDb(biquadCoefficients(t, f0, q, g, SR), f, SR);
      expect(measure(t, f0, q, g, f)).toBeCloseTo(predicted, 1);
    }
  });

  it("allpass has unity magnitude, shelves reach full gain", () => {
    const ap = biquadCoefficients("allpass", 1000, 1, 0, SR);
    expect(biquadMagnitudeDb(ap, 300, SR)).toBeCloseTo(0, 9);
    const ls = biquadCoefficients("lowshelf", 500, 1, 10, SR);
    expect(biquadMagnitudeDb(ls, 10, SR)).toBeCloseTo(10, 1);
    expect(biquadMagnitudeDb(ls, 15000, SR)).toBeCloseTo(0, 1);
  });

  it("handles edge cases", () => {
    expect(biquadCoefficients("lowpass", 30000, 1, 0, SR)).toEqual({ b0: 1, b1: 0, b2: 0, a1: 0, a2: 0 });
    expect(biquadCoefficients("highpass", 0, 1, 0, SR).b0).toBe(1);
  });
});

describe("applyEq", () => {
  it("cascades enabled bands and skips disabled ones", () => {
    const bands = [
      { type: "peaking" as const, frequency: 1000, q: 1, gainDb: 6 },
      { type: "peaking" as const, frequency: 1000, q: 1, gainDb: 6, enabled: false },
      { type: "highpass" as const, frequency: 100, q: 0, gainDb: 0 },
    ];
    const x = sine(1000, SR, 1);
    applyEq([x], SR, bands);
    expect(db(toneAmplitude(x, 1000, SR, SR / 2, SR))).toBeCloseTo(eqMagnitudeDb(bands, 1000, SR), 1);
    expect(eqMagnitudeDb(bands, 1000, SR)).toBeCloseTo(6, 1);
  });

  it("stops when aborted", () => {
    expect(() => applyEq([new Float32Array(10)], SR, [{ type: "notch", frequency: 50, q: 1, gainDb: 0 }], { aborted: true })).toThrow(
      "Cancelled",
    );
  });
});
