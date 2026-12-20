import { describe, expect, it } from "vitest";
import { applyGain, gainForLoudness, gainForPeak, peakDb, rmsDb } from "./normalize";
import { measureLoudness } from "./loudness";
import { sine } from "./test-utils";

const SR = 48000;

describe("normalize", () => {
  it("peak and rms of a sine", () => {
    const x = sine(1000, SR, 1, 0.5);
    expect(peakDb([x])).toBeCloseTo(-6.02, 2);
    expect(rmsDb([x, x])).toBeCloseTo(-9.03, 2);
    expect(peakDb([new Float32Array(10)])).toBe(-Infinity);
    expect(rmsDb([])).toBe(-Infinity);
  });

  it("gainForPeak + applyGain hit the target", () => {
    const x = sine(1000, SR, 1, 0.25);
    const g = gainForPeak([x], -1);
    applyGain([x], g);
    expect(peakDb([x])).toBeCloseTo(-1, 3);
    expect(gainForPeak([new Float32Array(4)], -1)).toBe(0);
  });

  it("gainForLoudness reaches the target and flags the limiter", () => {
    const x = [sine(1000, SR, 5, 0.05), sine(1000, SR, 5, 0.05)];
    const r = gainForLoudness(x, SR, -14, -1);
    applyGain(x, r.gainDb);
    expect(measureLoudness(x, SR).integrated).toBeCloseTo(-14, 1);
    expect(r.needsLimiter).toBe(false);
    const loud = gainForLoudness([sine(1000, SR, 5, 0.05)], SR, -3, -1);
    expect(loud.needsLimiter).toBe(true);
    expect(gainForLoudness([new Float32Array(SR)], SR, -14).gainDb).toBe(0);
  });
});
