import { describe, expect, it } from "vitest";
import { extractSignature, padBox, paperLevels, type Pixels } from "./img-signature";

/** A w×h grey "paper" with a dark rectangle of ink. */
function page(w: number, h: number, paper: number, ink: { x: number; y: number; w: number; h: number; v: number }): Pixels {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const inside = x >= ink.x && x < ink.x + ink.w && y >= ink.y && y < ink.y + ink.h;
      const v = inside ? ink.v : paper;
      data.set([v, v, v, 255], (y * w + x) * 4);
    }
  }
  return { data, width: w, height: h };
}

const opts = { threshold: 20, softness: 10, evenLighting: false, ink: { r: 0, g: 0, b: 255 }, smooth: false };

describe("extractSignature", () => {
  it("makes paper transparent, ink opaque and recoloured, and finds the box", () => {
    const px = page(40, 20, 230, { x: 10, y: 5, w: 12, h: 4, v: 30 });
    const { pixels, box } = extractSignature(px, opts);
    expect(box).toEqual({ x: 10, y: 5, w: 12, h: 4 });
    const at = (x: number, y: number) => Array.from(pixels.data.slice((y * 40 + x) * 4, (y * 40 + x) * 4 + 4));
    expect(at(0, 0)[3]).toBe(0);
    expect(at(12, 6)).toEqual([0, 0, 255, 255]);
  });
  it("keeps original colours when no ink colour is set", () => {
    const px = page(10, 10, 240, { x: 2, y: 2, w: 2, h: 2, v: 50 });
    const { pixels } = extractSignature(px, { ...opts, ink: null });
    expect(Array.from(pixels.data.slice((2 * 10 + 2) * 4, (2 * 10 + 2) * 4 + 4))).toEqual([50, 50, 50, 255]);
  });
  it("faint marks below the threshold are dropped", () => {
    const px = page(10, 10, 200, { x: 0, y: 0, w: 3, h: 3, v: 190 });
    expect(extractSignature(px, opts).box).toBeNull();
  });
  it("soft edges give partial alpha", () => {
    // paper 200: start = 40 darker, soft = 20 → value 150 (50 darker) is half opaque.
    const px = page(10, 10, 200, { x: 0, y: 0, w: 1, h: 1, v: 150 });
    expect(extractSignature(px, opts).pixels.data[3]).toBe(128);
  });
  it("local paper levels follow uneven lighting", () => {
    const w = 120;
    const data = new Uint8ClampedArray(w * 10 * 4);
    for (let i = 0; i < w * 10; i++) {
      const v = 120 + Math.round(((i % w) / w) * 120); // dark left, bright right
      data.set([v, v, v, 255], i * 4);
    }
    const levels = paperLevels({ data, width: w, height: 10 }, true);
    expect(levels[0]).toBeLessThan(150);
    expect(levels[w - 1]).toBeGreaterThan(210);
    const global = extractSignature({ data, width: w, height: 10 }, opts).box;
    const local = extractSignature({ data, width: w, height: 10 }, { ...opts, evenLighting: true }).box;
    expect(global).not.toBeNull(); // the shadowed left side is mistaken for ink
    expect(local).toBeNull();
  });
});

describe("padBox", () => {
  it("adds a margin and clamps", () => {
    expect(padBox({ x: 2, y: 3, w: 10, h: 5 }, 4, 14, 20)).toEqual({ x: 0, y: 0, w: 14, h: 12 });
  });
});
