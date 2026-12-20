import { describe, expect, it } from "vitest";
import { createLoudnessMeter, kWeighting, measureLoudness } from "./loudness";
import { concat, noise, sine } from "./test-utils";

const SR = 48000;
const amp = (dbfs: number) => Math.pow(10, dbfs / 20);
const stereo = (x: Float32Array) => [x, x.slice()];

describe("kWeighting", () => {
  it("equals the BS.1770 coefficients at 48 kHz", () => {
    const { shelf, highpass } = kWeighting(48000);
    expect(shelf.b0).toBeCloseTo(1.53512485958697, 10);
    expect(shelf.b1).toBeCloseTo(-2.69169618940638, 10);
    expect(shelf.b2).toBeCloseTo(1.19839281085285, 10);
    expect(shelf.a1).toBeCloseTo(-1.69065929318241, 10);
    expect(shelf.a2).toBeCloseTo(0.73248077421585, 10);
    expect(highpass.a1).toBeCloseTo(-1.99004745483398, 10);
    expect(highpass.a2).toBeCloseTo(0.99007225036621, 10);
  });
});

describe("measureLoudness", () => {
  it("stereo 1 kHz at −23 dBFS → −23 LUFS", () => {
    const r = measureLoudness(stereo(sine(1000, SR, 20, amp(-23))), SR);
    expect(Math.abs(r.integrated + 23)).toBeLessThan(0.1);
    expect(r.samplePeakDb).toBeCloseTo(-23, 1);
    expect(Math.abs(r.momentaryMax + 23)).toBeLessThan(0.1);
    expect(Math.abs(r.shortTermMax + 23)).toBeLessThan(0.1);
    expect(r.lra).toBeLessThan(0.1);
  });

  it("stereo 1 kHz at −33 dBFS → −33 LUFS", () => {
    const r = measureLoudness(stereo(sine(1000, SR, 20, amp(-33))), SR);
    expect(Math.abs(r.integrated + 33)).toBeLessThan(0.1);
  });

  it("mono −20 dBFS counts one channel (≈ −23.01 LUFS)", () => {
    const r = measureLoudness([sine(1000, SR, 20, amp(-20))], SR);
    expect(Math.abs(r.integrated + 23.01)).toBeLessThan(0.1);
  });

  it("works at 44.1 kHz", () => {
    const r = measureLoudness(stereo(sine(1000, 44100, 10, amp(-23))), 44100);
    expect(Math.abs(r.integrated + 23)).toBeLessThan(0.1);
  });

  it("relative gate: 10 s −36, 60 s −23, 10 s −36 → −23", () => {
    const x = concat(sine(1000, SR, 10, amp(-36)), sine(1000, SR, 60, amp(-23)), sine(1000, SR, 10, amp(-36)));
    const r = measureLoudness(stereo(x), SR);
    expect(Math.abs(r.integrated + 23)).toBeLessThan(0.1);
  });

  it("silence → −Infinity", () => {
    const r = measureLoudness(stereo(new Float32Array(SR * 5)), SR);
    expect(r.integrated).toBe(-Infinity);
    expect(r.samplePeakDb).toBe(-Infinity);
    expect(r.truePeakDb).toBe(-Infinity);
    expect(r.lra).toBe(0);
  });

  it("LRA of a 20 LU step (Tech 3342 case 1 style) is ≈ 10 LU", () => {
    // 20 s at −20 dBFS then 20 s at −30 dBFS → LRA 10 LU
    const x = concat(sine(1000, SR, 20, amp(-20)), sine(1000, SR, 20, amp(-30)));
    const r = measureLoudness(stereo(x), SR);
    expect(Math.abs(r.lra - 10)).toBeLessThan(0.2);
  });

  it("true peak of an fs/4 sine at 45° is ≈ 0 dBTP while sample peak is −3.01", () => {
    const x = sine(SR / 4, SR, 1, 1, Math.PI / 4);
    const r = measureLoudness([x], SR);
    expect(r.samplePeakDb).toBeCloseTo(-3.01, 1);
    expect(Math.abs(r.truePeakDb)).toBeLessThan(0.3);
  });

  it("true peak ≥ sample peak and ≈ sample peak for a low tone", () => {
    const r = measureLoudness([sine(100, SR, 1, 0.5)], SR);
    expect(r.truePeakDb).toBeGreaterThanOrEqual(r.samplePeakDb);
    expect(r.truePeakDb - r.samplePeakDb).toBeLessThan(0.01);
  });
});

describe("createLoudnessMeter", () => {
  it("gives identical results for any chunking", () => {
    const n = SR * 7 + 123;
    const x = [noise(n, 0.1, 1), noise(n, 0.05, 2)];
    const whole = createLoudnessMeter(SR, 2);
    whole.push(x);
    const parts = createLoudnessMeter(SR, 2);
    let pos = 0;
    let size = 1;
    while (pos < n) {
      const e = Math.min(n, pos + size);
      parts.push(x.map((c) => c.subarray(pos, e)));
      pos = e;
      size = (size * 7 + 3) % 9001;
    }
    expect(parts.integrated()).toBe(whole.integrated());
    expect(parts.lra()).toBe(whole.lra());
    expect(parts.momentary()).toBe(whole.momentary());
    expect(parts.shortTerm()).toBe(whole.shortTerm());
    expect(parts.truePeakDb()).toBe(whole.truePeakDb());
    expect(parts.samplePeakDb()).toBe(whole.samplePeakDb());
    expect(parts.momentaryMax()).toBe(whole.momentaryMax());
  });

  it("momentary and short-term track the latest audio", () => {
    const m = createLoudnessMeter(SR, 2);
    m.push(stereo(sine(1000, SR, 4, amp(-30))));
    m.push(stereo(sine(1000, SR, 4, amp(-20))));
    expect(Math.abs(m.momentary() + 20)).toBeLessThan(0.1);
    expect(Math.abs(m.shortTerm() + 20)).toBeLessThan(0.1);
  });
});
