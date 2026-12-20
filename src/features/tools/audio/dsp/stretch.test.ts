import { describe, expect, it } from "vitest";
import { changeSpeed, resample, timeStretch, varispeed } from "./stretch";
import { db, rms, sine, toneAmplitude, zeroCrossingFreq } from "./test-utils";

const SR = 48000;
const mid = (x: Float32Array) => [Math.floor(x.length * 0.1), Math.floor(x.length * 0.9)] as const;

describe("timeStretch", () => {
  it.each([0.5, 0.75, 1.5, 2])("tempo %f keeps pitch and scales length", (tempo) => {
    const x = sine(440, SR, 2, 0.5);
    const [y] = timeStretch([x], SR, tempo);
    expect(Math.abs(y.length - x.length / tempo) / (x.length / tempo)).toBeLessThan(0.01);
    const [a, b] = mid(y);
    expect(Math.abs(zeroCrossingFreq(y, SR, a, b) - 440)).toBeLessThan(2);
    // amplitude preserved (overlap-add of matched frames)
    expect(Math.abs(db(rms(y, a, b) / rms(x)))).toBeLessThan(0.5);
  });

  it("keeps stereo channels coherent", () => {
    const l = sine(300, SR, 1, 0.5);
    const r = sine(300, SR, 1, 0.5, Math.PI / 2);
    const [yl, yr] = timeStretch([l, r], SR, 0.8);
    const [a, b] = mid(yl);
    // phase difference stays ≈ 90°: cross term ≈ 0 relative to energy
    let cross = 0;
    let e = 0;
    for (let i = a; i < b; i++) {
      cross += yl[i] * yr[i];
      e += yl[i] * yl[i];
    }
    expect(Math.abs(cross / e)).toBeLessThan(0.1);
  });

  it("tempo 1 copies, invalid tempo throws", () => {
    const x = sine(100, SR, 0.1);
    expect(Array.from(timeStretch([x], SR, 1)[0])).toEqual(Array.from(x));
    expect(() => timeStretch([x], SR, 0)).toThrow(RangeError);
  });
});

describe("resample", () => {
  it("48k → 44.1k keeps a 1 kHz sine's frequency and amplitude", () => {
    const x = sine(1000, 48000, 1, 0.5);
    const [y] = resample([x], 48000, 44100);
    expect(y.length).toBe(44100);
    const [a, b] = mid(y);
    expect(Math.abs(zeroCrossingFreq(y, 44100, a, b) - 1000)).toBeLessThan(0.5);
    expect(Math.abs(db(toneAmplitude(y, 1000, 44100, a, b) / 0.5))).toBeLessThan(0.1);
  });

  it("44.1k → 48k upsampling keeps amplitude", () => {
    const x = sine(5000, 44100, 1, 0.5);
    const [y] = resample([x], 44100, 48000);
    expect(y.length).toBe(48000);
    const [a, b] = mid(y);
    expect(Math.abs(db(toneAmplitude(y, 5000, 48000, a, b) / 0.5))).toBeLessThan(0.1);
  });

  it("downsampling 48k → 22.05k removes a 20 kHz tone (≥ 40 dB)", () => {
    const x = sine(20000, 48000, 1, 0.5);
    const [y] = resample([x], 48000, 22050);
    const [a, b] = mid(y);
    expect(db(rms(y, a, b) / rms(x))).toBeLessThan(-40);
  });
});

describe("varispeed / changeSpeed", () => {
  it("varispeed 2 halves length and doubles pitch", () => {
    const [y] = varispeed([sine(220, SR, 1, 0.5)], 2);
    expect(y.length).toBe(SR / 2);
    const [a, b] = mid(y);
    expect(Math.abs(zeroCrossingFreq(y, SR, a, b) - 440)).toBeLessThan(1);
  });

  it("+12 semitones on 220 Hz → 440 Hz with the same duration", () => {
    const x = sine(220, SR, 2, 0.5);
    const [y] = changeSpeed([x], SR, { tempo: 1, semitones: 12 });
    expect(Math.abs(y.length - x.length) / x.length).toBeLessThan(0.01);
    const [a, b] = mid(y);
    expect(Math.abs(zeroCrossingFreq(y, SR, a, b) - 440)).toBeLessThan(3);
  });

  it("tempo and pitch together", () => {
    const x = sine(440, SR, 2, 0.5);
    const [y] = changeSpeed([x], SR, { tempo: 1.25, semitones: -5 });
    expect(Math.abs(y.length - x.length / 1.25)).toBeLessThanOrEqual(1);
    const [a, b] = mid(y);
    expect(Math.abs(zeroCrossingFreq(y, SR, a, b) - 440 * Math.pow(2, -5 / 12))).toBeLessThan(3);
  });
});
