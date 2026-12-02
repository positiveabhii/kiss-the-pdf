import { describe, expect, it } from "vitest";
import { seeded } from "./canvas";
import { blobBorderRadius, blobPath, blobPoints, blobSvg } from "./gen-blob";
import { fillGrain, noiseCss, noiseSvg, svgDataUri } from "./gen-noise";
import { PATTERN_KINDS, patternCss, patternSvg, patternTile, tileSvg } from "./gen-pattern";
import { averageColor, meshCss, meshPixels, randomMesh } from "./gen-mesh";

describe("blob", () => {
  it("is deterministic per seed and stays in the viewBox", () => {
    const o = { seed: 42, points: 6, contrast: 0.5, size: 400 };
    expect(blobPath(o)).toBe(blobPath(o));
    expect(blobPath(o)).not.toBe(blobPath({ ...o, seed: 43 }));
    for (const [x, y] of blobPoints(o)) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(400);
      expect(y).toBeGreaterThanOrEqual(0);
    }
    expect(blobPath(o)).toMatch(/^M[\d.]+,[\d.]+(C[^Z]+)+Z$/);
    expect(blobPath(o).match(/C/g)).toHaveLength(6);
  });
  it("contrast 0 is a circle", () => {
    const pts = blobPoints({ seed: 1, points: 8, contrast: 0, size: 200 });
    for (const [x, y] of pts) expect(Math.hypot(x - 100, y - 100)).toBeCloseTo(90, 5);
  });
  it("builds SVG with a gradient and CSS radius", () => {
    const svg = blobSvg({ seed: 3, points: 5, contrast: 0.4 }, { kind: "gradient", from: "#000", to: "#fff", angle: 90 });
    expect(svg).toContain('x1="0%" y1="50%" x2="100%" y2="50%"');
    expect(svg).toContain('fill="url(#blob-gradient)"');
    const r = blobBorderRadius(7, 0.6);
    expect(r).toMatch(/^(\d+% ){4}\/ (\d+% ){3}\d+%$/);
    const [a, b] = r.split(" ").map((v) => parseInt(v));
    expect(a + b).toBe(100);
  });
});

describe("noise", () => {
  const o = { frequency: 0.8, octaves: 4, opacity: 0.5, type: "fractalNoise" as const, mono: true, size: 200, seed: 2 };
  it("builds an feTurbulence tile", () => {
    const svg = noiseSvg(o);
    expect(svg).toContain('baseFrequency="0.8"');
    expect(svg).toContain('numOctaves="4"');
    expect(svg).toContain("saturate");
    expect(noiseSvg({ ...o, mono: false })).not.toContain("saturate");
  });
  it("encodes data URIs safely for CSS", () => {
    const uri = svgDataUri(`<svg a="#f00"><g/></svg>`);
    expect(uri).toBe("data:image/svg+xml,%3Csvg a='%23f00'%3E%3Cg/%3E%3C/svg%3E");
    expect(noiseCss(o, "#fff")).toContain("background-size: 200px 200px;");
  });
  it("fills grain with the requested alpha and mono pixels", () => {
    const data = fillGrain(new Uint8ClampedArray(4 * 100), seeded(1), { mono: true, opacity: 0.2 });
    for (let i = 0; i < data.length; i += 4) {
      expect(data[i]).toBe(data[i + 1]);
      expect(data[i + 3]).toBe(51);
    }
    const flat = fillGrain(new Uint8ClampedArray(4 * 10), seeded(1), { mono: true, opacity: 1, amount: 0 });
    expect(flat[0]).toBe(128);
  });
});

describe("patterns", () => {
  const base = { size: 24, stroke: 2, fg: "#111111", bg: "#ffffff", rotation: 0 };
  it("every kind produces a tile", () => {
    for (const k of PATTERN_KINDS) {
      const t = patternTile({ ...base, kind: k.value });
      expect(t.w).toBeGreaterThan(0);
      expect(t.h).toBeGreaterThan(0);
      expect(t.body).toMatch(/^<(path|circle|rect)/);
    }
  });
  it("hexagon tiles are √3r × 3r", () => {
    const t = patternTile({ ...base, kind: "hexagons", size: 20 });
    expect(t.w).toBeCloseTo(17.32, 2);
    expect(t.h).toBe(30);
  });
  it("writes sized SVG and CSS", () => {
    expect(patternSvg({ ...base, kind: "dots" }, 100, 50)).toContain('width="100" height="50" viewBox="0 0 100 50"');
    expect(patternSvg({ ...base, kind: "dots", rotation: 45 })).toContain('patternTransform="rotate(45)"');
    expect(tileSvg({ ...base, kind: "grid" })).toContain('width="24" height="24"');
    const css = patternCss({ ...base, kind: "grid" });
    expect(css).toContain("background-color: #ffffff;");
    expect(css).toContain("background-size: 24px 24px;");
    expect(patternCss({ ...base, kind: "grid", rotation: 30 })).not.toContain("background-size");
  });
});

describe("mesh", () => {
  it("a single point fills everything with its colour", () => {
    const px = meshPixels([{ x: 0.5, y: 0.5, color: "#ff0000" }], 4, 3, 0.5);
    expect(px.length).toBe(48);
    expect([px[0], px[1], px[2], px[3]]).toEqual([255, 0, 0, 255]);
  });
  it("pixels near a point take its colour", () => {
    const pts = [
      { x: 0, y: 0, color: "#000000" },
      { x: 1, y: 1, color: "#ffffff" },
    ];
    const px = meshPixels(pts, 20, 20, 0.2);
    expect(px[0]).toBeLessThan(20);
    expect(px[(20 * 20 - 1) * 4]).toBeGreaterThan(235);
  });
  it("CSS, average and random", () => {
    const pts = randomMesh(5, 4);
    expect(pts).toHaveLength(4);
    expect(randomMesh(5, 4)).toEqual(pts);
    expect(meshCss(pts, 0.6).match(/radial-gradient/g)).toHaveLength(4);
    expect(averageColor([{ x: 0, y: 0, color: "#ff0000" }])).toBe("#ff0000");
  });
});
