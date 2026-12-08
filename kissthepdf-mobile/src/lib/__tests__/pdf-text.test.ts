import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, PDFName, StandardFonts, degrees } from "@cantoo/pdf-lib";
import { searchPage } from "@web/features/tools/reading/ops/search";
import { extractDocumentText, glyphToUnicode, joinPages, loadForText, parseToUnicode, readPageText } from "../pdf-text";

async function helveticaPdf() {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const p1 = doc.addPage([595, 842]);
  p1.drawText("Hello world from KissThePDF", { x: 50, y: 780, size: 14, font });
  p1.drawText("Second line – with a dash", { x: 50, y: 760, size: 14, font });
  p1.drawText("Third line", { x: 50, y: 740, size: 14, font });
  p1.drawText("A new paragraph after a gap", { x: 50, y: 680, size: 14, font });
  doc.addPage([595, 842]); // blank page
  const p3 = doc.addPage([595, 842]);
  p3.drawText("Visit https://www.kissthepdf.space today", { x: 50, y: 700, size: 12, font });
  return doc.save();
}

describe("pdf-text: standard fonts (WinAnsi, no ToUnicode)", () => {
  it("extracts lines, paragraphs and blank pages", async () => {
    const doc = await loadForText(await helveticaPdf());
    const r = await extractDocumentText(doc, { keepLayout: false });
    expect(r.pages[0]).toBe("Hello world from KissThePDF\nSecond line – with a dash\nThird line\n\nA new paragraph after a gap");
    expect(r.emptyPages).toEqual([2]);
    expect(r.unmappedPages).toEqual([]);
    expect(r.failedPages).toEqual([]);
    expect(joinPages(r, [1, 2, 3], true)).toContain("----- Page 3 -----\nVisit https://www.kissthepdf.space today");
  });

  it("gives positions good enough for search", async () => {
    const doc = await loadForText(await helveticaPdf());
    const { items } = readPageText(doc, 0);
    const hits = searchPage(1, items, "second LINE");
    expect(hits).toHaveLength(1);
    const [q] = hits[0].quads;
    // Starts near x=50 on the y=760 baseline.
    expect(q[0][0]).toBeGreaterThan(49);
    expect(q[0][0]).toBeLessThan(60);
    expect(q[0][1]).toBeLessThan(760);
    expect(q[2][1]).toBeGreaterThan(760);
  });
});

describe("pdf-text: embedded TrueType (Type0 + ToUnicode)", () => {
  it("decodes Identity-H text through the ToUnicode map, including non-Latin-1", async () => {
    const doc = await PDFDocument.create();
    doc.registerFontkit(fontkit);
    const ttf = readFileSync(join(process.cwd(), "assets/fonts/pdf/dm-sans/DMSans-Regular.ttf"));
    const font = await doc.embedFont(ttf, { subset: false });
    const page = doc.addPage([400, 300]);
    page.drawText("Price: €12 — naïve café", { x: 20, y: 200, size: 16, font });
    page.drawText("Rotated", { x: 100, y: 100, size: 12, font, rotate: degrees(90) });
    const loaded = await loadForText(await doc.save());
    const r = await extractDocumentText(loaded, { keepLayout: false });
    expect(r.pages[0]).toContain("Price: €12 — naïve café");
    expect(r.pages[0]).toContain("Rotated");
    expect(r.unmappedPages).toEqual([]);
  });
});

