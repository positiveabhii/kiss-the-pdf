// Copied from kissthepdf-web/src/features/tools/reading/qr-templates.test.ts by scripts/sync-from-web.mjs (source sha256 95ea8dab077c).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { contrastOk, placeSquare } from "./ops/qr";
import { QR_TEMPLATES, anchorAt } from "./qr-templates";

describe("QR placement templates", () => {
  it("ships at least 20 with unique ids", () => {
    expect(QR_TEMPLATES.length).toBeGreaterThanOrEqual(20);
    expect(new Set(QR_TEMPLATES.map((t) => t.id)).size).toBe(QR_TEMPLATES.length);
  });

  it("every template scans: dark code on a light background, quiet zone of 2+ modules", () => {
    for (const t of QR_TEMPLATES) {
      expect(contrastOk(t.dark, t.light), t.id).toBe(true);
      expect(t.margin, t.id).toBeGreaterThanOrEqual(2);
      expect(t.size, t.id).toBeGreaterThanOrEqual(48);
    }
  });

  it("every template sits fully inside an A4 and a Letter page", () => {
    for (const [W, H] of [
      [595.28, 841.89],
      [612, 792],
    ]) {
      for (const t of QR_TEMPLATES) {
        const sq = placeSquare(W, H, { left: t.left, top: t.top, size: t.size });
        expect(sq.u, t.id).toBeGreaterThanOrEqual(0);
        expect(sq.v, t.id).toBeGreaterThanOrEqual(0);
        expect(sq.u + sq.size, t.id).toBeLessThanOrEqual(W + 1e-6);
        expect(sq.v + sq.size, t.id).toBeLessThanOrEqual(H + 1e-6);
      }
    }
  });

  it("anchors put the code the given distance from the edges on A4", () => {
    expect(anchorAt("top-left", 100)).toEqual({ left: +(28 / 595.28).toFixed(4), top: +(28 / 841.89).toFixed(4) });
    const br = anchorAt("bottom-right", 100);
    expect(br.left * 595.28 + 100).toBeCloseTo(595.28 - 28, 0);
    expect(br.top * 841.89 + 100).toBeCloseTo(841.89 - 28, 0);
  });
});
