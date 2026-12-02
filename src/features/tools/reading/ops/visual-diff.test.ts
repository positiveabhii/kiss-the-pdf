import { describe, expect, it } from "vitest";

import { diffImages, optionsForSensitivity, renderDiffOverlay, type RgbaImage, type VisualDiffOptions } from "./visual-diff";

type Rgb = [number, number, number];
const WHITE: Rgb = [255, 255, 255];
const BLACK: Rgb = [0, 0, 0];

function solid(width: number, height: number, [r, g, b]: Rgb = WHITE): RgbaImage {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let o = 0; o < data.length; o += 4) {
    data[o] = r;
    data[o + 1] = g;
    data[o + 2] = b;
    data[o + 3] = 255;
  }
  return { data, width, height };
}

function fill(img: RgbaImage, x: number, y: number, w: number, h: number, [r, g, b]: Rgb, alpha = 255): RgbaImage {
  for (let yy = y; yy < y + h; yy++) {
    for (let xx = x; xx < x + w; xx++) {
      const o = (yy * img.width + xx) * 4;
      img.data[o] = r;
      img.data[o + 1] = g;
      img.data[o + 2] = b;
      img.data[o + 3] = alpha;
    }
  }
  return img;
}

/** Exact comparison: no anti-aliasing tolerance, no noise filter. */
const STRICT: VisualDiffOptions = { threshold: 16, shiftTolerance: 0, minRegionPixels: 1 };
/** Roughly the default: forgives 1px shifts and tiny specks. */
const TOLERANT: VisualDiffOptions = { threshold: 32, shiftTolerance: 1, minRegionPixels: 3 };

