import { describe, expect, it } from "vitest";
import { applyMatrix, colorMatrix, cssFilter, IDENTITY_MATRIX, isNeutral, multiply, saturationMatrix } from "./color";
import { NEUTRAL_COLOR } from "./model";

describe("colour matrix", () => {
  it("is the identity for neutral settings", () => {
    const m = colorMatrix(NEUTRAL_COLOR);
    m.forEach((v, i) => expect(v).toBeCloseTo(IDENTITY_MATRIX[i], 6));
    expect(isNeutral(NEUTRAL_COLOR)).toBe(true);
    expect(cssFilter(NEUTRAL_COLOR)).toBe("none");
  });

  it("multiplies with the identity", () => {
    const s = saturationMatrix(0.3);
    expect(multiply(IDENTITY_MATRIX, s)).toEqual(s);
    expect(multiply(s, IDENTITY_MATRIX)).toEqual(s);
  });

  it("desaturates to grey with mono", () => {
    const [r, g, b] = applyMatrix(colorMatrix({ ...NEUTRAL_COLOR, filter: "mono" }), [255, 0, 0, 255]);
    expect(r).toBe(g);
    expect(g).toBe(b);
    expect(r).toBe(Math.round(0.2126 * 255));
  });

  it("brightens and adds contrast", () => {
    const grey: [number, number, number, number] = [128, 128, 128, 255];
    expect(applyMatrix(colorMatrix({ ...NEUTRAL_COLOR, brightness: 0.5 }), grey)[0]).toBeGreaterThan(160);
    // Contrast pivots on mid grey.
    expect(applyMatrix(colorMatrix({ ...NEUTRAL_COLOR, contrast: 0.5 }), [200, 200, 200, 255])[0]).toBeGreaterThan(200);
    expect(applyMatrix(colorMatrix({ ...NEUTRAL_COLOR, contrast: 0.5 }), [60, 60, 60, 255])[0]).toBeLessThan(60);
  });

  it("warms and cools", () => {
    const w = applyMatrix(colorMatrix({ ...NEUTRAL_COLOR, temperature: 1 }), [128, 128, 128, 255]);
    expect(w[0]).toBeGreaterThan(w[2]);
    const c = applyMatrix(colorMatrix({ ...NEUTRAL_COLOR, temperature: -1 }), [128, 128, 128, 255]);
    expect(c[2]).toBeGreaterThan(c[0]);
  });

  it("scales a filter by its amount", () => {
    const half = applyMatrix(colorMatrix({ ...NEUTRAL_COLOR, filter: "mono", filterAmount: 0 }), [255, 0, 0, 255]);
    expect(half).toEqual([255, 0, 0, 255]);
  });
});
