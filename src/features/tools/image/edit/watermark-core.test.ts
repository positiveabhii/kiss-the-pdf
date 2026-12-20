import { describe, expect, it } from "vitest";
import { DEFAULT_WATERMARK, anchorCentre, markMetrics, rotatedBox, tileCentres } from "./watermark-core";

describe("watermark geometry", () => {
  it("rotated bounding boxes", () => {
    expect(rotatedBox(100, 20, 0)).toEqual({ width: 100, height: 20 });
    const r = rotatedBox(100, 20, 90);
    expect(r.width).toBeCloseTo(20);
    expect(r.height).toBeCloseTo(100);
  });

  it("places marks on the 3 × 3 grid with a margin", () => {
    expect(anchorCentre(1000, 500, 100, 40, "tl", 10)).toEqual({ x: 60, y: 30 });
    expect(anchorCentre(1000, 500, 100, 40, "mc", 10)).toEqual({ x: 500, y: 250 });
    expect(anchorCentre(1000, 500, 100, 40, "br", 10)).toEqual({ x: 940, y: 470 });
    expect(anchorCentre(1000, 500, 100, 40, "tc", 0)).toEqual({ x: 500, y: 20 });
  });

  it("tiles cover the whole image at any angle", () => {
    const W = 800;
    const H = 600;
    const pts = tileCentres(W, H, 120, 30, 80);
    // Every corner of the image (relative to the centre) has a tile within one step.
    for (const deg of [0, 30, 90]) {
      const rad = (deg * Math.PI) / 180;
      for (const [cx, cy] of [[-W / 2, -H / 2], [W / 2, H / 2], [W / 2, -H / 2]]) {
        const x = cx * Math.cos(-rad) - cy * Math.sin(-rad);
        const y = cx * Math.sin(-rad) + cy * Math.cos(-rad);
        const near = pts.some((p) => Math.abs(p.x - x) <= 120 * 1.8 && Math.abs(p.y - y) <= 30 * 1.8 * 1.6);
        expect(near, `${deg}° corner ${cx},${cy}`).toBe(true);
      }
    }
    expect(pts.length).toBeLessThan(300);
  });

  it("offsets alternate rows like brickwork", () => {
    const pts = tileCentres(400, 400, 100, 20, 100);
    const row0 = pts.filter((p) => p.y === 0).map((p) => p.x);
    const row1 = pts.filter((p) => p.y > 0 && p.y < 100).map((p) => p.x);
    expect(row0).toContain(0);
    expect(row1).toContain(100);
  });

  it("sizes relative to the image", () => {
    const m = markMetrics(4000, 3000, { ...DEFAULT_WATERMARK, textSize: 5, logoSize: 20, margin: 3 });
    expect(m.fontPx).toBe(150);
    expect(m.logoWidth).toBe(800);
    expect(m.margin).toBe(90);
  });
});
