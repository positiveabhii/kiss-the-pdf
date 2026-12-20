import { describe, expect, it } from "vitest";
import { editedName, fitInside, hexToRgb, rgbToHexString, rgba, sizeProblem } from "./edit-core";

describe("edit-core", () => {
  it("fits without scaling up", () => {
    expect(fitInside(4000, 3000, 1000, 1000)).toEqual({ width: 1000, height: 750, scale: 0.25 });
    expect(fitInside(300, 200, 1000, 1000)).toEqual({ width: 300, height: 200, scale: 1 });
  });

  it("names outputs and keeps them unique", () => {
    const taken = new Set<string>();
    expect(editedName("Holiday.JPG", "edited", "image/png")).toBe("Holiday-edited.png");
    expect(editedName("a/b:c.png", "x", "image/jpeg")).toBe("a-b-c-x.jpg");
    expect(editedName("cat.png", "watermarked", "image/webp", taken)).toBe("cat-watermarked.webp");
    expect(editedName("cat.jpg", "watermarked", "image/webp", taken)).toBe("cat-watermarked-2.webp");
  });

  it("reports sizes a browser can't draw", () => {
    expect(sizeProblem(4000, 3000)).toBe("");
    expect(sizeProblem(20000, 100)).toMatch(/16384 px/);
    expect(sizeProblem(15000, 15000)).toMatch(/megapixels/);
  });

  it("converts colours", () => {
    expect(hexToRgb("#ff8800")).toEqual([255, 136, 0]);
    expect(hexToRgb("#abc")).toEqual([170, 187, 204]);
    expect(hexToRgb("nope")).toEqual([0, 0, 0]);
    expect(rgbToHexString(255, 136, 0)).toBe("#ff8800");
    expect(rgba("#000000", 0.5)).toBe("rgba(0, 0, 0, 0.5)");
  });
});