describe("diffImages", () => {
  it("reports nothing for identical images", () => {
    const a = fill(solid(60, 40), 5, 5, 20, 10, BLACK);
    const b = fill(solid(60, 40), 5, 5, 20, 10, BLACK);
    for (const options of [STRICT, TOLERANT]) {
      const r = diffImages(a, b, options);
      expect(r.changedPixels).toBe(0);
      expect(r.percent).toBe(0);
      expect(r.boxes).toEqual([]);
      expect(r.totalPixels).toBe(2400);
      expect(r.mask.length).toBe(2400);
      expect(r.mask.some((v) => v !== 0)).toBe(false);
      expect(r.sizeMismatch).toBe(false);
    }
  });

  it("finds a single changed block with an exact bounding box", () => {
    const a = solid(100, 80);
    const b = fill(solid(100, 80), 20, 30, 10, 6, BLACK);
    for (const options of [STRICT, TOLERANT]) {
      const r = diffImages(a, b, options);
      expect(r.changedPixels).toBe(60);
      expect(r.percent).toBeCloseTo((60 / 8000) * 100, 10);
      expect(r.boxes).toEqual([{ x: 20, y: 30, width: 10, height: 6, pixels: 60 }]);
      // The mask marks exactly the block.
      expect(r.mask[30 * 100 + 20]).toBe(1);
      expect(r.mask[35 * 100 + 29]).toBe(1);
      expect(r.mask[29 * 100 + 20]).toBe(0);
      expect(r.mask[30 * 100 + 30]).toBe(0);
      expect(r.mask.reduce((n, v) => n + v, 0)).toBe(60);
    }
  });

  it("is symmetric: swapping A and B gives the same regions", () => {
    const a = solid(100, 80);
    const b = fill(solid(100, 80), 20, 30, 10, 6, BLACK);
    expect(diffImages(b, a, TOLERANT).boxes).toEqual(diffImages(a, b, TOLERANT).boxes);
  });

  it("reports separate regions as separate boxes, top to bottom", () => {
    const a = solid(120, 120);
    const b = fill(fill(solid(120, 120), 80, 90, 12, 8, BLACK), 10, 10, 6, 6, BLACK);
    const r = diffImages(a, b, TOLERANT);
    expect(r.boxes).toEqual([
      { x: 10, y: 10, width: 6, height: 6, pixels: 36 },
      { x: 80, y: 90, width: 12, height: 8, pixels: 96 },
    ]);
    expect(r.changedPixels).toBe(132);
  });

  it("ignores colour differences below the threshold", () => {
    const a = fill(solid(50, 50), 10, 10, 20, 20, [100, 100, 100]);
    const b = fill(solid(50, 50), 10, 10, 20, 20, [106, 97, 103]);
    expect(diffImages(a, b, STRICT).changedPixels).toBe(0);
    expect(diffImages(a, b, { ...STRICT, threshold: 4 }).changedPixels).toBe(400);
  });

  it("forgives a one-pixel shift of an edge only when the tolerance is on", () => {
    const a = fill(solid(40, 30), 10, 0, 1, 30, BLACK);
    const b = fill(solid(40, 30), 11, 0, 1, 30, BLACK);
    expect(diffImages(a, b, { ...STRICT, shiftTolerance: 1 }).changedPixels).toBe(0);
    const strict = diffImages(a, b, STRICT);
    expect(strict.changedPixels).toBe(60);
    expect(strict.boxes).toEqual([{ x: 10, y: 0, width: 2, height: 30, pixels: 60 }]);
  });

  it("forgives anti-aliased edges that were rendered slightly differently", () => {
    // A black shape whose grey fringe sits one pixel further out in B.
    const a = fill(fill(solid(40, 40), 10, 10, 12, 12, [128, 128, 128]), 11, 11, 10, 10, BLACK);
    const b = fill(fill(solid(40, 40), 10, 10, 12, 12, [170, 170, 170]), 11, 11, 10, 10, BLACK);
    expect(diffImages(a, b, { threshold: 32, shiftTolerance: 0, minRegionPixels: 1 }).changedPixels).toBe(44);
    expect(diffImages(a, b, { threshold: 48, shiftTolerance: 1, minRegionPixels: 1 }).changedPixels).toBe(0);
  });

  it("does not let the shift tolerance hide a real addition", () => {
    // A thin new line has no counterpart in A, however close you look.
    const a = solid(40, 30);
    const b = fill(solid(40, 30), 10, 0, 1, 30, BLACK);
    expect(diffImages(a, b, { ...STRICT, shiftTolerance: 2 }).changedPixels).toBe(30);
  });

  it("drops regions smaller than minRegionPixels", () => {
    const a = solid(64, 64);
    const b = fill(fill(solid(64, 64), 3, 3, 1, 1, BLACK), 40, 40, 4, 4, BLACK);
    const all = diffImages(a, b, STRICT);
    expect(all.changedPixels).toBe(17);
    expect(all.boxes).toHaveLength(2);
    const filtered = diffImages(a, b, { ...STRICT, minRegionPixels: 3 });
    expect(filtered.changedPixels).toBe(16);
    expect(filtered.boxes).toEqual([{ x: 40, y: 40, width: 4, height: 4, pixels: 16 }]);
    expect(filtered.mask[3 * 64 + 3]).toBe(0);
  });

  it("blends transparency onto the background before comparing", () => {
    const a = solid(10, 10);
    const transparent = fill(solid(10, 10), 0, 0, 10, 10, BLACK, 0);
    expect(diffImages(a, transparent, STRICT).changedPixels).toBe(0);
    const half = fill(solid(10, 10), 0, 0, 10, 10, BLACK, 128);
    expect(diffImages(a, half, STRICT).changedPixels).toBe(100);
  });

  it("compares different-sized images on a common canvas", () => {
    const a = solid(10, 10);
    const same = diffImages(a, solid(14, 12), STRICT);
    expect(same.sizeMismatch).toBe(true);
    expect([same.width, same.height]).toEqual([14, 12]);
    expect(same.totalPixels).toBe(168);
    expect(same.mask.length).toBe(168);
    // The extra area is blank in B, so nothing differs.
    expect(same.changedPixels).toBe(0);

    // Content in the area A does not have is a change.
    const extra = diffImages(a, fill(solid(14, 12), 11, 2, 2, 3, BLACK), STRICT);
    expect(extra.changedPixels).toBe(6);
    expect(extra.boxes).toEqual([{ x: 11, y: 2, width: 2, height: 3, pixels: 6 }]);

    // Wider A against taller B: canvas takes the larger of each dimension.
    const mixed = diffImages(fill(solid(20, 5), 18, 0, 2, 2, BLACK), solid(8, 9), STRICT);
    expect([mixed.width, mixed.height, mixed.sizeMismatch]).toEqual([20, 9, true]);
    expect(mixed.boxes).toEqual([{ x: 18, y: 0, width: 2, height: 2, pixels: 4 }]);
    expect(mixed.percent).toBeCloseTo((4 / 180) * 100, 10);
  });

  it("handles empty images and rejects short buffers", () => {
    const empty = diffImages(solid(0, 0), solid(0, 0), STRICT);
    expect(empty).toMatchObject({ changedPixels: 0, totalPixels: 0, percent: 0, boxes: [] });
    expect(() => diffImages({ data: new Uint8ClampedArray(8), width: 4, height: 4 }, solid(4, 4), STRICT)).toThrow(/fewer bytes/);
  });
});

