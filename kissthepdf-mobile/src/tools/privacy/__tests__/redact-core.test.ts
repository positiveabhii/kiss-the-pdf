import { describe, expect, it } from "vitest";
import type { Region } from "@web/features/tools/secure/image-redact";
import { CELL, cellColors, gridFor, outlineSvg, redactSvg } from "../redact-core";

const photo = { uri: "file:///photo.jpg", naturalWidth: 400, naturalHeight: 300 };

describe("gridFor", () => {
  it("uses the website's block size and covers the whole region", () => {
    expect(gridFor({ x: 0, y: 0, w: 100, h: 40 })).toEqual({ block: 16, cols: 7, rows: 3 });
    expect(gridFor({ x: 0, y: 0, w: 200, h: 200 })).toEqual({ block: 50, cols: 4, rows: 4 });
  });
});

describe("cellColors", () => {
  it("averages each CELL×CELL block and puts transparent pixels over white", () => {
    const cols = 2;
    const rows = 1;
    const w = cols * CELL;
    const h = rows * CELL;
    const data = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const k = (y * w + x) * 4;
        if (x < CELL) {
          // Left block: half red, half blue, averaging to purple.
          data.set(x % 2 ? [255, 0, 0, 255] : [0, 0, 255, 255], k);
        } else data.set([0, 0, 0, 0], k);
      }
    }
    const out = cellColors({ width: w, height: h, data }, cols, rows);
    expect(out).toHaveLength(2);
    expect(out[0]).toMatch(/^rgb\((12[78]),0,(12[78])\)$/);
    expect(out[1]).toBe("rgb(255,255,255)");
  });
});

describe("redactSvg", () => {
  const regions: Region[] = [
    { id: 1, x: 10, y: 10, w: 50, h: 20, style: "box" },
    { id: 2, x: 100, y: 100, w: 64, h: 32, style: "pixelate" },
    { id: 3, x: 200, y: 50, w: 80, h: 40, style: "blur" },
  ];

  it("draws a black box for every region whose fill isn't ready", () => {
    const svg = redactSvg(photo, regions, new Map());
    expect(svg.match(/fill="#000000"/g)).toHaveLength(3);
    expect(svg).toContain('viewBox="0 0 400 300"');
    expect(svg).toContain('href="file:///photo.jpg"');
  });

  it("draws one rectangle per pixelate block and a clipped tiny copy for blur", () => {
    const { cols, rows } = gridFor(regions[1]);
    const cells = Array.from({ length: cols * rows }, (_, i) => `rgb(${i},${i},${i})`);
    const svg = redactSvg(photo, regions, new Map([
      [2, { cells }],
      [3, { blur: { uri: "file:///tiny.png", naturalWidth: 4, naturalHeight: 2 } }],
    ]));
    for (const c of cells) expect(svg).toContain(`fill="${c}"`);
    expect(svg).toContain('<clipPath id="rb3"><rect x="200" y="50" width="80" height="40"/></clipPath>');
    expect(svg).toContain('href="file:///tiny.png"');
    // Only the box region is solid black now.
    expect(svg.match(/fill="#000000"/g)).toHaveLength(1);
  });

  it("covers the pixelated region completely", () => {
    const r = regions[1];
    const { cols, rows } = gridFor(r);
    const svg = redactSvg(photo, [r], new Map([[2, { cells: Array(cols * rows).fill("#123") }]]));
    const rects = [...svg.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)].map((m) => m.slice(1).map(Number));
    expect(Math.min(...rects.map((q) => q[0]))).toBe(r.x);
    expect(Math.min(...rects.map((q) => q[1]))).toBe(r.y);
    expect(Math.max(...rects.map((q) => q[0] + q[2]))).toBeGreaterThanOrEqual(r.x + r.w);
    expect(Math.max(...rects.map((q) => q[1] + q[3]))).toBeGreaterThanOrEqual(r.y + r.h);
  });

  it("escapes the photo uri", () => {
    expect(redactSvg({ ...photo, uri: 'file:///a&b".jpg' }, [], new Map())).toContain("file:///a&amp;b&quot;.jpg");
  });
});

describe("outlineSvg", () => {
  it("highlights the selected region and the draft", () => {
    const svg = outlineSvg(400, 300, [{ id: 1, x: 1, y: 2, w: 3, h: 4, style: "box" }], 1, { x: 5, y: 6, w: 7, h: 8 }, 200, 150);
    expect(svg).toContain('stroke="#ffd45c"');
    expect(svg).toContain("stroke-dasharray");
    expect(svg).toContain('width="200" height="150" viewBox="0 0 400 300"');
  });
});
