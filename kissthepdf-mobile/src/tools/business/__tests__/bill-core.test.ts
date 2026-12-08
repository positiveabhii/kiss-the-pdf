import { describe, expect, it } from "vitest";
import { compareUnitPrices, computeSplit } from "../bill-core";

describe("split bill", () => {
  it("splits equally with tax and tip", () => {
    const r = computeSplit({ subtotal: "3600", tax: "5", tip: "10", tipOnTax: false, people: [{ name: "A", own: "" }, { name: "B", own: "" }, { name: "", own: "" }] });
    if ("error" in r) throw new Error(r.error);
    expect(r.equal).toBe(true);
    // 1200 each + 5% tax (60) + 10% tip on food (120) = 1380.
    expect(r.shares.map((s) => s.total)).toEqual([1380, 1380, 1380]);
    expect(r.shares[2].name).toBe("Person 3");
    expect(r.total).toBe(4140);
  });

  it("adds personal items and tips on tax when asked", () => {
    const r = computeSplit({ subtotal: "1000", tax: "10", tip: "10", tipOnTax: true, people: [{ name: "A", own: "400" }, { name: "B", own: "" }] });
    if ("error" in r) throw new Error(r.error);
    // Shared 600 → 300 each. A: 700 food, 70 tax, tip 10% of 770 = 77 → 847. B: 300 + 30 + 33 = 363.
    expect(r.shares[0].total).toBeCloseTo(847, 10);
    expect(r.shares[1].total).toBeCloseTo(363, 10);
    expect(r.total).toBeCloseTo(1210, 10);
  });

  it("explains bad input", () => {
    const base = { tax: "0", tip: "0", tipOnTax: false, people: [{ name: "A", own: "" }] };
    expect(computeSplit({ ...base, subtotal: "" })).toEqual({ error: expect.stringMatching(/subtotal/) });
    expect(computeSplit({ ...base, subtotal: "10", tip: "-1" })).toEqual({ error: expect.stringMatching(/negative/) });
    expect(computeSplit({ ...base, subtotal: "10", people: [{ name: "A", own: "20" }] })).toEqual({ error: expect.stringMatching(/more than the subtotal/) });
  });
});

describe("unit price", () => {
  it("ranks the cheapest per kg across g and kg", () => {
    const r = compareUnitPrices([
      { id: 1, name: "Small pack", price: "95", qty: "500", unit: "g" },
      { id: 2, name: "Family pack", price: "340", qty: "2", unit: "kg" },
    ]);
    if ("error" in r) throw new Error(r.error);
    expect(r.best.item.name).toBe("Family pack");
    expect(r.best.per * r.show.per).toBeCloseTo(170, 10); // per kg
    expect(r.ranked[1].per * r.show.per).toBeCloseTo(190, 10);
    expect(r.ranked[1].morePct).toBeCloseTo((190 / 170 - 1) * 100, 10);
    expect(r.savingPct).toBeCloseTo((1 - 170 / 190) * 100, 10);
  });

  it("refuses mixed kinds of unit and empty lists", () => {
    expect(compareUnitPrices([{ id: 1, name: "a", price: "1", qty: "1", unit: "g" }, { id: 2, name: "b", price: "1", qty: "1", unit: "ml" }])).toEqual({ error: expect.stringMatching(/same kind/) });
    expect(compareUnitPrices([{ id: 1, name: "a", price: "", qty: "1", unit: "g" }])).toEqual({ error: expect.stringMatching(/at least one/) });
  });
});

describe("discount and rule of 72 formulas (used by the website's own calculator screens)", () => {
  it("stacks discounts and finds the exact doubling time", async () => {
    const { stackedDiscount, doublingYears } = await import("@web/features/tools/business/finance/formulas");
    expect(stackedDiscount(1000, 20, 10)).toBeCloseTo(720, 10);
    expect(doublingYears(8)).toBeCloseTo(Math.log(2) / Math.log(1.08), 10);
  });
});
