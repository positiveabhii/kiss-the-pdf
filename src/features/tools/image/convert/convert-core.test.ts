import { describe, expect, it } from "vitest";
import {
  MIN_CROP,
  applyRatio,
  clampRect,
  dragHandle,
  formatLabel,
  initialCrop,
  isQuarterTurn,
  moveRect,
  normalizeAngle,
  outName,
  planResize,
  rotatedSize,
  type ResizeSpec,
} from "./convert-core";

const spec = (s: Partial<ResizeSpec>): ResizeSpec => ({ mode: "pixels", width: 0, height: 0, lock: true, percent: 100, longest: 0, allowUpscale: false, ...s });

describe("outName", () => {
  it("adds a suffix and the new extension, and keeps names unique", () => {
    const taken = new Set<string>();
    expect(outName("Holiday photo.PNG", "1200x800", "jpg", taken)).toBe("Holiday photo-1200x800.jpg");
    expect(outName("Holiday photo.png", "1200x800", "jpg", taken)).toBe("Holiday photo-1200x800-2.jpg");
    expect(outName("a.webp", "", "png", taken)).toBe("a.png");
    expect(outName("a.png", "", "png", taken)).toBe("a-2.png");
    expect(outName("we:ird?.jpg", "", "jpg", taken)).toBe("we-ird-.jpg");
    expect(outName(".jpg", "", "jpg", taken)).toBe("image.jpg");
  });
});

describe("planResize", () => {
  it("fits inside the box when the ratio is locked", () => {
    expect(planResize(4000, 3000, spec({ width: 1920, height: 1080 }))).toEqual({ width: 1440, height: 1080, wantsUpscale: false, held: false });
  });
  it("fills the missing side from the aspect ratio", () => {
    expect(planResize(4000, 3000, spec({ width: 1000 }))).toMatchObject({ width: 1000, height: 750 });
    expect(planResize(4000, 3000, spec({ height: 600 }))).toMatchObject({ width: 800, height: 600 });
  });
  it("stretches to the exact size when unlocked", () => {
    expect(planResize(4000, 3000, spec({ width: 1000, height: 1000, lock: false }))).toMatchObject({ width: 1000, height: 1000 });
  });
  it("scales by percentage and by longest side", () => {
    expect(planResize(1001, 500, spec({ mode: "percent", percent: 50 }))).toMatchObject({ width: 501, height: 250 });
    expect(planResize(3000, 4000, spec({ mode: "longest", longest: 1600 }))).toMatchObject({ width: 1200, height: 1600 });
  });
  it("never enlarges silently", () => {
    expect(planResize(800, 600, spec({ mode: "longest", longest: 1600 }))).toEqual({ width: 800, height: 600, wantsUpscale: true, held: true });
    expect(planResize(800, 600, spec({ width: 1000, height: 400, lock: false }))).toMatchObject({ width: 800, height: 400, held: true });
    expect(planResize(800, 600, spec({ mode: "percent", percent: 200, allowUpscale: true }))).toEqual({ width: 1600, height: 1200, wantsUpscale: true, held: false });
  });
  it("never goes below 1 px", () => {
    expect(planResize(100, 3, spec({ mode: "percent", percent: 1 }))).toMatchObject({ width: 1, height: 1 });
  });
});