describe("optionsForSensitivity", () => {
  it("gets stricter as sensitivity rises", () => {
    const low = optionsForSensitivity(0);
    const mid = optionsForSensitivity(60);
    const high = optionsForSensitivity(100);
    expect(low.threshold).toBeGreaterThan(mid.threshold);
    expect(mid.threshold).toBeGreaterThan(high.threshold);
    expect(low.shiftTolerance).toBeGreaterThanOrEqual(mid.shiftTolerance);
    expect(mid.shiftTolerance).toBeGreaterThan(high.shiftTolerance);
    expect(high.shiftTolerance).toBe(0);
    expect(low.minRegionPixels).toBeGreaterThan(high.minRegionPixels);
    expect(high.minRegionPixels).toBe(1);
  });

  it("clamps out-of-range and non-numeric input", () => {
    expect(optionsForSensitivity(-50)).toEqual(optionsForSensitivity(0));
    expect(optionsForSensitivity(500)).toEqual(optionsForSensitivity(100));
    expect(optionsForSensitivity(Number.NaN)).toEqual(optionsForSensitivity(60));
  });

  it("changes what is reported for the same pair of images", () => {
    // A faint grey block (30 levels off white) plus a one-pixel speck.
    const a = solid(80, 80);
    const b = fill(fill(solid(80, 80), 20, 20, 10, 10, [225, 225, 225]), 60, 60, 1, 1, BLACK);
    const low = diffImages(a, b, optionsForSensitivity(20));
    const mid = diffImages(a, b, optionsForSensitivity(70));
    const high = diffImages(a, b, optionsForSensitivity(100));
    expect(low.changedPixels).toBe(0);
    expect(mid.changedPixels).toBe(100);
    expect(mid.boxes).toEqual([{ x: 20, y: 20, width: 10, height: 10, pixels: 100 }]);
    expect(high.changedPixels).toBe(101);
    expect(high.boxes).toHaveLength(2);
  });
});

describe("renderDiffOverlay", () => {
  it("paints changed pixels and leaves the rest transparent", () => {
    const r = diffImages(solid(6, 4), fill(solid(6, 4), 2, 1, 2, 2, BLACK), STRICT);
    const overlay = renderDiffOverlay(r.mask, r.width, r.height, [255, 0, 0, 200]);
    expect(overlay.length).toBe(6 * 4 * 4);
    const at = (x: number, y: number) => Array.from(overlay.slice((y * 6 + x) * 4, (y * 6 + x) * 4 + 4));
    expect(at(2, 1)).toEqual([255, 0, 0, 200]);
    expect(at(3, 2)).toEqual([255, 0, 0, 200]);
    expect(at(0, 0)).toEqual([0, 0, 0, 0]);
    expect(at(4, 1)).toEqual([0, 0, 0, 0]);
  });
});
