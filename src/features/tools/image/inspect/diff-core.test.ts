import { describe, expect, it } from "vitest";
import { DIFF_COLORS, diffRasters, fitInside, toleranceToDelta, type Raster } from "./diff-core";

/** A w × h raster filled with one RGBA colour. */
function solid(width: number, height: number, rgba: [number, number, number, number]): Raster {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < data.length; i += 4) data.set(rgba, i);
  return { data, width, height };
}
const setPx = (r: Raster, x: number, y: number, rgba: [number, number, number, number]) => r.data.set(rgba, (y * r.width + x) * 4);
const px = (m: Uint8ClampedArray, w: number, x: number, y: number) => [...m.slice((y * w + x) * 4, (y * w + x) * 4 + 3)];

describe("diffRasters", () => {
  it("finds no change between identical images", () => {
    const a = solid(4, 3, [10, 20, 30, 255]);
    const r = diffRasters(a, solid(4, 3, [10, 20, 30, 255]), 0);
    expect(r).toMatchObject({ width: 4, height: 3, changed: 0, outside: 0, total: 12, ratio: 0, box: null, maxDelta: 0 });
  });

  it("counts changed pixels and boxes them", () => {
    const a = solid(10, 10, [255, 255, 255, 255]);
    const b = solid(10, 10, [255, 255, 255, 255]);
    setPx(b, 2, 3, [0, 0, 0, 255]);
    setPx(b, 6, 7, [250, 255, 255, 255]);
    const strict = diffRasters(a, b, 0);
    expect(strict.changed).toBe(2);
    expect(strict.ratio).toBeCloseTo(0.02);
    expect(strict.box).toEqual({ x: 2, y: 3, w: 5, h: 5 });
    expect(strict.maxDelta).toBe(255);
    expect(px(strict.map, 10, 2, 3)).toEqual([...DIFF_COLORS.changed]);

    // A 5-level difference is ignored once tolerance is at least 5.
    const loose = diffRasters(a, b, 5);
    expect(loose.changed).toBe(1);
    expect(loose.box).toEqual({ x: 2, y: 3, w: 1, h: 1 });
  });

  it("treats fully transparent pixels as equal whatever their colour", () => {
    const a = solid(2, 2, [255, 0, 0, 0]);
    const b = solid(2, 2, [0, 0, 255, 0]);
    expect(diffRasters(a, b, 0).changed).toBe(0);
    // A change in transparency itself counts, even where it looks the same on white.
    expect(diffRasters(a, solid(2, 2, [255, 255, 255, 255]), 0).changed).toBe(4);
    expect(diffRasters(a, solid(2, 2, [0, 0, 0, 255]), 0).changed).toBe(4);
  });

  it("aligns different sizes top-left and counts the uncovered area", () => {
    const a = solid(4, 2, [0, 0, 0, 255]);
    const b = solid(2, 3, [0, 0, 0, 255]);
    const r = diffRasters(a, b, 0);
    expect(r.width).toBe(4);
    expect(r.height).toBe(3);
    expect(r.total).toBe(12);
    // Covered by both: 2 × 2. Everything else (8 px) is outside one image.
    expect(r.changed).toBe(0);
    expect(r.outside).toBe(8);
    expect(r.ratio).toBeCloseTo(8 / 12);
    expect(px(r.map, 4, 3, 0)).toEqual([...DIFF_COLORS.outside]);
    expect(r.box).toEqual({ x: 0, y: 0, w: 4, h: 3 });
  });
});

describe("helpers", () => {
  it("maps tolerance percent to a channel delta", () => {
    expect(toleranceToDelta(0)).toBe(0);
    expect(toleranceToDelta(10)).toBe(26);
    expect(toleranceToDelta(100)).toBe(255);
    expect(toleranceToDelta(150)).toBe(255);
  });

  it("fits inside a box without enlarging", () => {
    expect(fitInside(4000, 2000, 1000)).toEqual({ width: 1000, height: 500 });
    expect(fitInside(300, 200, 1000)).toEqual({ width: 300, height: 200 });
  });
});
