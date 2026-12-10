import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";

import { parseCsv } from "@/features/tools/data/csv/csv-core";
import { REPORT_TEMPLATES } from "../templates/csv-report-templates";
import { buildCsvPdf, planColumns, wrapText, type CsvPdfOptions, type Measure } from "./csv-pdf";

const ROOT = resolve(__dirname, "../../../../..");
const fonts = async (url: string) => new Uint8Array(readFileSync(resolve(ROOT, "public", url.replace(/^\//, ""))));

/** Every character 0.5 em wide (bold 0.55 em). */
const mono: Measure = (text, size, bold) => Array.from(text).length * size * (bold ? 0.55 : 0.5);

async function pageTexts(bytes: Uint8Array): Promise<string[]> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const doc = await pdfjs.getDocument({ data: bytes.slice(), verbosity: 0 }).promise;
  try {
    const out: string[] = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      out.push(content.items.map((it) => ("str" in it ? it.str : "")).join(" "));
    }
    return out;
  } finally {
    await doc.loadingTask.destroy();
  }
}

describe("wrapText", () => {
  it("keeps short text on one line", () => {
    expect(wrapText("North America", 100, 10, mono)).toEqual(["North America"]);
  });

  it("wraps at spaces", () => {
    expect(wrapText("one two three four", 45, 10, mono)).toEqual(["one two", "three", "four"]);
  });

  it("splits a word longer than the line", () => {
    expect(wrapText("abcdefghij", 25, 10, mono)).toEqual(["abcde", "fghij"]);
  });

  it("keeps line breaks inside a cell", () => {
    expect(wrapText("a\nb", 100, 10, mono)).toEqual(["a", "b"]);
  });
});

describe("planColumns", () => {
  const headers = ["Name", "City", "Amount"];
  const rows = [
    ["Ada Lovelace", "London", "1200"],
    ["Grace Hopper", "Arlington", "75"],
  ];

  it("fills the available width when everything fits", () => {
    const plan = planColumns(headers, rows, 400, 10, 4, mono, false);
    expect(plan.widths.reduce((a, b) => a + b, 0)).toBeCloseTo(400);
    expect(plan.fontSize).toBe(10);
    // The longest column gets the most room.
    expect(plan.widths[0]).toBeGreaterThan(plan.widths[2]);
  });

  it("never gives a column less than its longest word when there is room for the minimums", () => {
    const long = [["Ada Lovelace Byron Countess", "London", "1200"], ...rows];
    const plan = planColumns(headers, long, 200, 10, 4, mono, false);
    expect(plan.widths[1]).toBeGreaterThanOrEqual(mono("Arlington", 10) + 8 - 0.01);
    expect(plan.widths[0]).toBeLessThan(mono("Ada Lovelace Byron Countess", 10) + 8);
    expect(plan.widths.reduce((a, b) => a + b, 0)).toBeCloseTo(200);
  });

  it("shrinks the font to fit the page width when asked", () => {
    const wide = [Array.from({ length: 12 }, (_, i) => `Column${i}`)];
    const plan = planColumns(wide[0], [wide[0]], 400, 10, 2, mono, true);
    expect(plan.fontSize).toBeLessThan(10);
    expect(plan.fontSize).toBeGreaterThanOrEqual(5);
    expect(plan.widths.reduce((a, b) => a + b, 0)).toBeCloseTo(400);
  });

  it("keeps the font size without fit to width", () => {
    const wide = Array.from({ length: 12 }, (_, i) => `Column${i}`);
    expect(planColumns(wide, [wide], 400, 10, 2, mono, false).fontSize).toBe(10);
  });
});

function options(csv: string, over: Partial<CsvPdfOptions> = {}): CsvPdfOptions {
  const t = parseCsv(csv);
  return {
    title: "Orders",
    subtitle: "orders.csv",
    headers: t.headers,
    rows: t.rows,
    showHeader: true,
    align: t.headers.map(() => "left"),
    pageSize: "a4",
    landscape: false,
    margin: 15,
    repeatHeader: true,
    fitWidth: true,
    pageNumbers: true,
    style: REPORT_TEMPLATES[0].style,
    ...over,
  };
}

const ORDERS = ["Order,Customer,City,Total", ...Array.from({ length: 150 }, (_, i) => `${1000 + i},Customer ${i},Zürich,${(i * 3.5).toFixed(2)}`)].join("\n");

describe("buildCsvPdf", () => {
  it("writes a PDF that pdf-lib opens, with the page size and orientation asked for", async () => {
    const res = await buildCsvPdf(options(ORDERS, { pageSize: "letter", landscape: true }), fonts);
    const doc = await PDFDocument.load(res.bytes);
    expect(doc.getPageCount()).toBe(res.pages);
    const { width, height } = doc.getPage(0).getSize();
    expect([Math.round(width), Math.round(height)]).toEqual([792, 612]);
    expect(doc.getTitle()).toBe("Orders");
  });

  it("spreads long tables over pages and repeats the header row", async () => {
    const res = await buildCsvPdf(options(ORDERS), fonts);
    expect(res.pages).toBeGreaterThan(1);
    const texts = await pageTexts(res.bytes);
    expect(texts[0]).toContain("Orders");
    expect(texts[0]).toContain("Zürich");
    for (const t of texts) expect(t).toContain("Customer");
    expect(texts[1]).toMatch(/Order\s+Customer\s+City\s+Total/);
    expect(texts[texts.length - 1]).toContain(`Page ${res.pages} of ${res.pages}`);
    // Every row made it in.
    expect(texts.join(" ")).toContain("Customer 149");
  });

  it("does not repeat the header when turned off", async () => {
    const texts = await pageTexts((await buildCsvPdf(options(ORDERS, { repeatHeader: false }), fonts)).bytes);
    expect(texts[1]).not.toMatch(/Order\s+Customer\s+City\s+Total/);
  });

  it("reports characters the font can't draw instead of dropping them silently", async () => {
    const res = await buildCsvPdf(options("Name,Note\nAda,こんにちは\nBob,ok"), fonts);
    expect(res.replaced).toBe(5);
    expect(res.missing).toContain("こ");
  });

  it("works with the standard serif and monospaced fonts", async () => {
    for (const font of ["times", "courier"] as const) {
      const res = await buildCsvPdf(options("A,B\n1,2", { style: { ...REPORT_TEMPLATES[0].style, font } }));
      expect((await PDFDocument.load(res.bytes)).getPageCount()).toBe(1);
    }
  });

  it("cuts a cell taller than a page and says so", async () => {
    const huge = `A,B\n"${Array.from({ length: 400 }, (_, i) => `line ${i}`).join("\n")}",x`;
    const res = await buildCsvPdf(options(huge), fonts);
    expect(res.truncatedCells).toBe(1);
  });
});

describe("report style templates", () => {
  it("ships at least 20 styles with unique ids and valid colours", () => {
    expect(REPORT_TEMPLATES.length).toBeGreaterThanOrEqual(20);
    expect(new Set(REPORT_TEMPLATES.map((t) => t.id)).size).toBe(REPORT_TEMPLATES.length);
    const hex = /^#[0-9a-f]{6}$/i;
    for (const t of REPORT_TEMPLATES) {
      const s = t.style;
      for (const c of [s.ink, s.muted, s.paper, s.headBg, s.headInk, s.rule, s.titleColor, s.zebra ?? "#000000", s.accent ?? "#000000"]) expect(c, t.id).toMatch(hex);
    }
  });

  it("every style renders a real PDF", async () => {
    // The standard font keeps this quick; the Noto path is covered above.
    for (const t of REPORT_TEMPLATES) {
      const res = await buildCsvPdf(options("Name,Total\nAda,1\nBob,2", { style: { ...t.style, font: t.style.font === "noto" ? "times" : t.style.font } }));
      expect(res.pages, t.id).toBe(1);
    }
  });
});
