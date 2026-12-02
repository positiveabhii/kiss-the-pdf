import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { computeTotals, createDoc, KINDS, newItem, sampleDoc, type DocKind, type Template } from "./model";
import { docDate, docMoney, renderDocument } from "./pdf";

const fonts = {
  regular: readFileSync(join(process.cwd(), "public/fonts/NotoSans-Regular.ttf")),
  bold: readFileSync(join(process.cwd(), "public/fonts/NotoSans-Bold.ttf")),
};
const today = "2026-12-02";

describe("renderDocument", () => {
  for (const kind of Object.keys(KINDS) as DocKind[]) {
    for (const template of ["classic", "modern", "minimal"] as Template[]) {
      it(`renders a ${template} ${kind}`, async () => {
        const d = { ...sampleDoc(createDoc(kind, { currency: "INR", today })), template, amountPaid: 500 };
        const r = await renderDocument(d, computeTotals(d), fonts);
        const pdf = await PDFDocument.load(r.bytes);
        expect(pdf.getPageCount()).toBe(1);
        expect(r.missing).toEqual([]);
        expect(pdf.getTitle()).toContain(d.number);
      });
    }
  }

  it("paginates long item lists", async () => {
    const base = createDoc("invoice", { currency: "EUR", today });
    const d = { ...base, items: Array.from({ length: 80 }, (_, i) => ({ ...newItem(base), description: `Line item ${i + 1} with a description long enough to wrap onto a second line in the table`, qty: 1, rate: 10 })) };
    const r = await renderDocument(d, computeTotals(d), fonts);
    expect(r.pages).toBeGreaterThan(2);
  });

  it("reports characters the font can't draw", async () => {
    const base = createDoc("invoice", { currency: "INR", today });
    const d = { ...base, from: { ...base.from, name: "शर्मा ट्रेडर्स" } };
    const r = await renderDocument(d, computeTotals(d), fonts);
    expect(r.missing.length).toBeGreaterThan(0);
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
