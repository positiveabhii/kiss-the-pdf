import { describe, expect, it } from "vitest";
import { autoNoiseProfile, denoise, denoiseFftSize, learnNoiseProfile } from "./denoise";
import { concat, db, noise, rms, sine, toneAmplitude } from "./test-utils";

const SR = 48000;

/** 1 s noise-only lead-in, then 2 s of 440 Hz (amp 0.5) + the same noise (SNR ≈ 10 dB). */
function noisyTone() {
  const lead = SR;
  const tone = sine(440, SR, 2, 0.5);
  const nz = noise(lead + tone.length, 0.112, 4);
  const x = concat(new Float32Array(lead), tone);
  for (let i = 0; i < x.length; i++) x[i] += nz[i];
  return { x, lead, clean: concat(new Float32Array(lead), tone) };
}

describe("denoiseFftSize", () => {
  it("scales with the sample rate", () => {
    expect(denoiseFftSize(48000)).toBe(2048);
    expect(denoiseFftSize(44100)).toBe(2048);
    expect(denoiseFftSize(22050)).toBe(1024);
    expect(denoiseFftSize(96000)).toBe(4096);
  });
});

describe("denoise", () => {
  it("reconstructs the input exactly with reductionDb = 0 (edges included)", () => {
    const x = noise(SR + 333, 0.3, 2);
    const profile = learnNoiseProfile([x], SR, 0, 8000);
    const [y] = denoise([x], SR, profile, { reductionDb: 0 });
    let maxDiff = 0;
    for (let i = 0; i < x.length; i++) maxDiff = Math.max(maxDiff, Math.abs(y[i] - x[i]));
    expect(maxDiff).toBeLessThan(1e-4);
  });

  it("reduces noise by ≥ 10 dB and keeps the tone within 1 dB", () => {
    const { x, lead } = noisyTone();
    const profile = learnNoiseProfile([x], SR, 0, lead);
    const [y] = denoise([x], SR, profile, { reductionDb: 18 });
    const noiseDrop = db(rms(y, 4096, lead - 4096)) - db(rms(x, 4096, lead - 4096));
    expect(noiseDrop).toBeLessThan(-10);
    const s0 = lead + 4096;
    const s1 = x.length - 4096;
    expect(Math.abs(db(rms(y, s0, s1)) - db(0.5 / Math.SQRT2))).toBeLessThan(1);
    expect(Math.abs(db(toneAmplitude(y, 440, SR, s0, s1)) - db(0.5))).toBeLessThan(1);
  });

  it("silence in → silence out", () => {
    const x = new Float32Array(SR);
    const p = learnNoiseProfile([noise(SR, 0.1, 1)], SR);
    const [y] = denoise([x], SR, p, { reductionDb: 24 });
    expect(y.every((v) => v === 0)).toBe(true);
  });

  it("handles stereo and very short input", () => {
    const { x, lead } = noisyTone();
    const p = learnNoiseProfile([x, x], SR, 0, lead);
    const out = denoise([x, x.slice()], SR, p, { preserveTransients: true });
    expect(out).toHaveLength(2);
    expect(out[1].length).toBe(x.length);
    const short = denoise([new Float32Array([0.5, -0.5, 0.25])], SR, p, { reductionDb: 0 });
    expect(Array.from(short[0])).toEqual([0.5, -0.5, 0.25].map((v) => expect.closeTo(v, 5)));
  });

  it("can be cancelled", () => {
    const p = learnNoiseProfile([noise(SR, 0.1)], SR);
    expect(() => denoise([noise(SR, 0.1)], SR, p, {}, undefined, { aborted: true })).toThrow("Cancelled");
  });
});

describe("autoNoiseProfile", () => {
  it("finds the noise-only lead-in", () => {
    const { x, lead } = noisyTone();
    const p = autoNoiseProfile([x], SR);
    expect(p).not.toBeNull();
    const ref = learnNoiseProfile([x], SR, 0, lead);
    // mean magnitude in a noise-only band agrees within 2 dB
    const avg = (a: Float32Array) => a.slice(200, 800).reduce((s, v) => s + v, 0);
    expect(Math.abs(db(avg(p!.mean[0]) / avg(ref.mean[0])))).toBeLessThan(2);
    const [y] = denoise([x], SR, p!, { reductionDb: 18 });
    expect(db(rms(y, 4096, lead - 4096)) - db(rms(x, 4096, lead - 4096))).toBeLessThan(-10);
  });

  it("returns null for short or stationary input", () => {
    expect(autoNoiseProfile([noise(SR / 2, 0.1)], SR)).toBeNull();
    expect(autoNoiseProfile([noise(SR * 3, 0.1)], SR)).toBeNull();
    expect(autoNoiseProfile([new Float32Array(SR * 3)], SR)).toBeNull();
  });
});
