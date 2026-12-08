// Copied from kissthepdf-web/src/features/tools/business/finance/formulas.test.ts by scripts/sync-from-web.mjs (source sha256 8a9632b85a33).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import {
  amortize,
  cagr,
  compoundGrowth,
  doublingYears,
  fdMaturity,
  inflate,
  loanPayment,
  lumpsumValue,
  ppfSchedule,
  rdMaturity,
  savingsNeeded,
  simpleInterest,
  sipClosedForm,
  sipValue,
  splitBill,
  stackedDiscount,
  unitPrice,
} from "./formulas";

describe("interest", () => {
  it("simple interest: 10,000 at 8% for 3 years = 2,400", () => {
    expect(simpleInterest(10000, 8, 3)).toBe(2400);
  });
  it("compound interest: 10,000 at 10% yearly for 2 years = 12,100", () => {
    expect(compoundGrowth(10000, 10, 2, 1).final).toBeCloseTo(12100, 6);
  });
  it("monthly compounding beats yearly: 10,000 at 10% for 2 years = 12,203.91", () => {
    expect(compoundGrowth(10000, 10, 2, 12).final).toBeCloseTo(12203.91, 2);
  });
  it("contributions: 0 principal, 100/month at 0% for 1 year = 1,200", () => {
    const r = compoundGrowth(0, 0, 1, 12, 100);
    expect(r.final).toBeCloseTo(1200, 8);
    expect(r.rows).toHaveLength(1);
  });
  it("contributions match the ordinary annuity formula", () => {
    // 1,000/month at 12% compounded monthly for 10 years: 1000·((1.01^120 − 1)/0.01) = 230,038.69
    expect(compoundGrowth(0, 12, 10, 12, 1000).final).toBeCloseTo(230038.69, 1);
  });
  it("lumpsum: 1,00,000 at 12% for 10 years = 3,10,584.82", () => {
    expect(lumpsumValue(100000, 12, 10)).toBeCloseTo(310584.82, 1);
  });
});

describe("SIP", () => {
  it("10,000/month at 12% for 10 years = 23,23,391", () => {
    expect(Math.round(sipValue(10000, 12, 10).final)).toBe(2323391);
    expect(Math.round(sipClosedForm(10000, 12, 120))).toBe(2323391);
    expect(sipValue(10000, 12, 10).invested).toBe(1200000);
  });
  it("step-up raises the instalment each year", () => {
    const r = sipValue(1000, 0, 2, 10);
    expect(r.invested).toBeCloseTo(12000 + 13200, 6);
    expect(r.rows[1].deposits).toBeCloseTo(13200, 6);
  });
});

describe("loans", () => {
  it("1,00,000 at 12% for 12 months: EMI 8,884.88, interest 6,618.55", () => {
    expect(loanPayment(100000, 12, 12)).toBeCloseTo(8884.88, 2);
    const a = amortize(100000, 12, 12);
    expect(a.rows).toHaveLength(12);
    expect(a.totalInterest).toBeCloseTo(6618.55, 1);
    expect(a.rows[11].balance).toBe(0);
  });
  it("US mortgage: 200,000 at 6.5% for 30 years = 1,264.14/month", () => {
    expect(loanPayment(200000, 6.5, 360)).toBeCloseTo(1264.14, 2);
  });
  it("extra payments shorten the loan and cut interest", () => {
    const base = amortize(200000, 6.5, 360);
    const extra = amortize(200000, 6.5, 360, 200);
    expect(extra.rows.length).toBeLessThan(base.rows.length);
    expect(extra.totalInterest).toBeLessThan(base.totalInterest);
  });
  it("0% loan divides evenly", () => {
    expect(loanPayment(1200, 0, 12)).toBe(100);
  });
});

describe("growth rates", () => {
  it("CAGR: 100 → 200 in 5 years = 14.87%", () => {
    expect(cagr(100, 200, 5)).toBeCloseTo(0.148698, 5);
  });
  it("doubling at 8% takes 9.006 years (rule of 72 says 9)", () => {
    expect(doublingYears(8)).toBeCloseTo(9.006, 3);
  });
  it("inflation: 1,000 at 6% for 10 years costs 1,790.85", () => {
    const r = inflate(1000, 6, 10);
    expect(r.futureCost).toBeCloseTo(1790.85, 2);
    expect(r.purchasingPower).toBeCloseTo(558.39, 2);
  });
  it("savings goal: 10 lakh in 10 years at 12% needs 4,347.09/month", () => {
    expect(savingsNeeded(1000000, 0, 12, 120)).toBeCloseTo(4347.09, 2);
    expect(savingsNeeded(1200, 0, 0, 12)).toBe(100);
  });
});

describe("Indian deposits", () => {
  it("FD: 1,00,000 at 7% for 5 years, quarterly = 1,41,477.82", () => {
    expect(fdMaturity(100000, 7, 5, 4)).toBeCloseTo(141477.82, 2);
    expect(fdMaturity(100000, 7, 1, 0)).toBe(107000);
  });
  it("RD matches the closed form R·((1+i)^n − 1)/(1 − (1+i)^(−1/3))", () => {
    const i = 7 / 400;
    const n = 20; // quarters in 5 years
    const closed = (5000 * (Math.pow(1 + i, n) - 1)) / (1 - Math.pow(1 + i, -1 / 3));
    expect(rdMaturity(5000, 7, 60)).toBeCloseTo(closed, 4);
    expect(Math.round(rdMaturity(5000, 7, 60))).toBe(359664);
  });
  it("PPF: 1,50,000/year at 7.1% for 15 years = 40,68,209", () => {
    const r = ppfSchedule(150000, 7.1, 15);
    expect(Math.round(r.final)).toBe(4068209);
    expect(r.invested).toBe(2250000);
  });
});

describe("shopping", () => {
  it("20% then 10% off 1,000 = 720 (28% total)", () => {
    expect(stackedDiscount(1000, 20, 10)).toBeCloseTo(720, 8);
  });
  it("split bill: equal shares with no personal items", () => {
    const s = splitBill(300, 10, 0, [{ name: "A", own: 0 }, { name: "B", own: 0 }, { name: "C", own: 0 }]);
    expect(s.map((x) => x.total)).toEqual([110, 110, 110]);
  });
  it("split bill: personal items are added to the right person", () => {
    const s = splitBill(100, 0, 10, [{ name: "A", own: 40 }, { name: "B", own: 0 }]);
    expect(s[0].base).toBe(70);
    expect(s[1].base).toBe(30);
    expect(s[0].total + s[1].total).toBeCloseTo(110, 8);
  });
  it("unit price converts units", () => {
    expect(unitPrice(100, 1, "kg")).toBeCloseTo(0.1, 10);
    expect(unitPrice(50, 500, "g")).toBeCloseTo(0.1, 10);
  });
});
