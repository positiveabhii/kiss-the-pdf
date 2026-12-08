// Copied from kissthepdf-web/src/features/tools/enhancement/ops/toc.test.ts by scripts/sync-from-web.mjs (source sha256 e89d3652839c).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { PDFDocument } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";

import { DEFAULT_TOC_STYLE, insertToc, layoutToc, tocLabels } from "./toc";

describe("tocLabels", () => {
  const levels = [0, 1, 1, 2, 0, 1, 0];
  it("numbers outlines hierarchically", () => {
    expect(tocLabels(levels, "outline")).toEqual(["1", "1.1", "1.2", "1.2.1", "2", "2.1", "3"]);
  });
  it("numbers only the top level for decimal and roman", () => {
    expect(tocLabels(levels, "decimal")).toEqual(["1.", "", "", "", "2.", "", "3."]);
    expect(tocLabels(levels, "roman")).toEqual(["I.", "", "", "", "II.", "", "III."]);
  });
  it("gives no labels for none", () => {
    expect(tocLabels(levels, "none").every((l) => l === "")).toBe(true);
  });
  it("handles a list that starts below the top level", () => {
    expect(tocLabels([1, 1, 0], "outline")).toEqual(["1.1", "1.2", "2"]);
  });
});

describe("layoutToc", () => {
  it("matches the original spacing with the default style", () => {
    const l = layoutToc(842, [0, 0, 0], 11);
    expect(l.pages).toBe(1);
    expect(l.positions[0].y).toBeCloseTo(842 - 72 - 11 * 1.8 - 11 * 2.6);
    expect(l.positions[1].y - l.positions[2].y).toBeCloseTo(11 * 1.7);
  });
  it("adds group spacing before top-level entries and breaks pages", () => {
    const style = { ...DEFAULT_TOC_STYLE, groupSpacing: 1 };
    const l = layoutToc(842, [0, 1, 0], 10, style);
    expect(l.positions[1].y - l.positions[2].y).toBeCloseTo(10 * 1.7 + 10);
    const many = layoutToc(842, Array(80).fill(1), 10, style);
    expect(many.pages).toBeGreaterThan(1);
    expect(many.positions.every((p) => p.y >= 72)).toBe(true);
  });
});

describe("insertToc with a style", () => {
  it("inserts styled contents pages into a valid PDF", async () => {
    const doc = await PDFDocument.create();
    for (let i = 0; i < 5; i++) doc.addPage([595, 842]);
    const bytes = await doc.save();
    for (const leader of ["dots", "dashes", "line", "none"] as const) {
      const r = await insertToc(bytes, {
        title: "Contents",
        entries: [
          { title: "Introduction", pageIndex: 0, level: 0 },
          { title: "Scope", pageIndex: 1, level: 1 },
          { title: "Results", pageIndex: 3, level: 0 },
        ],
        insertAt: 0,
        fontSize: 11,
        style: { family: "Times", numbering: "outline", leader, titleRule: true, titleAlign: "center", titleUppercase: true },
      });
      expect(r.tocPages).toBe(1);
      expect((await PDFDocument.load(r.bytes)).getPageCount()).toBe(6);
    }
  });
});
