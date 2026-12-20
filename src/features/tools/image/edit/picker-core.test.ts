import { describe, expect, it } from "vitest";
import type { Pixels } from "./edit-core";
import { asCssVariables, clampPx, formats, inkOn, sampleAt } from "./picker-core";

const grid = (w: number, h: number, f: (x: number, y: number) => [number, number, number, number]): Pixels => {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) data.set(f(x, y), (y * w + x) * 4);
  return { data, width: w, height: h };
};

describe("colour picker", () => {
  it("reads one exact pixel", () => {
    const p = grid(3, 3, (x, y) => [x * 100, y * 100, 7, 255]);
    expect(sampleAt(p, 2, 1)).toEqual({ r: 200, g: 100, b: 7, a: 1 });
  });

  it("averages a square, clipped at the edge, weighted by alpha", () => {
    const p = grid(3, 3, (x) => (x === 0 ? [0, 0, 0, 0] : [200, 100, 50, 255]));
    expect(sampleAt(p, 1, 1, 3)).toEqual({ r: 200, g: 100, b: 50, a: 0.67 });
    expect(sampleAt(p, 2, 2, 5)).toEqual({ r: 200, g: 100, b: 50, a: 0.67 });
    expect(sampleAt(p, 0, 0, 1)).toEqual({ r: 0, g: 0, b: 0, a: 0 });
  });

  it("formats HEX, RGB and HSL", () => {
    expect(formats({ r: 255, g: 136, b: 0, a: 1 })).toEqual({ hex: "#ff8800", rgb: "rgb(255, 136, 0)", hsl: "hsl(32, 100%, 50%)" });
    expect(formats({ r: 0, g: 0, b: 255, a: 0.5 }).rgb).toBe("rgba(0, 0, 255, 0.5)");
  });

  it("picks readable ink and exports CSS variables", () => {
    expect(inkOn({ r: 255, g: 255, b: 255, a: 1 })).toBe("#111111");
    expect(inkOn({ r: 10, g: 10, b: 60, a: 1 })).toBe("#ffffff");
    expect(asCssVariables([{ r: 255, g: 0, b: 0, a: 1 }])).toBe(":root {\n  --color-1: #ff0000;\n}");
    expect(clampPx(-3, 10)).toBe(0);
    expect(clampPx(10.7, 10)).toBe(9);
  });
});
