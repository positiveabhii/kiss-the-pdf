// Copied from kissthepdf-web/src/features/tools/design/calc-core.test.ts by scripts/sync-from-web.mjs (source sha256 10c6cfde9ac1).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import {
  PHI,
  estimateSizes,
  fitsPaper,
  gcd,
  goldenSplit,
  gridFriendlyContainer,
  layoutGrid,
  megapixels,
  nearestRatio,
  pxToViewport,
  rawBytes,
  screenPpi,
  simplifyRatio,
  snap,
  viewportToPx,
} from "./calc-core";

describe("viewport units", () => {
  it("converts px to vw/vh/vmin/vmax", () => {
    expect(pxToViewport(144, "vw", 1440, 900)).toBe(10);
    expect(pxToViewport(90, "vh", 1440, 900)).toBe(10);
    expect(pxToViewport(90, "vmin", 1440, 900)).toBe(10);
    expect(pxToViewport(144, "vmax", 1440, 900)).toBe(10);
    expect(viewportToPx(50, "vw", 390, 844)).toBe(195);
  });
});

describe("grid", () => {
  it("12 columns in a 1440 container", () => {
    const g = layoutGrid({ container: 1440, columns: 12, gutter: 24, margin: 72, baseline: 8 });
    expect(g.content).toBe(1296);
    expect(g.column).toBe(86);
    expect(g.span(3)).toBe(306);
    expect(g.onGrid).toBe(false);
  });
  it("snaps to 8", () => {
    expect(snap(13)).toBe(16);
    expect(snap(11)).toBe(8);
    expect(snap(13, 8, "floor")).toBe(8);
  });
  it("suggests a grid-friendly container", () => {
    const c = gridFriendlyContainer({ container: 1440, columns: 12, gutter: 24, margin: 72 });
    const g = layoutGrid({ container: c, columns: 12, gutter: 24, margin: 72, baseline: 8 });
    expect(g.onGrid).toBe(true);
    expect(c).toBe(1464);
  });
  it("rejects impossible layouts", () => {
    expect(() => layoutGrid({ container: 100, columns: 12, gutter: 24, margin: 0, baseline: 8 })).toThrow(/no room/);
  });
});

describe("golden ratio", () => {
  it("splits a length", () => {
    const s = goldenSplit(100);
    expect(s.larger).toBeCloseTo(61.803, 3);
    expect(s.smaller).toBeCloseTo(38.197, 3);
    expect(s.larger / s.smaller).toBeCloseTo(PHI, 9);
  });
});

describe("aspect ratio", () => {
  it("simplifies", () => {
    expect(gcd(1920, 1080)).toBe(120);
    expect(simplifyRatio(1920, 1080)).toEqual([16, 9]);
    expect(simplifyRatio(1366, 768)).toEqual([683, 384]);
    expect(simplifyRatio(1.5, 1)).toEqual([3, 2]);
  });
  it("finds the nearest named ratio", () => {
    expect(nearestRatio(1366, 768).label).toMatch(/^16:9/);
    expect(nearestRatio(1200, 630).label).toMatch(/^1.91:1/);
  });
});

describe("print and screens", () => {
  it("screen PPI", () => {
    expect(screenPpi(1920, 1080, 24)).toBeCloseTo(91.79, 2);
    expect(screenPpi(2556, 1179, 6.1)).toBeCloseTo(461.4, 0);
  });
  it("megapixels and sizes", () => {
    expect(megapixels(6000, 4000)).toBe(24);
    expect(rawBytes(6000, 4000)).toBe(72_000_000);
    expect(estimateSizes(1000, 1000)[0]).toEqual({ format: "JPEG (quality 85)", low: 187500, high: 375000 });
  });
  it("paper fit", () => {
    expect(fitsPaper(3000, 2000, { w: 4, h: 6 }, 300)).toBe(true);
    expect(fitsPaper(2480, 3508, { w: 210 / 25.4, h: 297 / 25.4 }, 300)).toBe(true);
    expect(fitsPaper(2000, 3000, { w: 210 / 25.4, h: 297 / 25.4 }, 300)).toBe(false);
  });
});
