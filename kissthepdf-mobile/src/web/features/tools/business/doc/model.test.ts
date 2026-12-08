// Copied from kissthepdf-web/src/features/tools/business/doc/model.test.ts by scripts/sync-from-web.mjs (source sha256 4b7d08d14ed1).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { sampleDoc } from "./samples";
import { addDays, computeTotals, createDoc, isInterState, newItem, nextNumber, normalizeDoc, validateGstin, type DocData, type Item } from "./model";

const today = "2026-12-02";
function doc(patch: Partial<DocData> = {}, items: Partial<Item>[] = []): DocData {
  const d = createDoc(patch.kind ?? "invoice", { currency: "INR", today, taxMode: patch.taxMode });
  const out = { ...d, ...patch };
  out.items = items.map((it) => ({ ...newItem(out), ...it }));
  return out;
}

describe("GSTIN", () => {
  it("accepts a valid GSTIN and reads the state", () => {
    expect(validateGstin("27AAPFU0939F1ZV")).toEqual({ ok: true, state: "27" });
    expect(validateGstin(" 27aapfu0939f1zv ").ok).toBe(true);
    expect(validateGstin("").ok).toBe(true);
  });
  it("rejects bad check digits and formats", () => {
    expect(validateGstin("27AAPFU0939F1ZX").ok).toBe(false);
    expect(validateGstin("27AAPFU0939F1Z").message).toMatch(/15 characters/);
    expect(validateGstin("ZZAAPFU0939F1ZV").ok).toBe(false);
  });
});

describe("computeTotals", () => {
  it("splits intra-state GST into CGST and SGST", () => {
    const d = doc({ taxMode: "gst", from: { ...doc().from, state: "29" }, to: { ...doc().to, state: "29" }, roundOff: false }, [
      { qty: 2, rate: 500, taxPct: 18 },
      { qty: 1, rate: 1000, taxPct: 5 },
    ]);
    const t = computeTotals(d);
    expect(t.taxable).toBe(2000);
    expect(t.tax).toBe(230);
    expect(t.interState).toBe(false);
    expect(t.taxRows.map((r) => [r.label, r.amount])).toEqual([
      ["CGST @ 2.5%", 25],
      ["SGST @ 2.5%", 25],
      ["CGST @ 9%", 90],
      ["SGST @ 9%", 90],
    ]);
    expect(t.total).toBe(2230);
  });
  it("uses IGST between states (state taken from GSTIN when not chosen)", () => {
    const d = doc({ taxMode: "gst", from: { ...doc().from, taxId: "27AAPFU0939F1ZV" }, to: { ...doc().to, state: "29" } }, [{ qty: 1, rate: 1000, taxPct: 18 }]);
    expect(isInterState(d)).toBe(true);
    const t = computeTotals(d);
    expect(t.taxRows).toEqual([{ label: "IGST @ 18%", amount: 180 }]);
  });
  it("applies discounts before tax and rounds off to the rupee", () => {
    const d = doc({ taxMode: "gst", gstSplit: "inter", roundOff: true }, [{ qty: 3, rate: 333.33, taxPct: 18, discountPct: 10 }]);
    const t = computeTotals(d);
    expect(t.gross).toBe(999.99);
    expect(t.discount).toBe(100);
    expect(t.taxable).toBe(899.99);
    expect(t.tax).toBe(162);
    expect(t.roundOff).toBe(0.01);
    expect(t.total).toBe(1062);
  });
  it("backs tax out of tax-inclusive prices", () => {
    const d = doc({ taxMode: "vat", pricesIncludeTax: true, currency: "GBP", roundOff: false }, [{ qty: 1, rate: 120, taxPct: 20 }]);
    const t = computeTotals(d);
    expect(t.taxable).toBe(100);
    expect(t.tax).toBe(20);
    expect(t.total).toBe(120);
    expect(t.lines[0].amount).toBe(120);
    expect(t.taxRows[0].label).toBe("VAT @ 20%");
  });
  it("adds shipping and subtracts payments", () => {
    const d = doc({ taxMode: "sales", taxLabel: "HST", shipping: 15, amountPaid: 50, roundOff: false }, [{ qty: 4, rate: 25, taxPct: 13 }]);
    const t = computeTotals(d);
    expect(t.taxRows[0]).toEqual({ label: "HST @ 13%", amount: 13 });
    expect(t.total).toBe(128);
    expect(t.balance).toBe(78);
  });
  it("ignores tax when the mode is none", () => {
    const t = computeTotals(doc({ taxMode: "none", roundOff: false }, [{ qty: 2, rate: 10, taxPct: 18 }]));
    expect(t.tax).toBe(0);
    expect(t.total).toBe(20);
  });
  it("totals hours on a timesheet", () => {
    const t = computeTotals(doc({ kind: "timesheet", taxMode: "none", roundOff: false }, [{ qty: 6, rate: 50 }, { qty: 2.5, rate: 50 }]));
    expect(t.qty).toBe(8.5);
    expect(t.total).toBe(425);
  });
  it("groups expenses by category and nets the advance", () => {
    const t = computeTotals(
      doc({ kind: "expense-report", amountPaid: 100, roundOff: false }, [
        { category: "Travel", rate: 220, qty: 5 },
        { category: "Meals", rate: 30 },
        { category: "Travel", rate: 40 },
      ])
    );
    expect(t.total).toBe(290);
    expect(t.byCategory).toEqual([
      { category: "Travel", amount: 260 },
      { category: "Meals", amount: 30 },
    ]);
    expect(t.balance).toBe(190);
  });
  it("has no money on a packing slip", () => {
    const t = computeTotals(doc({ kind: "packing-slip", shipping: 10 }, [{ qty: 12, rate: 99 }, { qty: 3 }]));
    expect(t.total).toBe(0);
    expect(t.qty).toBe(15);
  });
});

