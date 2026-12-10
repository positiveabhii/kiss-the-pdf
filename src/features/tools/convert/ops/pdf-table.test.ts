import { PDFDocument, StandardFonts, degrees } from "pdf-lib";
import { describe, expect, it } from "vitest";

import { columnRanges, extractTables, lineSegments, mergeDisjointColumns, numericValue, padRows, pageRows, pageToGrid } from "./pdf-table";
import type { Piece } from "./pdf-text";

/** A positioned fragment: `size`-point text at (x, y), y up, roughly 0.5 em per character. */
const p = (str: string, x: number, y: number, size = 10, width = str.length * size * 0.5): Piece => ({ str, x, y, width, size, eol: false });

describe("lineSegments", () => {
  it("joins words separated by a normal space into one cell", () => {
    expect(lineSegments([p("North", 50, 700), p("America", 78, 700)]).map((s) => s.text)).toEqual(["North America"]);
  });

  it("splits where the gap is wider than a word space", () => {
    expect(lineSegments([p("North", 50, 700), p("120", 150, 700), p("140", 220, 700)]).map((s) => s.text)).toEqual(["North", "120", "140"]);
  });

  it("ignores whitespace-only fragments and orders left to right", () => {
    expect(lineSegments([p("b", 200, 700), p("   ", 100, 700), p("a", 50, 700)]).map((s) => s.text)).toEqual(["a", "b"]);
  });
});

describe("pageToGrid", () => {
  // A title, a header row and two data rows; numbers right-aligned under their headers.
  const pieces = [
    p("Quarterly sales", 50, 760, 14),
    p("Region", 50, 720),
    p("Q1", 200, 720),
    p("Q2", 300, 720),
    p("North America", 50, 705),
    p("1,200", 195, 705),
    p("1,350", 295, 705),
    p("South", 50, 690),
    p("90", 205, 690),
    p("95", 305, 690),
  ];

  it("finds the columns from the gaps between cells", () => {
    expect(columnRanges(pageRows(pieces))).toHaveLength(3);
  });

  it("puts every line in a row and every cell in its column", () => {
    const grid = pageToGrid(pieces);
    expect(grid.columns).toBe(3);
    expect(grid.rows).toEqual([
      ["Quarterly sales", "", ""],
      ["Region", "Q1", "Q2"],
      ["North America", "1,200", "1,350"],
      ["South", "90", "95"],
    ]);
  });

  it("can drop lines that are not table rows", () => {
    expect(pageToGrid(pieces, { tableRowsOnly: true }).rows[0]).toEqual(["Region", "Q1", "Q2"]);
  });

  it("leaves an empty cell where a row has no value", () => {
    const grid = pageToGrid([p("A", 50, 700), p("B", 200, 700), p("C", 300, 700), p("x", 50, 680), p("z", 300, 680)]);
    expect(grid.rows[1]).toEqual(["x", "", "z"]);
  });

  it("puts a lone title in the column it starts in", () => {
    const grid = pageToGrid([p("A wide report title here", 50, 760), p("Date", 50, 720), p("Description", 120, 720), p("Amount", 300, 720), p("01/12", 50, 700), p("Coffee", 120, 700), p("4.50", 305, 700)]);
    expect(grid.rows[0]).toEqual(["A wide report title here", "", ""]);
  });

  it("joins a left-aligned header with the right-aligned numbers below it", () => {
    // "Debit" spans 330–355; the amounts end at 390 and start at 360: no shared x range.
    const grid = pageToGrid([p("Date", 50, 720), p("Debit", 330, 720), p("01/12", 50, 700), p("125.50", 360, 700), p("02/12", 50, 680), p("9.00", 370, 680)]);
    expect(grid.rows).toEqual([
      ["Date", "Debit"],
      ["01/12", "125.50"],
      ["02/12", "9.00"],
    ]);
  });

  it("returns nothing for a page without text", () => {
    expect(pageToGrid([])).toEqual({ rows: [], columns: 0 });
  });
});

describe("mergeDisjointColumns", () => {
  it("keeps sparse columns apart when the gutter between them is wide (debit and credit)", () => {
    const rows = [
      ["Debit", "Credit"],
      ["10", ""],
      ["", "20"],
    ];
    expect(mergeDisjointColumns([["", ""], ["10", ""], ["", "20"]], [[100, 130], [170, 200]], 12).rows[1]).toEqual(["10", ""]);
    expect(mergeDisjointColumns(rows, [[100, 130], [170, 200]], 12).rows).toEqual(rows);
  });

  it("merges close columns that never share a row", () => {
    expect(mergeDisjointColumns([["Qty", ""], ["", "4"]], [[100, 120], [125, 135]], 12)).toEqual({ rows: [["Qty"], ["4"]], cols: [[100, 135]] });
  });
});

