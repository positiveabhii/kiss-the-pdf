import { describe, expect, it } from "vitest";
import { detectSilences, trimSilenceEdges } from "./silence";
import { concat, sine } from "./test-utils";

const SR = 48000;
const WIN = 480;
const tone = (s: number) => sine(440, SR, s, 0.5);
const gap = (s: number) => new Float32Array(Math.round(s * SR));

describe("detectSilences", () => {
  it("finds a 2 s gap between tones, shrunk by the padding", () => {
    const x = concat(tone(1), gap(2), tone(1));
    const r = detectSilences([x], SR, { paddingSec: 0.15 });
    expect(r).toHaveLength(1);
    expect(Math.abs(r[0].start - (SR + 0.15 * SR))).toBeLessThanOrEqual(WIN);
    expect(Math.abs(r[0].end - (3 * SR - 0.15 * SR))).toBeLessThanOrEqual(WIN);
  });

  it("ignores gaps shorter than minSilenceSec and keeps several regions sorted", () => {
    const x = concat(gap(1.5), tone(0.5), gap(0.5), tone(0.5), gap(1.2), tone(0.5), gap(1.1));
    const r = detectSilences([x, x.slice()], SR, { minSilenceSec: 1, paddingSec: 0.1 });
    expect(r).toHaveLength(3);
    // leading silence starts at 0 (no padding at the file edge), trailing ends at the end
    expect(r[0].start).toBe(0);
    expect(Math.abs(r[0].end - (1.5 * SR - 0.1 * SR))).toBeLessThanOrEqual(WIN);
    expect(Math.abs(r[1].start - (3 * SR + 0.1 * SR))).toBeLessThanOrEqual(WIN);
    expect(r[2].end).toBe(x.length);
    for (let i = 1; i < r.length; i++) expect(r[i].start).toBeGreaterThan(r[i - 1].end);
  });

  it("uses the louder channel", () => {
    const l = concat(tone(1), gap(2), tone(1));
    const rr = concat(tone(1), tone(2), tone(1));
    expect(detectSilences([l, rr], SR)).toHaveLength(0);
  });

  it("respects the threshold", () => {
    const quiet = sine(440, SR, 2, 0.001); // −63 dBFS rms
    const x = concat(tone(1), quiet, tone(1));
    expect(detectSilences([x], SR, { thresholdDb: -45 })).toHaveLength(1);
    expect(detectSilences([x], SR, { thresholdDb: -70 })).toHaveLength(0);
  });
});

describe("trimSilenceEdges", () => {
  it("returns the padded non-silent span", () => {
    const x = concat(gap(1), tone(2), gap(1.5));
    const r = trimSilenceEdges([x], SR, { paddingSec: 0.2 });
    expect(Math.abs(r.start - 0.8 * SR)).toBeLessThanOrEqual(WIN);
    expect(Math.abs(r.end - 3.2 * SR)).toBeLessThanOrEqual(WIN);
  });

  it("all silent → empty span", () => {
    expect(trimSilenceEdges([gap(1)], SR)).toEqual({ start: 0, end: 0 });
  });
});