describe("helpers", () => {
  it("increments document numbers", () => {
    expect(nextNumber("INV-009")).toBe("INV-010");
    expect(nextNumber("2026/99")).toBe("2026/100");
    expect(nextNumber("Q-7-A")).toBe("Q-8-A");
    expect(nextNumber("ABC")).toBe("ABC-2");
  });
  it("adds days across months", () => {
    expect(addDays("2026-12-25", 15)).toBe("2027-01-09");
  });
  it("defaults by kind and currency", () => {
    expect(createDoc("invoice", { currency: "INR", today }).title).toBe("Tax Invoice");
    expect(createDoc("invoice", { currency: "USD", today }).taxMode).toBe("none");
    expect(createDoc("quotation", { currency: "INR", today }).dueDate).toBe("2027-01-01");
    expect(createDoc("receipt", { currency: "INR", today }).taxMode).toBe("none");
  });
  it("fills missing fields of an old draft", () => {
    const d = normalizeDoc({ number: "INV-5", from: { name: "X" } as DocData["from"] }, "invoice", "INR", today);
    expect(d.number).toBe("INV-5");
    expect(d.from.address).toBe("");
    expect(d.items.length).toBe(1);
  });
  it("sample GSTIN is valid", () => {
    const s = sampleDoc(createDoc("invoice", { currency: "INR", today }));
    expect(validateGstin(s.from.taxId).ok).toBe(true);
  });
});

describe("GST halves", () => {
  it("keeps CGST and SGST equal on odd paise", () => {
    const base = createDoc("invoice", { currency: "INR", today });
    const d = { ...base, gstSplit: "intra" as const, roundOff: false, items: [{ ...newItem(base), qty: 2.5, rate: 1000.5, taxPct: 18 }] };
    const t = computeTotals(d);
    expect(t.taxRows.map((r) => r.amount)).toEqual([225.11, 225.11]);
    expect(t.tax).toBe(450.22);
    expect(t.total).toBe(2951.47);
  });
});