describe("numericValue", () => {
  it.each([
    ["1,234.50", 1234.5],
    ["42", 42],
    ["-3.5", -3.5],
    ["(45)", -45],
    ["$1,200", 1200],
    ["₹12,34,567", 1234567],
    ["12%", 0.12],
    [".5", 0.5],
  ])("reads %s as a number", (text, value) => {
    expect(numericValue(text)?.value).toBeCloseTo(value);
  });

  it.each(["00123", "12/03/2024", "N/A", "1,23", "", "-", "Total", "1.2.3"])("keeps %s as text", (text) => {
    expect(numericValue(text)).toBeNull();
  });
});

describe("padRows", () => {
  it("pads short rows to the widest", () => {
    expect(padRows([["a"], ["b", "c"]])).toEqual([["a", ""], ["b", "c"]]);
  });
});

/** A real PDF with a ruled table, drawn with pdf-lib, read back with pdf.js. */
async function tablePdf(rotate = 0): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const page = doc.addPage([595, 842]);
  page.drawText("Invoice summary", { x: 50, y: 780, size: 16, font: bold });
  const rows = [
    ["Item", "Qty", "Unit price", "Total"],
    ["Paper A4 ream", "4", "5.50", "22.00"],
    ["Blue pens (box)", "2", "3.25", "6.50"],
    ["Stapler", "1", "12.00", "12.00"],
  ];
  const xs = [50, 250, 330, 450];
  rows.forEach((r, i) => {
    const y = 730 - i * 22;
    r.forEach((cell, c) => page.drawText(cell, { x: xs[c], y, size: 11, font: i === 0 ? bold : font }));
    page.drawLine({ start: { x: 45, y: y - 6 }, end: { x: 540, y: y - 6 }, thickness: 0.5 });
  });
  page.drawText("Page 1", { x: 280, y: 40, size: 9, font });
  if (rotate) page.setRotation(degrees(rotate));
  return doc.save();
}

async function openPdf(bytes: Uint8Array) {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  return pdfjs.getDocument({ data: bytes.slice(), verbosity: 0 }).promise;
}

describe("extractTables (real PDF through pdf.js)", () => {
  it("rebuilds the table's rows and columns", async () => {
    const doc = await openPdf(await tablePdf());
    try {
      const res = await extractTables(doc, [1], { tableRowsOnly: true });
      expect(res.emptyPages).toEqual([]);
      expect(res.pages[0].rows).toEqual([
        ["Item", "Qty", "Unit price", "Total"],
        ["Paper A4 ream", "4", "5.50", "22.00"],
        ["Blue pens (box)", "2", "3.25", "6.50"],
        ["Stapler", "1", "12.00", "12.00"],
      ]);
    } finally {
      await doc.loadingTask.destroy();
    }
  });

  it("keeps the title and footer as one-cell rows when asked to", async () => {
    const doc = await openPdf(await tablePdf());
    try {
      const rows = (await extractTables(doc, [1])).pages[0].rows;
      expect(rows[0][0]).toBe("Invoice summary");
      expect(rows[rows.length - 1].filter(Boolean)).toEqual(["Page 1"]);
    } finally {
      await doc.loadingTask.destroy();
    }
  });

  it("counts text that shows sideways (a page turned with /Rotate) instead of misreading it", async () => {
    const doc = await openPdf(await tablePdf(90));
    try {
      const res = await extractTables(doc, [1]);
      expect(res.rotated).toBeGreaterThan(0);
      expect(res.sidewaysPages).toEqual([1]);
      expect(res.emptyPages).toEqual([]);
      expect(res.pages[0].rows).toEqual([]);
    } finally {
      await doc.loadingTask.destroy();
    }
  });

  it("reports a page with no text (a scan) instead of inventing rows", async () => {
    const blank = await PDFDocument.create();
    blank.addPage([595, 842]);
    const doc = await openPdf(await blank.save());
    try {
      const res = await extractTables(doc, [1]);
      expect(res.emptyPages).toEqual([1]);
      expect(res.pages[0].rows).toEqual([]);
    } finally {
      await doc.loadingTask.destroy();
    }
  });
});
