import { describe, expect, it } from "vitest";
import type { Pixels } from "./edit-core";
import { colourDistance, edgeColour, keepFactor, opaqueBounds, removeBackground, type RemoveOptions } from "./background-core";

const px = (rows: string[], palette: Record<string, [number, number, number, number]>): Pixels => {
  const h = rows.length;
  const w = rows[0].length;
  const data = new Uint8ClampedArray(w * h * 4);
  rows.forEach((row, y) => [...row].forEach((ch, x) => data.set(palette[ch], (y * w + x) * 4)));
  return { data, width: w, height: h };
};
const alpha = (p: Pixels) => Array.from({ length: p.height }, (_, y) => Array.from({ length: p.width }, (_, x) => (p.data[(y * p.width + x) * 4 + 3] === 0 ? "." : p.data[(y * p.width + x) * 4 + 3] === 255 ? "#" : "~")).join(""));

const PAL: Record<string, [number, number, number, number]> = { w: [255, 255, 255, 255], k: [0, 0, 0, 255], o: [250, 250, 250, 255], g: [128, 128, 128, 255] };
const opts = (o: Partial<RemoveOptions> = {}): RemoveOptions => ({ color: [255, 255, 255], tolerance: 10, feather: 0, mode: "edges", cleanEdges: false, ...o });

// A black ring with white inside it, on a white background.
const RING = ["wwwwwww", "wkkkkkw", "wkwwwkw", "wkwwwkw", "wkkkkkw", "wwwwwww"];

describe("remove background", () => {
  it("measures distance on a 0–100 scale", () => {
    expect(colourDistance(255, 255, 255, [255, 255, 255])).toBe(0);
    expect(colourDistance(0, 0, 0, [255, 255, 255])).toBeCloseTo(100);
    expect(keepFactor(5, 10, 10)).toBe(0);
    expect(keepFactor(15, 10, 10)).toBe(0.5);
    expect(keepFactor(25, 10, 10)).toBe(1);
  });

  it("edges mode keeps white enclosed by the subject", () => {
    const p = px(RING, PAL);
    const n = removeBackground(p, opts());
    expect(alpha(p)).toEqual([".......", ".#####.", ".#####.", ".#####.", ".#####.", "......."]);
    expect(n).toBe(42 - 20);
  });

  it("everywhere mode also clears enclosed white", () => {
    const p = px(RING, PAL);
    removeBackground(p, opts({ mode: "all" }));
    expect(alpha(p)).toEqual([".......", ".#####.", ".#...#.", ".#...#.", ".#####.", "......."]);
  });

  it("tolerance catches near-white; feather fades the band but doesn't spread", () => {
    const p = px(["owwg", "wwwg"], PAL);
    removeBackground(p, opts({ tolerance: 2, feather: 60 }));
    expect(alpha(p)).toEqual(["...~", "...~"]);
  });

  it("clean edges removes the background tint from soft pixels", () => {
    // 50% black over white = 128 grey; at half opacity the subject colour is black again.
    const p = px(["wg"], PAL);
    removeBackground(p, opts({ tolerance: 0, feather: 100, cleanEdges: true, mode: "all" }));
    const i = 4;
    const a = p.data[i + 3] / 255;
    expect(a).toBeGreaterThan(0.4);
    expect(a).toBeLessThan(0.6);
    expect(p.data[i]).toBeLessThan(40);
  });

  it("detects the border colour and the remaining bounds", () => {
    const p = px(["gggg", "gkkg", "gggg"], PAL);
    expect(edgeColour(p)).toEqual([128, 128, 128]);
    removeBackground(p, opts({ color: [128, 128, 128] }));
    expect(opaqueBounds(p)).toEqual({ x: 1, y: 1, w: 2, h: 1 });
    const empty = px(["ww"], PAL);
    removeBackground(empty, opts());
    expect(opaqueBounds(empty)).toBeNull();
  });
});
