// Copied from kissthepdf-web/src/features/tools/secure/image-redact.test.ts by scripts/sync-from-web.mjs (source sha256 4bc9b616de87).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { blackBox, blockSize, clampRect, nudge, pixelate, rectFromPoints, redactedName } from "./image-redact";

function img(w: number, h: number, fill: (x: number, y: number) => number) {
  const d = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      d[i] = d[i + 1] = d[i + 2] = fill(x, y);
      d[i + 3] = 255;
    }
  return d;
}

describe("geometry", () => {
  it("builds rects from any drag direction and clamps to the image", () => {
    expect(rectFromPoints(50, 40, 10, 10, 100, 100)).toEqual({ x: 10, y: 10, w: 40, h: 30 });
    expect(rectFromPoints(-20, -5, 300, 30, 100, 100)).toEqual({ x: 0, y: 0, w: 100, h: 30 });
  });
  it("clamps and nudges", () => {
    expect(clampRect({ x: 95, y: 95, w: 20, h: 20 }, 100, 100)).toEqual({ x: 80, y: 80, w: 20, h: 20 });
    expect(nudge({ x: 0, y: 0, w: 10, h: 10 }, "ArrowLeft", 5, false, 100, 100)).toEqual({ x: 0, y: 0, w: 10, h: 10 });
    expect(nudge({ x: 0, y: 0, w: 10, h: 10 }, "ArrowRight", 5, false, 100, 100)).toEqual({ x: 5, y: 0, w: 10, h: 10 });
    expect(nudge({ x: 0, y: 0, w: 10, h: 10 }, "ArrowDown", 5, true, 100, 100)).toEqual({ x: 0, y: 0, w: 10, h: 15 });
    expect(nudge({ x: 0, y: 0, w: 10, h: 10 }, "a", 5, true, 100, 100)).toBeNull();
  });
  it("uses coarse blocks", () => {
    expect(blockSize({ x: 0, y: 0, w: 20, h: 20 })).toBe(16);
    expect(blockSize({ x: 0, y: 0, w: 600, h: 120 })).toBe(30);
  });
});

describe("pixel operations", () => {
  it("pixelate replaces each block with its average and leaves the rest alone", () => {
    const d = img(4, 2, (x) => (x < 2 ? (x === 0 ? 0 : 100) : 200));
    pixelate(d, 4, 2, { x: 0, y: 0, w: 2, h: 2 }, 2);
    expect([d[0], d[4], d[16], d[20]]).toEqual([50, 50, 50, 50]);
    expect(d[8]).toBe(200);
  });
  it("pixelate removes a fine pattern entirely when the block covers it", () => {
    const d = img(12, 12, (x, y) => ((x + y) % 2 ? 255 : 0));
    pixelate(d, 12, 12, { x: 0, y: 0, w: 12, h: 12 }, 12);
    const values = new Set<number>();
    for (let i = 0; i < d.length; i += 4) values.add(d[i]);
    expect([...values]).toEqual([128]);
  });
  it("black box is opaque black inside the rect only", () => {
    const d = img(3, 1, () => 77);
    blackBox(d, 3, 1, { x: 1, y: 0, w: 1, h: 1 });
    expect(Array.from(d.slice(4, 8))).toEqual([0, 0, 0, 255]);
    expect(d[0]).toBe(77);
    expect(d[8]).toBe(77);
  });
  it("names output files", () => {
    expect(redactedName("Screen Shot.png", "jpg")).toBe("Screen Shot-redacted.jpg");
  });
});
