import { describe, expect, it } from "vitest";
import { IDENTITY, NEUTRAL, applyAdjustments, applyMatrix, blurPixels, colourMatrix, compose, contrastFactor, hueMatrix, isIdentity, sharpenPixels, vignettePixels, type Matrix } from "./adjust-core";
import type { Pixels } from "./edit-core";
import { FILTER_PRESETS, START_ADJUSTMENTS } from "./filter-presets";

const px = (w: number, h: number, fill: (x: number, y: number) => [number, number, number, number]): Pixels => {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) data.set(fill(x, y), (y * w + x) * 4);
  return { data, width: w, height: h };
};
const one = (r: number, g: number, b: number, a = 255) => px(1, 1, () => [r, g, b, a]);
const at = (p: Pixels, x: number, y: number) => [...p.data.slice((y * p.width + x) * 4, (y * p.width + x) * 4 + 4)];

describe("colour matrix", () => {
  it("is the identity for neutral settings", () => {
    expect(isIdentity(colourMatrix(NEUTRAL))).toBe(true);
  });

  it("composes in order (a then b)", () => {
    const add10: Matrix = [1, 0, 0, 10, 0, 1, 0, 10, 0, 0, 1, 10];
    const double: Matrix = [2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2, 0];
    const p = one(50, 50, 50);
    applyMatrix(p.data, compose(add10, double));
    expect(at(p, 0, 0)).toEqual([120, 120, 120, 255]);
    expect(compose(IDENTITY, double)).toEqual(double);
  });

  it("inverts fully: 255 - value", () => {
    const p = one(0x33, 0x66, 0xcc);
    applyMatrix(p.data, colourMatrix({ ...NEUTRAL, invert: 100 }));
    expect(at(p, 0, 0)).toEqual([0xcc, 0x99, 0x33, 255]);
  });

  it("grayscale uses Rec. 709 luminance weights", () => {
    const p = one(255, 0, 0);
    applyMatrix(p.data, colourMatrix({ ...NEUTRAL, grayscale: 100 }));
    expect(at(p, 0, 0)).toEqual([54, 54, 54, 255]); // 0.2126 × 255 = 54.2
  });

  it("sepia matches the CSS sepia matrix on white", () => {
    const p = one(255, 255, 255);
    applyMatrix(p.data, colourMatrix({ ...NEUTRAL, sepia: 100 }));
    // 0.393+0.769+0.189 = 1.351 → clamped; 0.349+0.686+0.168 = 1.203 → clamped; 0.272+0.534+0.131 = 0.937 → 239
    expect(at(p, 0, 0)).toEqual([255, 255, 239, 255]);
  });

  it("one stop of exposure doubles values", () => {
    const p = one(40, 60, 100);
    applyMatrix(p.data, colourMatrix({ ...NEUTRAL, exposure: 1 }));
    expect(at(p, 0, 0)).toEqual([80, 120, 200, 255]);
  });

  it("contrast pivots around mid-grey", () => {
    expect(contrastFactor(-100)).toBe(0);
    expect(contrastFactor(0)).toBe(1);
    expect(contrastFactor(100)).toBe(3);
    const p = one(128, 100, 200);
    applyMatrix(p.data, colourMatrix({ ...NEUTRAL, contrast: -100 }));
    expect(at(p, 0, 0)).toEqual([128, 128, 128, 255]);
  });

  it("saturation -100 removes colour", () => {
    const p = one(200, 50, 50);
    applyMatrix(p.data, colourMatrix({ ...NEUTRAL, saturation: -100 }));
    const [r, g, b] = at(p, 0, 0);
    expect(r).toBe(g);
    expect(g).toBe(b);
  });

  it("hue rotation keeps greys and turns full circle back", () => {
    const grey = one(120, 120, 120);
    applyMatrix(grey.data, hueMatrix(90));
    expect(at(grey, 0, 0)).toEqual([120, 120, 120, 255]);
    const p = one(200, 40, 90);
    applyMatrix(p.data, hueMatrix(360));
    expect(at(p, 0, 0)).toEqual([200, 40, 90, 255]);
  });

  it("warmth adds red and removes blue", () => {
    const p = one(100, 100, 100);
    applyMatrix(p.data, colourMatrix({ ...NEUTRAL, warmth: 100 }));
    const [r, , b] = at(p, 0, 0);
    expect(r).toBe(130);
    expect(b).toBe(70);
  });

  it("never touches alpha", () => {
    const p = one(10, 20, 30, 77);
    applyMatrix(p.data, colourMatrix({ ...NEUTRAL, invert: 100, brightness: 50 }));
    expect(at(p, 0, 0)[3]).toBe(77);
  });
});

describe("spatial filters", () => {
  it("blur leaves a flat image unchanged and spreads a single bright pixel", () => {
    const flat = px(9, 9, () => [80, 90, 100, 255]);
    blurPixels(flat, 2);
    expect(at(flat, 4, 4)).toEqual([80, 90, 100, 255]);
    const dot = px(9, 9, (x, y) => (x === 4 && y === 4 ? [255, 255, 255, 255] : [0, 0, 0, 255]));
    blurPixels(dot, 1);
    expect(at(dot, 4, 4)[0]).toBeLessThan(255);
    expect(at(dot, 3, 4)[0]).toBeGreaterThan(0);
  });

  it("blur of transparent images doesn't darken edges (premultiplied)", () => {
    const p = px(8, 1, (x) => (x < 4 ? [255, 0, 0, 255] : [0, 0, 0, 0]));
    blurPixels(p, 1);
    const edge = at(p, 4, 0);
    expect(edge[3]).toBeGreaterThan(0);
    expect(edge[0]).toBeGreaterThan(240); // still red, not muddy dark red
  });

  it("sharpen increases contrast across an edge", () => {
    const p = px(10, 1, (x) => (x < 5 ? [100, 100, 100, 255] : [150, 150, 150, 255]));
    sharpenPixels(p, 1, 1);
    expect(at(p, 4, 0)[0]).toBeLessThan(100);
    expect(at(p, 5, 0)[0]).toBeGreaterThan(150);
    expect(at(p, 0, 0)[0]).toBe(100);
  });

  it("vignette darkens corners but not the centre", () => {
    const p = px(21, 21, () => [200, 200, 200, 255]);
    vignettePixels(p, 0.8);
    expect(at(p, 10, 10)[0]).toBe(200);
    expect(at(p, 0, 0)[0]).toBeLessThan(80);
  });

  it("applyAdjustments with neutral settings is a no-op", () => {
    const p = px(5, 5, (x, y) => [x * 40, y * 40, 100, 255]);
    const before = [...p.data];
    applyAdjustments(p, NEUTRAL);
    expect([...p.data]).toEqual(before);
  });
});

describe("filter presets", () => {
  it("ships at least 20 presets with unique ids and in-range values", () => {
    expect(FILTER_PRESETS.length).toBeGreaterThanOrEqual(20);
    expect(new Set(FILTER_PRESETS.map((p) => p.id)).size).toBe(FILTER_PRESETS.length);
    for (const p of FILTER_PRESETS) {
      for (const [k, v] of Object.entries(p.adjust)) {
        expect(k in NEUTRAL, `${p.id}.${k}`).toBe(true);
        expect(Number.isFinite(v)).toBe(true);
      }
    }
  });

  it("has a start for every preset page", () => {
    for (const k of ["bw", "blur", "sharpen", "invert"]) expect(START_ADJUSTMENTS[k]).toBeDefined();
  });
});
