import { describe, expect, it } from "vitest";
import { encodePngRaw } from "@web/features/tools/convert/ops/png-encode";
import { zlibDeflate, zlibInflate } from "@web/features/tools/convert/ops/zlib";
import { contentBounds, inkCoverage } from "@web/features/tools/pages/analysis/pixels";
import { decodePng } from "../png-decode";

/** A white page with a dark box: the kind of render the page tools analyse. */
function page(w: number, h: number, box: { x0: number; y0: number; x1: number; y1: number }, channels: 3 | 4) {
  const px = new Uint8Array(w * h * channels).fill(255);
  for (let y = box.y0; y < box.y1; y++) {
    for (let x = box.x0; x < box.x1; x++) {
      const i = (y * w + x) * channels;
      px[i] = 20;
      px[i + 1] = 30;
      px[i + 2] = 40;
    }
  }
  return px;
}

describe("zlib (pdf-lib based, for Hermes)", () => {
  it("round-trips", async () => {
    const data = new TextEncoder().encode("hello hello hello hello ".repeat(50));
    const z = await zlibDeflate(data);
    expect(z.length).toBeLessThan(data.length);
    expect(await zlibInflate(z)).toEqual(data);
  });
});

describe("decodePng", () => {
  it("decodes RGB and RGBA with every filter type the encoder picks", async () => {
    for (const ch of [3, 4] as const) {
      const w = 60;
      const h = 80;
      const px = page(w, h, { x0: 10, y0: 20, x1: 30, y1: 50 }, ch);
      const img = await decodePng(await encodePngRaw(px, w, h, ch));
      expect(img.width).toBe(w);
      expect(img.height).toBe(h);
      const at = (x: number, y: number) => Array.from(img.data.slice((y * w + x) * 4, (y * w + x) * 4 + 4));
      expect(at(0, 0)).toEqual([255, 255, 255, 255]);
      expect(at(15, 25)).toEqual([20, 30, 40, 255]);
      const b = contentBounds(img, 24)!;
      expect(b.left).toBeCloseTo(9 / w, 5);
      expect(b.top).toBeCloseTo(19 / h, 5);
      expect(b.right).toBeCloseTo(31 / w, 5);
      expect(b.bottom).toBeCloseTo(51 / h, 5);
      expect(inkCoverage(img)).toBeCloseTo((20 * 30) / (w * h), 5);
    }
  });

  it("decodes grey", async () => {
    const px = new Uint8Array([0, 128, 255, 64]);
    const img = await decodePng(await encodePngRaw(px, 2, 2, 1));
    expect(Array.from(img.data)).toEqual([0, 0, 0, 255, 128, 128, 128, 255, 255, 255, 255, 255, 64, 64, 64, 255]);
  });

  it("rejects non-PNG data", async () => {
    await expect(decodePng(new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9]))).rejects.toThrow(/PNG/);
  });
});
