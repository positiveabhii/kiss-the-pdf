import { PDFDocument, degrees } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";
import { stampSignature, strokeBounds, strokesToPath } from "../signature-core";

describe("signature core", () => {
  it("measures strokes and builds path data", () => {
    const strokes = [[10, 20, 30, 40], [50, 5]];
    expect(strokeBounds(strokes)).toEqual({ x: 10, y: 5, width: 40, height: 35 });
    expect(strokeBounds([], 2)).toBeNull();
    expect(strokesToPath(strokes, 10, 5)).toBe("M 0 15 L 20 35 M 40 0 L 40 0");
  });

  it("stamps vector strokes on the chosen pages, including rotated ones", async () => {
    const d = await PDFDocument.create();
    d.addPage([595, 842]);
    d.addPage([595, 842]).setRotation(degrees(90));
    const bytes = await d.save();
    const r = await stampSignature(bytes, {
      strokes: [[0, 0, 100, 50, 200, 0]],
      penWidth: 3,
      color: { r: 0, g: 0, b: 0.5 },
      pages: [0, 1],
      corner: "bottom-right",
      widthPt: 150,
      marginPt: 36,
    });
    expect(r.pages).toBe(2);
    const out = await PDFDocument.load(r.data);
    expect(out.getPageCount()).toBe(2);
    expect(r.data.length).toBeGreaterThan(bytes.length);
  });

  it("refuses an empty signature", async () => {
    const d = await PDFDocument.create();
    d.addPage();
    await expect(stampSignature(await d.save(), { strokes: [], penWidth: 3, color: { r: 0, g: 0, b: 0 }, pages: [0], corner: "bottom-right", widthPt: 150, marginPt: 36 })).rejects.toThrow(/Draw your signature/);
  });
});
