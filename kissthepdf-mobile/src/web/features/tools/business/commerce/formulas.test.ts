// Copied from kissthepdf-web/src/features/tools/business/commerce/formulas.test.ts by scripts/sync-from-web.mjs (source sha256 9a7137df4a1b).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import {
  addTax,
  breakEven,
  commission,
  convertPay,
  costForMargin,
  cpc,
  cpm,
  freelanceRate,
  gstSplit,
  marginFromCostPrice,
  marginToMarkup,
  markupToMargin,
  priceForMargin,
  priceForMarkup,
  projectRevenue,
  ratePct,
  removeTax,
  roas,
  roi,
} from "./formulas";

describe("tax", () => {
  it("adds 18% GST to 1000", () => {
    expect(addTax(1000, 18)).toEqual({ base: 1000, tax: 180, total: 1180 });
  });
  it("removes 18% GST from 1180", () => {
    const r = removeTax(1180, 18);
    expect(r.base).toBeCloseTo(1000, 10);
    expect(r.tax).toBeCloseTo(180, 10);
  });
  it("removes 20% VAT from 120", () => {
    expect(removeTax(120, 20).base).toBeCloseTo(100, 10);
  });
  it("handles a 0% and 0.25% slab", () => {
    expect(addTax(500, 0).total).toBe(500);
    expect(addTax(10000, 0.25).tax).toBeCloseTo(25, 10);
  });
  it("splits GST into CGST/SGST or IGST", () => {
    expect(gstSplit(180, 18, "intra")).toEqual({ cgst: 90, sgst: 90, igst: 0, halfRate: 9 });
    expect(gstSplit(180, 18, "inter")).toEqual({ cgst: 0, sgst: 0, igst: 180, halfRate: 0 });
  });
});

describe("pricing", () => {
  it("margin and markup from cost 60 / price 100", () => {
    const r = marginFromCostPrice(60, 100);
    expect(r.profit).toBe(40);
    expect(r.marginPct).toBeCloseTo(40, 10);
    expect(r.markupPct).toBeCloseTo(66.6667, 3);
  });
  it("price for a 25% margin on cost 75 is 100", () => {
    expect(priceForMargin(75, 25)).toBeCloseTo(100, 10);
    expect(priceForMargin(75, 100)).toBeNaN();
    expect(costForMargin(100, 25)).toBeCloseTo(75, 10);
  });
  it("50% markup on 80 is 120", () => {
    expect(priceForMarkup(80, 50)).toBe(120);
  });
  it("converts markup and margin", () => {
    expect(markupToMargin(50)).toBeCloseTo(33.3333, 3);
    expect(marginToMarkup(33.333333333)).toBeCloseTo(50, 3);
    expect(marginToMarkup(20)).toBeCloseTo(25, 10);
  });
});

describe("break-even", () => {
  it("fixed 10000, price 50, variable 30 → 500 units, 25000 revenue", () => {
    const r = breakEven(10000, 50, 30);
    expect(r.units).toBe(500);
    expect(r.revenue).toBe(25000);
    expect(r.ratioPct).toBe(40);
  });
  it("never breaks even when price ≤ variable cost", () => {
    expect(breakEven(1000, 10, 12).units).toBe(Infinity);
  });
});

describe("revenue projection", () => {
  it("compounds 10% growth over 3 periods", () => {
    const r = projectRevenue(1000, 10, 3);
    expect(r.rows.map((x) => Math.round(x.revenue * 100) / 100)).toEqual([1000, 1100, 1210]);
    expect(r.total).toBeCloseTo(3310, 8);
    expect(r.last).toBeCloseTo(1210, 8);
  });
});

describe("commission", () => {
  it("flat 5% of 200000", () => {
    expect(commission(200000, 5).total).toBe(10000);
  });
  it("tiered: 5% up to 100000, 8% above", () => {
    const r = commission(150000, 5, 100000, 8);
    expect(r.onBase).toBe(5000);
    expect(r.onAbove).toBe(4000);
    expect(r.total).toBe(9000);
    expect(r.effectivePct).toBe(6);
  });
});

describe("salary", () => {
  it("$25/hour at 8h × 5d × 52w = $52,000/year", () => {
    const r = convertPay(25, "hour", 8, 5);
    expect(r.year).toBe(52000);
    expect(r.month).toBeCloseTo(4333.33, 2);
    expect(r.week).toBe(1000);
    expect(r.day).toBe(200);
  });
  it("₹12,00,000/year back to hourly", () => {
    const r = convertPay(1200000, "year", 8, 5);
    expect(r.hour).toBeCloseTo(576.923, 3);
    expect(r.month).toBeCloseTo(100000, 6);
  });
});

describe("freelance rate", () => {
  it("60k take-home, 10k expenses, 25% tax, 25h × 46w", () => {
    const r = freelanceRate({ takeHome: 60000, expenses: 10000, taxPct: 25, billableHoursPerWeek: 25, weeksOff: 6 })!;
    expect(r.preTax).toBe(80000);
    expect(r.revenue).toBe(90000);
    expect(r.hours).toBe(1150);
    expect(r.hourly).toBeCloseTo(78.26, 2);
  });
  it("returns null for impossible inputs", () => {
    expect(freelanceRate({ takeHome: 1, expenses: 0, taxPct: 100, billableHoursPerWeek: 20, weeksOff: 0 })).toBeNull();
    expect(freelanceRate({ takeHome: 1, expenses: 0, taxPct: 10, billableHoursPerWeek: 20, weeksOff: 52 })).toBeNull();
  });
});

describe("roi / roas", () => {
  it("10000 → 15000 over 3 years", () => {
    const r = roi(10000, 15000, 3);
    expect(r.roiPct).toBe(50);
    expect(r.annualPct).toBeCloseTo(14.4714, 3);
  });
  it("doubling in 1 year is 100% annualised", () => {
    expect(roi(100, 200, 1).annualPct).toBeCloseTo(100, 10);
  });
  it("ROAS 4x with 40% margin is profitable", () => {
    const r = roas(20000, 5000, 40);
    expect(r.roas).toBe(4);
    expect(r.breakEvenRoas).toBe(2.5);
    expect(r.profit).toBe(3000);
    expect(r.acos).toBe(25);
  });
});

describe("rates", () => {
  it("conversion rate and CTR", () => {
    expect(ratePct(35, 1000)).toBeCloseTo(3.5, 10);
    expect(ratePct(1, 0)).toBeNaN();
  });
  it("CPM", () => {
    expect(cpm.cpm(500, 100000)).toBe(5);
    expect(cpm.cost(5, 100000)).toBe(500);
    expect(cpm.impressions(500, 5)).toBe(100000);
  });
  it("CPC", () => {
    expect(cpc.cpc(300, 120)).toBe(2.5);
    expect(cpc.cost(2.5, 120)).toBe(300);
    expect(cpc.clicks(300, 2.5)).toBe(120);
  });
});