describe("pdf-text: hand-written content streams", () => {
  async function withContent(content: string, fontDict: Record<string, unknown> = {}) {
    const doc = await PDFDocument.create();
    const page = doc.addPage([300, 300]);
    const font = doc.context.obj({ Type: "Font", Subtype: "Type1", BaseFont: "Helvetica", Encoding: "WinAnsiEncoding", ...fontDict });
    const fontRef = doc.context.register(font);
    const resources = doc.context.obj({ Font: { F1: fontRef } });
    page.node.set(PDFName.of("Resources"), resources);
    page.node.set(PDFName.of("Contents"), doc.context.register(doc.context.stream(content)));
    return loadForText(await doc.save());
  }

  it("handles TJ kerning gaps as spaces, T* and ' line moves", async () => {
    const doc = await withContent("BT /F1 10 Tf 12 TL 20 250 Td [(Hel) 20 (lo) -400 (there)] TJ T* (next) Tj (line) ' ET");
    const r = await extractDocumentText(doc, { keepLayout: false });
    expect(r.pages[0]).toBe("Hello there\nnext\nline");
  });

  it("applies /Differences glyph names", async () => {
    const doc = await withContent("BT /F1 10 Tf 20 250 Td <0102030405> Tj ET", {
      Encoding: { Type: "Encoding", BaseEncoding: "WinAnsiEncoding", Differences: [1, "C", "fi", "eacute", "uni20B9", "zero"] },
    });
    const r = await extractDocumentText(doc, { keepLayout: false });
    expect(r.pages[0]).toBe("Cfié₹0");
  });

  it("reads text inside Form XObjects with their matrix", async () => {
    const doc = await PDFDocument.create();
    const page = doc.addPage([300, 300]);
    const fontRef = doc.context.register(doc.context.obj({ Type: "Font", Subtype: "Type1", BaseFont: "Helvetica", Encoding: "WinAnsiEncoding" }));
    const form = doc.context.stream("BT /F1 10 Tf 0 0 Td (Inside form) Tj ET", {
      Type: "XObject",
      Subtype: "Form",
      BBox: [0, 0, 200, 50],
      Matrix: [1, 0, 0, 1, 30, 100],
      Resources: { Font: { F1: fontRef } },
    });
    const formRef = doc.context.register(form);
    page.node.set(PDFName.of("Resources"), doc.context.obj({ Font: { F1: fontRef }, XObject: { X1: formRef } }));
    page.node.set(PDFName.of("Contents"), doc.context.register(doc.context.stream("BT /F1 10 Tf 30 200 Td (Above) Tj ET q /X1 Do Q")));
    const loaded = await loadForText(await doc.save());
    const r = await extractDocumentText(loaded, { keepLayout: false });
    expect(r.pages[0]).toBe("Above\nInside form");
  });

  it("counts glyphs it can't map instead of inventing text", async () => {
    const doc = await PDFDocument.create();
    const page = doc.addPage([300, 300]);
    const cid = doc.context.obj({ Type: "Font", Subtype: "CIDFontType2", BaseFont: "X", CIDSystemInfo: { Registry: doc.context.obj("Adobe"), Ordering: doc.context.obj("Identity"), Supplement: 0 } });
    const font = doc.context.obj({ Type: "Font", Subtype: "Type0", BaseFont: "X", Encoding: "Identity-H", DescendantFonts: [doc.context.register(cid)] });
    page.node.set(PDFName.of("Resources"), doc.context.obj({ Font: { F1: doc.context.register(font) } }));
    page.node.set(PDFName.of("Contents"), doc.context.register(doc.context.stream("BT /F1 10 Tf 20 250 Td <00410042> Tj ET")));
    const r = await extractDocumentText(await loadForText(await doc.save()), { keepLayout: false });
    expect(r.pages[0]).toBe("");
    expect(r.unmappedPages).toEqual([1]);
  });
});

describe("pdf-text helpers", () => {
  it("parses bfchar and bfrange (both forms)", () => {
    const m = parseToUnicode(`begincodespacerange <0000> <FFFF> endcodespacerange
      2 beginbfchar <0003> <0020> <0010> <D83DDE00> endbfchar
      2 beginbfrange <0020> <0022> <0041> <0030> <0031> [<0078> <00660069>] endbfrange`);
    expect(m.codeLengths).toEqual(new Set([2]));
    expect(m.map.get(3)).toBe(" ");
    expect(m.map.get(0x10)).toBe("😀");
    expect([0x20, 0x21, 0x22].map((c) => m.map.get(c)).join("")).toBe("ABC");
    expect(m.map.get(0x31)).toBe("fi");
  });

  it("maps glyph names", () => {
    expect(glyphToUnicode("Adieresis")).toBe("Ä");
    expect(glyphToUnicode("f_f_i")).toBe("ffi");
    expect(glyphToUnicode("a.sc")).toBe("a");
    expect(glyphToUnicode("u1F600")).toBe("😀");
    expect(glyphToUnicode("g123")).toBeNull();
  });
});
