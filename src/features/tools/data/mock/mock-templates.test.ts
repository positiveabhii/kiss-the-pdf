import { describe, expect, it } from "vitest";
import { faker } from "@faker-js/faker/locale/en";
import { evalFormula, generateRows, parseOptions, validateFields, type MockField } from "./mock-core";
import { gstinCheckChar, IN_PLACES } from "./mock-india";
import { MOCK_TEMPLATES } from "./mock-templates";

const withKeys = (fs: Omit<MockField, "key">[]): MockField[] => fs.map((f, i) => ({ ...f, key: String(i) }));

describe("mock templates", () => {
  it("ships at least 24 unique, valid templates", () => {
    expect(MOCK_TEMPLATES.length).toBeGreaterThanOrEqual(24);
    expect(new Set(MOCK_TEMPLATES.map((t) => t.id)).size).toBe(MOCK_TEMPLATES.length);
    for (const t of MOCK_TEMPLATES) {
      expect(validateFields(withKeys(t.fields)), t.id).toBeNull();
      expect(t.description && t.group && t.table, t.id).toBeTruthy();
    }
  });
  it("every template generates complete rows", () => {
    for (const t of MOCK_TEMPLATES) {
      const rows = generateRows(faker, withKeys(t.fields), 25, 11);
      expect(rows).toHaveLength(25);
      for (const r of rows) for (const f of t.fields) expect(r[f.name], `${t.id}.${f.name}`).not.toBeUndefined();
    }
  });
  it("calculated columns agree with their inputs", () => {
    const orders = MOCK_TEMPLATES.find((t) => t.id === "ecommerce-orders")!;
    for (const r of generateRows(faker, withKeys(orders.fields), 50, 3)) {
      expect(r.total).toBeCloseTo((r.quantity as number) * (r.unit_price as number), 2);
    }
    const gst = MOCK_TEMPLATES.find((t) => t.id === "india-gst-invoices")!;
    for (const r of generateRows(faker, withKeys(gst.fields), 50, 3)) {
      expect(r.invoice_total).toBeCloseTo((r.taxable_value as number) * (1 + Number(r.gst_rate)), 1);
    }
  });
  it("Indian rows keep city, state, PIN, GSTIN state code and PAN consistent", () => {
    const vendors = MOCK_TEMPLATES.find((t) => t.id === "india-vendors")!;
    for (const r of generateRows(faker, withKeys(vendors.fields), 100, 9)) {
      const place = IN_PLACES.find((p) => p.city === r.city)!;
      expect(place.state).toBe(r.state);
      expect(String(r.pin)).toMatch(new RegExp(`^${place.pin}\\d{3}$`));
      const gstin = String(r.gstin);
      expect(gstin).toMatch(/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/);
      expect(gstin.slice(0, 2)).toBe(place.gst);
      expect(gstin.slice(2, 12)).toBe(r.pan);
      expect(gstinCheckChar(gstin.slice(0, 14))).toBe(gstin[14]);
      expect(String(r.mobile)).toMatch(/^\+91 [6-9]\d{4} \d{5}$/);
    }
  });
});

describe("helpers", () => {
  it("computes the GSTIN check character", () => {
    // Widely published sample GSTIN.
    expect(gstinCheckChar("27AAPFU0939F1Z")).toBe("V");
  });
  it("parses weighted options", () => {
    expect(parseOptions("paid=70, pending = 20,  draft")).toEqual([
      { value: "paid", weight: 70 },
      { value: "pending", weight: 20 },
      { value: "draft", weight: 1 },
    ]);
  });
  it("weights skew the distribution", () => {
    const rows = generateRows(faker, [{ key: "a", name: "s", type: "enum", blankPct: 0, options: "a=95, b=5" }], 2000, 5);
    const a = rows.filter((r) => r.s === "a").length;
    expect(a).toBeGreaterThan(1800);
  });
  it("evaluates simple formulas", () => {
    expect(evalFormula("qty * price", { qty: 3, price: 2.5 })).toBe(7.5);
    expect(evalFormula("a - 10", { a: 25 })).toBe(15);
    expect(evalFormula("a / b", { a: 1, b: 0 })).toBeNull();
    expect(evalFormula("nonsense", {})).toBeNull();
  });
  it("fills patterns", () => {
    const [r] = generateRows(faker, [{ key: "a", name: "p", type: "pattern", blankPct: 0, pattern: "AB-##-??" }], 1, 1);
    expect(String(r.p)).toMatch(/^AB-\d{2}-[A-Z]{2}$/);
  });
});
