import { describe, expect, it } from "vitest";
import { contrastRatio, parseColor, rgbToHex, rgbToOklch } from "./color";
import { colorScale, harmony, parseColorList, randomColor, scaleToTailwindV3, tintsAndShades, toCssVars, toJson, toTailwindV4 } from "./color-palette";
import { confusedPairs, dominantColors, nearestPassing, simulate, simulatePixels, wcagChecks } from "./color-vision";
import { seeded } from "./canvas";

const c = (s: string) => parseColor(s)!;
const hex = (x: { r: number; g: number; b: number }) => rgbToHex(x, false);

describe("harmony", () => {
  it("rotates hue on the HSL wheel", () => {
    expect(harmony(c("#ff0000"), "complementary").map(hex)).toEqual(["#ff0000", "#00ffff"]);
    expect(harmony(c("#ff0000"), "triadic").map(hex)).toEqual(["#ff0000", "#00ff00", "#0000ff"]);
    expect(harmony(c("#ff0000"), "square").map(hex)).toEqual(["#ff0000", "#80ff00", "#00ffff", "#8000ff"]);
    expect(harmony(c("#5b3df5"), "analogous")).toHaveLength(5);
    expect(hex(harmony(c("#5b3df5"), "monochrome")[2])).toBe("#5b3df5");
  });
  it("tints and shades go towards white and black", () => {
    const { tints, shades } = tintsAndShades(c("#808080"), 1);
    expect(hex(tints[0])).toBe("#c0c0c0");
    expect(hex(shades[0])).toBe("#404040");
  });
});

describe("colorScale", () => {
  const scale = colorScale(c("#5b3df5"));
  it("has 11 steps from light to dark with the base anchored", () => {
    expect(scale.map((s) => s.step)).toEqual([50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]);
    expect(scale.filter((s) => s.isBase)).toHaveLength(1);
    expect(scale.find((s) => s.isBase)!.hex).toBe("#5b3df5");
    const ls = scale.map((s) => rgbToOklch(s.color).l);
    for (let i = 1; i < ls.length; i++) expect(ls[i]).toBeLessThan(ls[i - 1]);
  });
  it("keeps grey neutral", () => {
    for (const s of colorScale(c("#777777"))) expect(rgbToOklch(s.color).c).toBeLessThan(0.01);
  });
  it("exports", () => {
    const sw = [{ name: "Brand Primary", hex: "#5b3df5" }];
    expect(toCssVars(sw)).toBe(":root {\n  --brand-primary: #5b3df5;\n}");
    expect(toTailwindV4(sw)).toContain("--color-brand-primary: #5b3df5;");
    expect(JSON.parse(toJson(sw))).toEqual({ "brand-primary": "#5b3df5" });
    expect(scaleToTailwindV3("brand", scale)).toContain('500: "');
  });
});

describe("parseColorList and random", () => {
  it("keeps order and reads functional notations", () => {
    expect(parseColorList("#fff, rgb(0, 0, 0)\nred hsl(120 100% 25%) nope").map(hex)).toEqual(["#ffffff", "#000000", "#ff0000", "#008000"]);
  });
  it("random moods stay in range", () => {
    const rand = seeded(7);
    for (let i = 0; i < 50; i++) {
      const g = randomColor("grayscale", rand);
      expect(g.r).toBe(g.g);
      const p = randomColor("pastel", rand);
      expect(Math.min(p.r, p.g, p.b)).toBeGreaterThan(130);
      const d = randomColor("dark", rand);
      expect(Math.max(d.r, d.g, d.b)).toBeLessThan(140);
    }
  });
});

describe("WCAG", () => {
  it("levels use unrounded ratios", () => {
    const at = (r: number) => Object.fromEntries(wcagChecks(r).map((x) => [x.id, x.pass]));
    expect(at(4.499)).toMatchObject({ "aa-normal": false, "aa-large": true, ui: true });
    expect(at(7)).toMatchObject({ "aaa-normal": true });
    expect(at(2.9)).toMatchObject({ "aa-large": false, ui: false });
  });
  it("nearest passing colour reaches the target with a small change", () => {
    const fg = c("#999999");
    const bg = c("#ffffff");
    const fixed = nearestPassing(fg, bg, 4.5)!;
    expect(contrastRatio(fixed, bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(fixed, bg)).toBeLessThan(4.7);
    expect(hex(fixed)).toBe("#767676");
    // Already passing → unchanged.
    expect(nearestPassing(c("#000"), bg, 7)).toEqual(c("#000"));
    // Mid grey on mid grey can reach 3:1 by going lighter or darker.
    expect(contrastRatio(nearestPassing(c("#808080"), c("#808080"), 3)!, c("#808080"))).toBeGreaterThanOrEqual(3);
    // 21:1 is impossible against mid grey.
    expect(nearestPassing(c("#808080"), c("#808080"), 21)).toBeNull();
  });
});

describe("colour vision simulation", () => {
  it("leaves black, white and greys unchanged", () => {
    for (const t of ["protanopia", "deuteranopia", "tritanopia", "achromatopsia"] as const) {
      expect(hex(simulate(c("#ffffff"), t))).toBe("#ffffff");
      expect(hex(simulate(c("#000000"), t))).toBe("#000000");
    }
  });
  it("makes red and green similar for deuteranopia", () => {
    const pairs = confusedPairs([c("#d62728"), c("#2ca02c"), c("#1f77b4")], "deuteranopia", 0.08);
    expect(pairs).toContainEqual([0, 1]);
    expect(pairs).not.toContainEqual([0, 2]);
  });
  it("achromatopsia gives grey with the same luminance", () => {
    const g = simulate(c("#ff0000"), "achromatopsia");
    expect(g.r).toBe(g.g);
    expect(g.g).toBe(g.b);
    expect(g.r).toBe(127);
  });
  it("pixels path matches the single-colour path and keeps alpha", () => {
    const px = new Uint8ClampedArray([214, 39, 40, 200, 44, 160, 44, 255]);
    const out = simulatePixels(px, "protanopia");
    const a = simulate({ r: 214, g: 39, b: 40 }, "protanopia");
    expect([out[0], out[1], out[2], out[3]]).toEqual([a.r, a.g, a.b, 200]);
  });
});

describe("dominantColors", () => {
  it("finds the two colours of a two-colour image with their shares", () => {
    const px: number[] = [];
    for (let i = 0; i < 75; i++) px.push(255, 0, 0, 255);
    for (let i = 0; i < 25; i++) px.push(0, 0, 255, 255);
    for (let i = 0; i < 10; i++) px.push(0, 255, 0, 0); // transparent: ignored
    const out = dominantColors(new Uint8ClampedArray(px), 2);
    expect(out.map((o) => hex(o.color))).toEqual(["#ff0000", "#0000ff"]);
    expect(out[0].share).toBeCloseTo(0.75, 5);
  });
  it("returns fewer clusters than k when the image has fewer colours", () => {
    const out = dominantColors(new Uint8ClampedArray([10, 20, 30, 255, 10, 20, 30, 255]), 5);
    expect(out).toHaveLength(1);
    expect(dominantColors(new Uint8ClampedArray([0, 0, 0, 0]), 3)).toEqual([]);
  });
});

describe("colorScale anchor step", () => {
  it("puts the base on the chosen step and stays monotonic", () => {
    const scale = colorScale(c("#5b3df5"), true, 500);
    expect(scale.find((s) => s.step === 500)!.hex).toBe("#5b3df5");
    const ls = scale.map((s) => rgbToOklch(s.color).l);
    for (let i = 1; i < ls.length; i++) expect(ls[i]).toBeLessThan(ls[i - 1]);
  });
});
