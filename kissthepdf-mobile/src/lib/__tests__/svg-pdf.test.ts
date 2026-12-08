import { describe, expect, it } from "vitest";
import { PDFDocument } from "@cantoo/pdf-lib";
import { svgsToPdf } from "../svg-pdf";
import { extractDocumentText } from "../pdf-text";

describe("svgsToPdf", () => {
  it("makes one vector page per SVG at its size", async () => {
    const a = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100"><rect x="10" y="10" width="50" height="30" fill="#ff0000"/><text x="20" y="80" font-size="12">Hi SVG</text></svg>`;
    const b = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><circle cx="200" cy="200" r="100" fill="blue"/></svg>`;
    const r = await svgsToPdf([{ name: "a.svg", text: a }, { name: "b.svg", text: b }]);
    const doc = await PDFDocument.load(r.bytes);
    expect(doc.getPageCount()).toBe(2);
    expect(doc.getPage(0).getSize()).toEqual({ width: 150, height: 75 });
    expect(doc.getPage(1).getSize()).toEqual({ width: 300, height: 300 });
    expect(r.fallbackSizes).toEqual([]);
    const text = await extractDocumentText(doc, { keepLayout: false });
    expect(text.pages[0]).toContain("Hi SVG");
  });

  it("refuses files that aren't SVG", async () => {
    await expect(svgsToPdf([{ name: "x.svg", text: "hello" }])).rejects.toThrow(/isn't an SVG/);
  });
});
