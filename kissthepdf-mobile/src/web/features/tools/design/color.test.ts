// Copied from kissthepdf-web/src/features/tools/design/color.test.ts by scripts/sync-from-web.mjs (source sha256 e5c83b4d419b).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import {
  contrastRatio,
  formatCmyk,
  formatHsl,
  formatOklch,
  formatRgb,
  nearestName,
  oklchToRgb,
  parseColor,
  rgbToCmyk,
  rgbToHex,
  rgbToHsl,
  rgbToHsv,
  rgbToOklch,
} from "./color";

const hex = (s: string) => rgbToHex(parseColor(s)!);

describe("parseColor", () => {
  it("reads hex in every length, with or without #", () => {
    expect(parseColor("#f00")).toEqual({ r: 255, g: 0, b: 0 });
    expect(parseColor("5b3df5")).toEqual({ r: 91, g: 61, b: 245 });
    expect(parseColor("#ff000080")).toEqual({ r: 255, g: 0, b: 0, a: 0.502 });
    expect(parseColor("#f008")?.a).toBeCloseTo(0.533, 2);
  });
  it("reads functional notations", () => {
    expect(hex("rgb(91, 61, 245)")).toBe("#5b3df5");
    expect(hex("rgb(91 61 245)")).toBe("#5b3df5");
    expect(hex("rgba(255,0,0,.5)")).toBe("#ff000080");
    expect(hex("hsl(0, 100%, 50%)")).toBe("#ff0000");
    expect(hex("hsl(120deg 100% 25%)")).toBe("#008000");
    expect(hex("hsv(240, 100%, 100%)")).toBe("#0000ff");
    expect(hex("hwb(0 0% 0%)")).toBe("#ff0000");
    expect(hex("cmyk(0%, 100%, 100%, 0%)")).toBe("#ff0000");
    expect(hex("cmyk(0, 1, 1, 0)")).toBe("#ff0000");
    expect(hex("oklch(62.8% 0.2577 29.23)")).toBe("#ff0000");
    expect(hex("255, 128, 0")).toBe("#ff8000");
  });
  it("reads CSS names and rejects junk", () => {
    expect(hex("RebeccaPurple")).toBe("#663399");
    expect(parseColor("transparent")?.a).toBe(0);
    expect(parseColor("not a colour")).toBeNull();
    expect(parseColor("#12345")).toBeNull();
    expect(parseColor("")).toBeNull();
  });
});

describe("conversions", () => {
  const violet = parseColor("#5b3df5")!;
  it("HSL and HSV", () => {
    const hsl = rgbToHsl(violet);
    expect(Math.round(hsl.h)).toBe(250);
    expect(Math.round(hsl.s)).toBe(90);
    expect(Math.round(hsl.l)).toBe(60);
    expect(formatHsl({ r: 255, g: 255, b: 255 })).toBe("hsl(0, 0%, 100%)");
    const hsv = rgbToHsv({ r: 255, g: 0, b: 0 });
    expect(hsv).toEqual({ h: 0, s: 100, v: 100 });
  });
  it("OKLCH matches the CSS Color 4 reference values", () => {
    const red = rgbToOklch({ r: 255, g: 0, b: 0 });
    expect(red.l).toBeCloseTo(0.628, 3);
    expect(red.c).toBeCloseTo(0.2577, 3);
    expect(red.h).toBeCloseTo(29.23, 1);
    expect(formatOklch({ r: 255, g: 255, b: 255 })).toBe("oklch(100% 0 0)");
  });
  it("maps out-of-gamut OKLCH into sRGB", () => {
    const c = oklchToRgb({ l: 0.7, c: 0.4, h: 150 });
    for (const v of [c.r, c.g, c.b]) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(255);
    }
  });
  it("CMYK", () => {
    expect(rgbToCmyk({ r: 0, g: 0, b: 0 })).toEqual({ c: 0, m: 0, y: 0, k: 100 });
    expect(formatCmyk(violet)).toBe("cmyk(63%, 75%, 0%, 4%)");
  });
  it("formats rgba with alpha", () => {
    expect(formatRgb({ r: 1, g: 2, b: 3, a: 0.5 })).toBe("rgba(1, 2, 3, 0.5)");
  });
});

describe("contrast and names", () => {
  it("WCAG contrast ratio", () => {
    expect(contrastRatio({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 })).toBeCloseTo(21, 5);
    expect(contrastRatio({ r: 118, g: 118, b: 118 }, { r: 255, g: 255, b: 255 })).toBeCloseTo(4.54, 2);
    expect(contrastRatio({ r: 255, g: 0, b: 0 }, { r: 255, g: 0, b: 0 })).toBe(1);
  });
  it("nearest CSS name", () => {
    expect(nearestName(parseColor("#ff6347")!)).toMatchObject({ name: "tomato", exact: true });
    expect(nearestName(parseColor("#fe6448")!)).toMatchObject({ name: "tomato", exact: false });
    expect(nearestName(parseColor("#808080")!).name).toBe("gray");
  });
});
