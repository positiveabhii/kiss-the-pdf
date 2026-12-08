// Copied from kissthepdf-web/src/features/tools/enhancement/ops/stamp-text.test.ts by scripts/sync-from-web.mjs (source sha256 bbdaf5476ac4).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { PDFDocument } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";

import { addPageNumbers, formatTemplate, sideFor, toAlpha, toRoman } from "./stamp-text";

describe("formatTemplate number styles", () => {
  it("keeps plain tokens", () => {
    expect(formatTemplate("Page {page} of {total}", { page: 3, total: 12 })).toBe("Page 3 of 12");
  });
  it("formats roman, alpha and zero-padded numbers", () => {
    expect(formatTemplate("{page:roman}", { page: 14 })).toBe("xiv");
    expect(formatTemplate("{page:ROMAN}", { page: 1994 })).toBe("MCMXCIV");
    expect(formatTemplate("{page:alpha}", { page: 28 })).toBe("ab");
    expect(formatTemplate("{page:ALPHA}", { page: 26 })).toBe("Z");
    expect(formatTemplate("DOC-{page:000000}", { page: 42 })).toBe("DOC-000042");
    expect(formatTemplate("{page:00}/{total:00}", { page: 7, total: 120 })).toBe("07/120");
  });
  it("leaves unknown tokens and styles as typed", () => {
    expect(formatTemplate("{page:fancy} {nope}", { page: 2 })).toBe("{page:fancy} {nope}");
    expect(formatTemplate("{filename:roman}", { filename: "a.pdf" })).toBe("{filename:roman}");
  });
  it("roman and alpha fall back to decimal out of range", () => {
    expect(toRoman(0)).toBe("0");
    expect(toRoman(4000)).toBe("4000");
    expect(toAlpha(0)).toBe("0");
    expect(toAlpha(702)).toBe("zz");
    expect(toAlpha(703)).toBe("aaa");
  });
});

describe("sideFor (book layout)", () => {
  it("swaps left and right on even pages only when mirrored", () => {
    expect(sideFor("right", 1, true)).toBe("right");
    expect(sideFor("right", 2, true)).toBe("left");
    expect(sideFor("left", 4, true)).toBe("right");
    expect(sideFor("center", 2, true)).toBe("center");
    expect(sideFor("right", 2, false)).toBe("right");
  });
});

describe("addPageNumbers with mirror", () => {
  it("writes a valid PDF and numbers every page", async () => {
    const doc = await PDFDocument.create();
    for (let i = 0; i < 4; i++) doc.addPage([595, 842]);
    const r = await addPageNumbers(await doc.save(), {
      font: "Times-Roman",
      size: 10,
      color: "#000000",
      valign: "bottom",
      halign: "right",
      template: "{page:ROMAN}",
      startNumber: 1,
      skipFirst: 0,
      pages: [],
      margin: 30,
      mirror: true,
    });
    expect(r.stamped).toBe(4);
    expect((await PDFDocument.load(r.bytes)).getPageCount()).toBe(4);
  });
});
