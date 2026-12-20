import { describe, expect, it } from "vitest";
import { defaultBorder, layoutBorder } from "./border-core";

const base = { ...defaultBorder(1000, 500), border: 10, padding: 20, radius: 40, shadow: false, margin: 0, square: false };

describe("border layout", () => {
  it("adds border and padding on every side", () => {
    const l = layoutBorder(1000, 500, base);
    expect(l.width).toBe(1060);
    expect(l.height).toBe(560);
    expect(l.frame).toEqual({ x: 0, y: 0, w: 1060, h: 560, r: 40 });
    expect(l.mat).toEqual({ x: 10, y: 10, w: 1040, h: 540, r: 30 });
    expect(l.image).toEqual({ x: 30, y: 30, w: 1000, h: 500, r: 10 });
  });

  it("makes room for a shadow and an outer margin", () => {
    const l = layoutBorder(1000, 500, { ...base, shadow: true, shadowSize: 20, margin: 5 });
    // shadow room = ceil(20 × 1.5 + 7) = 37, plus 5 margin
    expect(l.shadow).toEqual({ blur: 20, offsetY: 7 });
    expect(l.frame.x).toBe(42);
    expect(l.width).toBe(1060 + 84);
  });

  it("fits the frame on a square canvas", () => {
    const l = layoutBorder(1000, 500, { ...base, square: true });
    expect(l.width).toBe(1060);
    expect(l.height).toBe(1060);
    expect(l.frame.y).toBe(250);
  });

  it("caps the radius at a pill and ignores bad input", () => {
    const l = layoutBorder(400, 200, { ...base, border: -5, padding: NaN, radius: 9999 });
    expect(l.frame).toMatchObject({ w: 400, h: 200, r: 100 });
    expect(l.image.r).toBe(100);
  });

  it("round mode starts with no border and a radius", () => {
    const d = defaultBorder(1000, 800, true);
    expect(d.border).toBe(0);
    expect(d.radius).toBe(64);
    expect(d.transparent).toBe(true);
  });
});
