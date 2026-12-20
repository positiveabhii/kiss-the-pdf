import { describe, expect, it } from "vitest";
import { computeStats } from "./analysis";
import { sine } from "./test-utils";

describe("computeStats", () => {
  it("reports duration, levels, dc and clipping", () => {
    const x = sine(100, 48000, 2, 0.5).map((v) => v + 0.1);
    x[10] = 1;
    x[11] = -1.2;
    const s = computeStats([x], 48000);
    expect(s.durationSec).toBe(2);
    expect(s.peakDb).toBeCloseTo(20 * Math.log10(1.2), 4);
    expect(s.dcOffset).toBeCloseTo(0.1, 3);
    expect(s.clippedSamples).toBe(2);
    expect(s.rmsDb).toBeCloseTo(10 * Math.log10(0.125 + 0.01), 1);
  });

  it("handles silence and empty input", () => {
    const s = computeStats([new Float32Array(10)], 10);
    expect(s.peakDb).toBe(-Infinity);
    expect(s.rmsDb).toBe(-Infinity);
    expect(computeStats([], 48000).durationSec).toBe(0);
  });
});
