import { describe, expect, it } from "vitest";
import { DEFAULT_LAYER, hitLayer, layoutLayer, type TextLayer } from "./text-core";

const measure = (t: string) => t.length * 10;
const layer = (over: Partial<TextLayer> = {}): TextLayer => ({ ...DEFAULT_LAYER, id: 1, ...over });

describe("text layout", () => {
  it("sizes text from the shorter side and centres the block", () => {
    const lay = layoutLayer(layer({ text: "Hello", size: 10, x: 0.5, y: 0.25 }), 2000, 1000, measure);
    expect(lay.px).toBe(100);
    expect(lay.cx).toBe(1000);
    expect(lay.cy).toBe(250);
    expect(lay.lines).toEqual([{ text: "Hello", x: 0, y: 0 }]);
    expect(lay.box).toMatchObject({ x: -25, w: 50, y: -60, h: 120 });
  });

  it("aligns lines and adds box padding", () => {
    const lay = layoutLayer(layer({ text: "ab\nabcd", size: 10, align: "left", box: true, boxPadding: 50, lineHeight: 1 }), 1000, 1000, measure);
    expect(lay.lines.map((l) => l.x)).toEqual([-20, -20]);
    expect(lay.lines.map((l) => l.y)).toEqual([-50, 50]);
    expect(lay.box).toMatchObject({ x: -70, y: -150, w: 140, h: 300 });
    expect(lay.textAlign).toBe("left");
  });

  it("uppercases when asked", () => {
    const lay = layoutLayer(layer({ text: "hi", uppercase: true }), 100, 100, measure);
    expect(lay.lines[0].text).toBe("HI");
  });

  it("hit-tests rotated layers", () => {
    const lay = layoutLayer(layer({ text: "abcdefghij", size: 10, rotation: 90 }), 1000, 1000, measure);
    // 100 px wide, 120 px tall box, rotated 90° around (500, 500).
    expect(hitLayer(lay, 500, 545)).toBe(true);
    expect(hitLayer(lay, 545, 500)).toBe(true);
    expect(hitLayer(lay, 570, 500)).toBe(false);
    expect(hitLayer(lay, 570, 500, 20)).toBe(true);
  });
});
