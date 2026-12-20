import { describe, expect, it } from "vitest";
import { deEss } from "./deesser";
import { concat, db, sine, toneAmplitude } from "./test-utils";

const SR = 48000;

describe("deEss", () => {
  it("leaves a 300 Hz tone unaffected", () => {
    const x = sine(300, SR, 1, 0.8);
    const ref = x.slice();
    deEss([x], SR);
    let maxDiff = 0;
    for (let i = 0; i < x.length; i++) maxDiff = Math.max(maxDiff, Math.abs(x[i] - ref[i]));
    expect(maxDiff).toBe(0);
    expect(Math.abs(db(toneAmplitude(x, 300, SR) / 0.8))).toBeLessThan(0.1);
  });

  it("reduces a loud 7 kHz burst by several dB", () => {
    const burst = sine(7000, SR, 0.5, 0.5);
    const x = concat(new Float32Array(SR / 4), burst, new Float32Array(SR / 4));
    deEss([x, x.slice()], SR, { thresholdDb: -30, maxReductionDb: 8 });
    const s0 = SR / 4 + SR / 10;
    const s1 = SR / 4 + burst.length - 1000;
    const changeDb = db(toneAmplitude(x, 7000, SR, s0, s1) / 0.5);
    expect(changeDb).toBeLessThan(-4);
    expect(changeDb).toBeGreaterThan(-8.5);
  });

  it("keeps the low band of a mixed signal while reducing the sibilance", () => {
    const low = sine(300, SR, 1, 0.3);
    const hi = sine(7000, SR, 1, 0.3);
    const x = low.map((v, i) => v + hi[i]);
    deEss([x], SR);
    expect(Math.abs(db(toneAmplitude(x, 300, SR, SR / 4, SR) / 0.3))).toBeLessThan(0.2);
    expect(db(toneAmplitude(x, 7000, SR, SR / 4, SR) / 0.3)).toBeLessThan(-3);
  });

  it("wideband mode reduces everything", () => {
    const low = sine(300, SR, 1, 0.3);
    const hi = sine(7000, SR, 1, 0.3);
    const x = low.map((v, i) => v + hi[i]);
    deEss([x], SR, { mode: "wideband", maxReductionDb: 6 });
    expect(db(toneAmplitude(x, 300, SR, SR / 4, SR) / 0.3)).toBeLessThan(-5);
  });
});
