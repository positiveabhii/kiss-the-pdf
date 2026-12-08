import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { applyTemplate, computeTotals, createDoc, newItem, type DocKind, type TaxMode } from "./model";
import { docDate, docMoney, hsnGroups, renderDocument, type FontLoader } from "./pdf";
import { sampleDoc } from "./samples";
import { TEMPLATES } from "./templates";

const fonts: FontLoader = async (p) => readFileSync(join(process.cwd(), "public", p));
const today = "2026-12-02";

function make(kind: DocKind, template: string, currency = "INR", taxMode?: TaxMode) {
  const base = applyTemplate(createDoc(kind, { currency, today, taxMode }), template);
  return sampleDoc(base);
}

describe("renderDocument: every template and document type", () => {
  for (const tpl of TEMPLATES) {
    for (const kind of tpl.kinds) {
      it(`${tpl.id} renders a GST ${kind}`, async () => {
        const d = { ...make(kind, tpl.id, "INR", "gst"), amountPaid: kind === "receipt" ? 0 : 500 };
        const r = await renderDocument(d, computeTotals(d), fonts);
        const pdf = await PDFDocument.load(r.bytes);
        expect(r.missing).toEqual([]);
        expect(pdf.getTitle()).toContain(d.number);
        if (tpl.style.roll) {
          const { width, height } = pdf.getPage(0).getMediaBox();
          expect(width).toBeCloseTo((tpl.style.roll * 72) / 25.4, 1);
          expect(height).toBeLessThan(1400);
          expect(height).toBeGreaterThan(300);
        } else expect(pdf.getPageCount()).toBe(1);
      }, 20_000);
    }
  }
});

describe("renderDocument: other tax modes and page sizes", () => {
  const modes: [string, TaxMode, "A4" | "Letter"][] = [["EUR", "vat", "A4"], ["USD", "sales", "Letter"], ["GBP", "none", "Letter"]];
  for (const tpl of TEMPLATES) {
    const kind = tpl.kinds[0];
    for (const [currency, taxMode, pageSize] of modes) {
      it(`${tpl.id} ${kind} with ${taxMode} on ${pageSize}`, async () => {
        const d = { ...make(kind, tpl.id, currency, taxMode), pageSize };
        const r = await renderDocument(d, computeTotals(d), fonts);
        const pdf = await PDFDocument.load(r.bytes);
        expect(r.missing).toEqual([]);
        if (!tpl.style.roll) expect(pdf.getPage(0).getWidth()).toBe(pageSize === "Letter" ? 612 : 595.28);
      }, 20_000);
    }
  }

  it("renders inter-state IGST with per-line tax columns", async () => {
    const d = { ...make("invoice", "gst-tax-invoice", "INR", "gst"), gstSplit: "inter" as const };
    const t = computeTotals(d);
    expect(t.interState).toBe(true);
    const r = await renderDocument(d, t, fonts);
    expect(r.pages).toBe(1);
  });
});

describe("renderDocument: pagination", () => {
  for (const id of ["classic", "boxed-ledger", "gst-tax-invoice", "sidebar", "export", "modern"]) {
    it(`${id} paginates long item lists`, async () => {
      const base = applyTemplate(createDoc("invoice", { currency: "INR", today, taxMode: "gst" }), id);
      const d = { ...base, items: Array.from({ length: 80 }, (_, i) => ({ ...newItem(base), description: `Line item ${i + 1} with a description long enough to wrap onto a second line in the table`, code: "998314", qty: 1, rate: 10, taxPct: 18 })) };
      const r = await renderDocument(d, computeTotals(d), fonts);
      expect(r.pages).toBeGreaterThan(2);
    }, 20_000);
  }

  it("keeps a long thermal receipt on one continuous page", async () => {
    const base = applyTemplate(createDoc("receipt", { currency: "INR", today }), "thermal-58");
    const d = { ...base, items: Array.from({ length: 60 }, (_, i) => ({ ...newItem(base), description: `Item ${i + 1}`, qty: 1, rate: 10 })) };
    const r = await renderDocument(d, computeTotals(d), fonts);
    const pdf = await PDFDocument.load(r.bytes);
    expect(pdf.getPageCount()).toBe(1);
    expect(pdf.getPage(0).getMediaBox().height).toBeGreaterThan(1100);
  });

  it("reports characters the font can't draw", async () => {
    const base = createDoc("invoice", { currency: "INR", today });
    const d = { ...base, from: { ...base.from, name: "शर्मा ट्रेडर्स" } };
    const r = await renderDocument(d, computeTotals(d), fonts);
    expect(r.missing.length).toBeGreaterThan(0);
  });

  it("falls back to Noto for characters a template font lacks", async () => {
    const d = { ...make("invoice", "elegant-serif", "EUR", "vat"), notes: "Спасибо · Ελλάδα · ₹ € £ ¥" };
    const r = await renderDocument(d, computeTotals(d), fonts);
    expect(r.missing).toEqual([]);
  });
});

describe("hsnGroups", () => {
  it("groups taxable value and tax by HSN/SAC and rate", () => {
    const base = createDoc("invoice", { currency: "INR", today, taxMode: "gst" });
    const d = { ...base, roundOff: false, items: [
      { ...newItem(base), code: "9405", qty: 2, rate: 100, taxPct: 18 },
      { ...newItem(base), code: "9405", qty: 1, rate: 50, taxPct: 18 },
      { ...newItem(base), code: "1006", qty: 1, rate: 1000, taxPct: 5 },
    ] };
    expect(hsnGroups(d, computeTotals(d))).toEqual([
      { code: "9405", rate: 18, taxable: 250, tax: 45 },
      { code: "1006", rate: 5, taxable: 1000, tax: 50 },
    ]);
  });
});

describe("formatting", () => {
  it("formats dates without locale ambiguity", () => {
    expect(docDate("2026-12-02")).toBe("2 Dec 2026");
    expect(docDate("")).toBe("");
  });
  it("uses Indian grouping for rupees", () => {
    expect(docMoney(1234567.5, "INR")).toBe("₹12,34,567.50");
  });
});
