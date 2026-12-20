import { describe, expect, it } from "vitest";
import { compress, compressorCurve, expandGate } from "./dynamics";
import { concat, db, peak, sine } from "./test-utils";

const SR = 48000;
const amp = (d: number) => Math.pow(10, d / 20);

describe("compressorCurve", () => {
  it("hard and soft knee", () => {
    expect(compressorCurve(-10, -30, 4, 0)).toBeCloseTo(-15, 12);
    expect(compressorCurve(-40, -30, 4, 0)).toBe(0);
    // at threshold the soft knee already reduces by (1/R − 1)·W/8
    expect(compressorCurve(-30, -30, 4, 6)).toBeCloseTo((-0.75 * 6) / 8, 12);
    expect(compressorCurve(-10, -30, 4, 6)).toBeCloseTo(-15, 12);
  });
});

describe("compress", () => {
  it("reduces a steady sine 20 dB over threshold by ≈15 dB at 4:1", () => {
    const x = sine(1000, SR, 1, amp(-10));
    compress([x], SR, { thresholdDb: -30, ratio: 4, attackMs: 5, releaseMs: 100 });
    const outDb = db(peak(x, SR / 2, SR));
    expect(outDb).toBeGreaterThan(-25.5);
    expect(outDb).toBeLessThan(-24.5);
  });

  it("leaves signals below threshold unchanged", () => {
    const x = sine(500, SR, 0.5, amp(-40));
    const ref = x.slice();
    compress([x], SR, { thresholdDb: -20, ratio: 8, kneeDb: 6 });
    for (let i = 0; i < x.length; i++) expect(x[i]).toBe(ref[i]);
  });

  it("applies makeup gain", () => {
    const x = sine(500, SR, 0.5, amp(-40));
    compress([x], SR, { thresholdDb: -20, ratio: 2, makeupDb: 6 });
    expect(db(peak(x, SR / 4))).toBeCloseTo(-34, 1);
  });

  it("links stereo: a quiet channel is reduced as much as the loud one", () => {
    const l = sine(1000, SR, 1, amp(-10));
    const r = sine(1000, SR, 1, amp(-40));
    compress([l, r], SR, { thresholdDb: -30, ratio: 4, stereoLink: true });
    expect(db(peak(r, SR / 2))).toBeCloseTo(-55, 0);
    const r2 = sine(1000, SR, 1, amp(-40));
    compress([sine(1000, SR, 1, amp(-10)), r2], SR, { thresholdDb: -30, ratio: 4, stereoLink: false });
    expect(db(peak(r2, SR / 2))).toBeCloseTo(-40, 1);
  });

  it("rms detector reads a sine 3 dB below its peak", () => {
    const x = sine(1000, SR, 1, amp(-10));
    compress([x], SR, { thresholdDb: -30, ratio: 4, detector: "rms" });
    // rms level −13.01 → 16.99 over → reduction 12.74 dB
    expect(db(peak(x, SR / 2))).toBeCloseTo(-10 - 12.74, 0);
  });
});

describe("expandGate", () => {
  it("gates quiet noise and keeps loud parts", () => {
    const x = concat(sine(300, SR, 0.5, amp(-60)), sine(300, SR, 0.5, amp(-10)), sine(300, SR, 0.5, amp(-60)));
    expandGate([x], SR, { thresholdDb: -40, rangeDb: 30, holdMs: 20, releaseMs: 20 });
    expect(db(peak(x, 0, SR * 0.4))).toBeLessThan(-89);
    expect(db(peak(x, SR * 0.6, SR * 0.9))).toBeCloseTo(-10, 1);
    expect(db(peak(x, SR * 1.25, SR * 1.5))).toBeLessThan(-89);
  });

  it("expander ratio attenuates proportionally", () => {
    const x = sine(300, SR, 1, amp(-50));
    expandGate([x], SR, { thresholdDb: -40, ratio: 2, rangeDb: 60 });
    expect(db(peak(x, SR / 2))).toBeCloseTo(-60, 0);
  });
});
