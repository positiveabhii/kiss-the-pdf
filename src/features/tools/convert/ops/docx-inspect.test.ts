import { AlignmentType, Document, Footer, HeadingLevel, ImageRun, Packer, PageNumber, PageOrientation, Paragraph, Table, TableCell, TableRow, TextRun } from "docx";
import JSZip from "jszip";
import { describe, expect, it } from "vitest";

import { caveats, cssLengthToPt, fontsUsed, inspectDocx, NotADocxError, printCss, sectionSetups, sniffWordFile } from "./docx-inspect";

/** A 1×1 PNG. */
const PNG = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="), (c) => c.charCodeAt(0));

async function sampleDocx(): Promise<Uint8Array> {
  const doc = new Document({
    sections: [
      {
        properties: { page: { size: { width: 11906, height: 16838 } } },
        footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: ["Page ", PageNumber.CURRENT] })] })] }) },
        children: [
          new Paragraph({ text: "Quarterly report", heading: HeadingLevel.HEADING_1 }),
          new Paragraph({ children: [new TextRun({ text: "Sales grew in every region.", font: "Georgia" })] }),
          new Table({
            rows: [
              new TableRow({ children: ["Region", "Q1"].map((t) => new TableCell({ children: [new Paragraph(t)] })) }),
              new TableRow({ children: ["North", "120"].map((t) => new TableCell({ children: [new Paragraph(t)] })) }),
            ],
          }),
          new Paragraph({ children: [new ImageRun({ type: "png", data: PNG, transformation: { width: 20, height: 20 } })] }),
        ],
      },
      {
        properties: { page: { size: { width: 11906, height: 16838, orientation: PageOrientation.LANDSCAPE } } },
        children: [new Paragraph("Landscape appendix")],
      },
    ],
  });
  return new Uint8Array(await Packer.toArrayBuffer(doc));
}

describe("sniffWordFile", () => {
  it("recognises a .docx (zip) by its bytes", async () => {
    expect(sniffWordFile(await sampleDocx())).toBe("docx");
  });

  it("recognises a legacy .doc and a password-protected .docx (both OLE containers)", () => {
    const ole = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
    expect(sniffWordFile(new Uint8Array([...ole, ...new Array(600).fill(0)]))).toBe("doc");
    const name = Array.from("EncryptedPackage").flatMap((c) => [c.charCodeAt(0), 0]);
    expect(sniffWordFile(new Uint8Array([...ole, ...new Array(100).fill(0), ...name]))).toBe("encrypted");
  });

  it("recognises RTF, ODT and anything else", async () => {
    expect(sniffWordFile(new TextEncoder().encode("{\\rtf1\\ansi hello}"))).toBe("rtf");
    const odt = new JSZip();
    odt.file("mimetype", "application/vnd.oasis.opendocument.text", { compression: "STORE" });
    expect(sniffWordFile(await odt.generateAsync({ type: "uint8array" }))).toBe("odt");
    expect(sniffWordFile(new TextEncoder().encode("%PDF-1.7"))).toBe("unknown");
  });
});

describe("inspectDocx", () => {
  it("reads page setups, content counts and fonts from a real .docx", async () => {
    const info = await inspectDocx(await sampleDocx());
    expect(info.sections).toHaveLength(2);
    expect(info.sections[0]).toMatchObject({ width: 595.3, height: 841.9, landscape: false });
    expect(info.sections[1].landscape).toBe(true);
    expect(info.sections[1].width).toBeCloseTo(841.9, 1);
    expect(info.tables).toBe(1);
    expect(info.images).toBe(1);
    expect(info.pageFields).toBe(1);
    expect(info.words).toBeGreaterThanOrEqual(10);
    expect(info.fonts).toContain("Georgia");
    expect(info.charts + info.smartArt + info.textBoxes + info.comments + info.trackedChanges).toBe(0);
    expect(info.macros).toBe(false);
  });

  it("refuses a zip that is not a Word document, naming what it is", async () => {
    const xlsx = new JSZip();
    xlsx.file("[Content_Types].xml", '<Types><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/></Types>');
    const bytes = await xlsx.generateAsync({ type: "uint8array" });
    await expect(inspectDocx(bytes)).rejects.toThrow(/Excel workbook/);
    await expect(inspectDocx(new Uint8Array([1, 2, 3]))).rejects.toBeInstanceOf(NotADocxError);
  });
});

describe("sectionSetups and fontsUsed", () => {
  it("defaults to US Letter when a section gives no size", () => {
    expect(sectionSetups("<w:body><w:sectPr></w:sectPr></w:body>")).toEqual([{ width: 612, height: 792, landscape: false }]);
    expect(sectionSetups("<w:body></w:body>")).toHaveLength(1);
  });

  it("resolves theme fonts through the theme", () => {
    const theme = "<a:majorFont><a:latin typeface=\"Calibri Light\"/></a:majorFont><a:minorFont><a:latin typeface=\"Calibri\"/></a:minorFont>";
    const doc = '<w:rFonts w:asciiTheme="minorHAnsi"/><w:rFonts w:asciiTheme="minorHAnsi"/><w:rFonts w:ascii="Arial"/>';
    expect(fontsUsed(doc, '<w:rFonts w:asciiTheme="majorHAnsi"/>', theme)).toEqual(["Calibri", "Calibri Light", "Arial"]);
  });
});

describe("caveats", () => {
  const base = { sections: [], words: 1, paragraphs: 1, tables: 0, images: 0, charts: 0, smartArt: 0, equations: 0, textBoxes: 0, floating: 0, trackedChanges: 0, comments: 0, footnotes: 0, pageFields: 0, multiColumn: false, fonts: [], embeddedFonts: [], macros: false };

  it("says nothing for a plain document", () => {
    expect(caveats(base)).toEqual([]);
  });

  it("warns about missing fonts first, then charts and page-number fields", () => {
    const list = caveats({ ...base, charts: 2, pageFields: 1, comments: 1 }, ["Calibri"]);
    expect(list[0]).toMatchObject({ tone: "warning" });
    expect(list[0].text).toMatch(/Calibri isn't installed/);
    expect(list.map((c) => c.text).join(" ")).toMatch(/2 charts can't be drawn/);
    expect(list.map((c) => c.text).join(" ")).toMatch(/Page-number fields/);
    expect(list.map((c) => c.text).join(" ")).toMatch(/1 comment isn't included/);
  });
});

describe("print stylesheet", () => {
  it("converts CSS lengths to points", () => {
    expect(cssLengthToPt("595.3pt")).toBe(595.3);
    expect(cssLengthToPt("96px")).toBe(72);
    expect(cssLengthToPt("1in")).toBe(72);
    expect(Number.isNaN(cssLengthToPt("auto"))).toBe(true);
  });

  it("names one @page per distinct size and assigns each page its size", () => {
    const { css, pageNames } = printCss([
      { width: 595.3, height: 841.9 },
      { width: 595.3, height: 841.9 },
      { width: 841.9, height: 595.3 },
    ]);
    expect(pageNames).toEqual(["kp-page-0", "kp-page-0", "kp-page-1"]);
    expect(css).toContain("@page kp-page-0 { size: 595.3pt 841.9pt; margin: 0; }");
    expect(css).toContain("@page kp-page-1 { size: 841.9pt 595.3pt; margin: 0; }");
    expect(css).toContain("break-after: page");
  });
});