describe("crop geometry", () => {
  it("starts with the largest centred box of the ratio", () => {
    expect(initialCrop(1600, 900, 1)).toEqual({ x: 350, y: 0, w: 900, h: 900 });
    expect(initialCrop(1000, 1000, 16 / 9)).toEqual({ x: 0, y: 219, w: 1000, h: 563 });
    expect(initialCrop(1000, 500, null)).toEqual({ x: 100, y: 50, w: 800, h: 400 });
  });

  it("clamps and moves inside the image", () => {
    expect(clampRect({ x: -10, y: 950, w: 200, h: 100 }, 1000, 1000)).toEqual({ x: 0, y: 900, w: 200, h: 100 });
    expect(clampRect({ x: 0, y: 0, w: 5000, h: 2 }, 1000, 1000)).toEqual({ x: 0, y: 0, w: 1000, h: MIN_CROP });
    expect(moveRect({ x: 10, y: 10, w: 100, h: 100 }, 1000, -50, 500, 500)).toEqual({ x: 400, y: 0, w: 100, h: 100 });
  });

  it("applies a ratio around the centre", () => {
    const r = applyRatio({ x: 100, y: 100, w: 400, h: 100 }, 1, 1000, 1000);
    expect(r.w).toBe(r.h);
    expect(r.x + r.w / 2).toBeCloseTo(300, 0);
    expect(r.y + r.h / 2).toBeCloseTo(150, 0);
  });

  it("drags free handles with the opposite edge fixed", () => {
    const start = { x: 100, y: 100, w: 200, h: 200 };
    expect(dragHandle(start, "se", 50, 20, null, 1000, 1000)).toEqual({ x: 100, y: 100, w: 250, h: 220 });
    expect(dragHandle(start, "nw", -150, -150, null, 1000, 1000)).toEqual({ x: 0, y: 0, w: 300, h: 300 });
    expect(dragHandle(start, "e", -500, 0, null, 1000, 1000)).toEqual({ x: 100, y: 100, w: MIN_CROP, h: 200 });
    expect(dragHandle(start, "s", 0, 5000, null, 1000, 400)).toEqual({ x: 100, y: 100, w: 200, h: 300 });
  });

  it("keeps the ratio on corners and edges", () => {
    const start = { x: 100, y: 100, w: 160, h: 90 };
    const se = dragHandle(start, "se", 160, 0, 16 / 9, 1000, 1000);
    expect(se).toEqual({ x: 100, y: 100, w: 320, h: 180 });
    const nw = dragHandle(start, "nw", -1000, -1000, 16 / 9, 1000, 1000);
    expect(nw).toEqual({ x: 0, y: 44, w: 260, h: 146 }); // stopped by the left edge, bottom-right corner fixed
    const e = dragHandle(start, "e", 80, 0, 16 / 9, 1000, 1000);
    expect(e.w).toBe(240);
    expect(e.h).toBe(135);
    expect(Math.abs(e.y + e.h / 2 - 145)).toBeLessThanOrEqual(1);
    const s = dragHandle({ x: 0, y: 0, w: 100, h: 100 }, "s", 0, 2000, 1, 300, 1000);
    // The centre at x = 50 leaves room for 100 px of width only, so a 1:1 box stops at 100 × 100.
    expect(s).toEqual({ x: 0, y: 0, w: 100, h: 100 });
  });
});

describe("rotation", () => {
  it("normalises angles", () => {
    expect(normalizeAngle(270)).toBe(-90);
    expect(normalizeAngle(-180)).toBe(180);
    expect(normalizeAngle(450)).toBe(90);
    expect(isQuarterTurn(-270)).toBe(true);
    expect(isQuarterTurn(45)).toBe(false);
  });

  it("swaps sides on quarter turns exactly", () => {
    expect(rotatedSize(400, 300, 90, "expand")).toEqual({ width: 300, height: 400 });
    expect(rotatedSize(400, 300, 180, "fill")).toEqual({ width: 400, height: 300 });
    expect(rotatedSize(400, 300, -270, "keep")).toEqual({ width: 300, height: 400 });
  });

  it("expands, keeps or crops for other angles", () => {
    // 45°: bounding box side = (w + h) / √2.
    expect(rotatedSize(400, 300, 45, "expand")).toEqual({ width: 495, height: 495 });
    expect(rotatedSize(400, 300, 45, "keep")).toEqual({ width: 400, height: 300 });
    // Square at 45°: the inscribed square is side / √2.
    expect(rotatedSize(1000, 1000, 45, "fill")).toEqual({ width: 707, height: 707 });
    const f = rotatedSize(400, 300, 10, "fill");
    expect(f.width / f.height).toBeCloseTo(4 / 3, 1);
    expect(f.width).toBeLessThan(400);
  });
});

describe("formatLabel", () => {
  it("names formats as people do", () => {
    expect(formatLabel("image/jpeg")).toBe("JPG");
    expect(formatLabel("image/webp")).toBe("WebP");
    expect(formatLabel("image/avif")).toBe("AVIF");
    expect(formatLabel("")).toBe("Image");
  });
});
