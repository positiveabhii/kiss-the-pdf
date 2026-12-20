import { describe, expect, it } from "vitest";
import { spectrogramColor, spectrogramColumns, SPECTROGRAM_LUT } from "./spectrogram";
import { sine } from "./test-utils";

const SR = 48000;

function brightestRow(d: { data: Uint8Array; rows: number }, col: number) {
  let best = 0;
  for (let r = 0; r < d.rows; r++) if (d.data[col * d.rows + r] > d.data[col * d.rows + best]) best = r;
  return best;
}

describe("spectrogramColumns", () => {
  it("a 1 kHz sine lights up the row nearest 1 kHz (log scale)", () => {
    const x = sine(1000, SR, 1, 0.5);
    const d = spectrogramColumns(x, SR, { columns: 20, rows: 200, minFreq: 30, scale: "log" });
    expect(d.data.length).toBe(20 * 200);
    const expected = (200 * Math.log(1000 / 30)) / Math.log(SR / 2 / 30);
    for (let c = 2; c < 18; c++) expect(Math.abs(brightestRow(d, c) - expected)).toBeLessThanOrEqual(2);
    // −6 dBFS sine reads ≈ −6 dB → (94/100)·255
    expect(d.data[5 * 200 + brightestRow(d, 5)]).toBeGreaterThan(235);
  });

  it("linear scale and silence", () => {
    const x = sine(6000, SR, 0.5, 0.5);
    const d = spectrogramColumns(x, SR, { columns: 8, scale: "linear", minFreq: 0 });
    expect(d.rows).toBe(1024);
    expect(Math.abs(brightestRow(d, 4) - 6000 / (SR / 2 / 1024))).toBeLessThanOrEqual(1);
    const s = spectrogramColumns(new Float32Array(SR), SR, { columns: 4 });
    expect(s.data.every((v) => v === 0)).toBe(true);
  });

  it("respects the time range", () => {
    const x = new Float32Array(SR * 2);
    x.set(sine(2000, SR, 1, 0.5), SR);
    const d = spectrogramColumns(x, SR, { columns: 10, startSample: 0, endSample: SR - 4096 });
    expect(Math.max(...d.data)).toBe(0);
  });
});

describe("spectrogramColor", () => {
  it("runs from near black to pale yellow", () => {
    expect(spectrogramColor(0)).toEqual([0, 0, 4]);
    expect(spectrogramColor(255)).toEqual([252, 255, 164]);
    expect(SPECTROGRAM_LUT.length).toBe(768);
    const mid = spectrogramColor(128);
    expect(mid[0]).toBeGreaterThan(mid[2] - 40);
  });
});
