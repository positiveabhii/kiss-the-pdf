// Copied from kissthepdf-web/src/features/tools/business/finance/formulas.ts by scripts/sync-from-web.mjs (source sha256 1aa9cc16502c).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Pure finance formulas for the Business calculators. No formatting, no UI:
 * every function takes plain numbers (rates as percentages, e.g. 7.1 for 7.1%)
 * and is unit-tested in formulas.test.ts against known published values.
 */

/** Simple interest: P × R × T / 100. */
export function simpleInterest(principal: number, ratePct: number, years: number): number {
  return (principal * ratePct * years) / 100;
}

/** Monthly rate equivalent to `ratePct` compounded `perYear` times a year. */
export function monthlyEffectiveRate(ratePct: number, perYear: number): number {
  return Math.pow(1 + ratePct / 100 / perYear, perYear / 12) - 1;
}

export type YearRow = { year: number; deposits: number; interest: number; balance: number };

/**
 * Compound interest with optional monthly contributions (paid at the end of
 * each month). Interest compounds `perYear` times a year; contributions earn
 * the equivalent monthly rate. Returns the year-by-year growth.
 */
export function compoundGrowth(principal: number, ratePct: number, years: number, perYear: number, monthly = 0): { final: number; deposits: number; interest: number; rows: YearRow[] } {
  const months = Math.round(years * 12);
  const r = monthlyEffectiveRate(ratePct, perYear);
  let balance = principal;
  let deposits = principal;
  const rows: YearRow[] = [];
  let yearInterest = 0;
  let yearDeposits = 0;
  for (let m = 1; m <= months; m++) {
    const int = balance * r;
    balance += int + monthly;
    deposits += monthly;
    yearInterest += int;
    yearDeposits += monthly;
    if (m % 12 === 0 || m === months) {
      rows.push({ year: Math.ceil(m / 12), deposits: yearDeposits, interest: yearInterest, balance });
      yearInterest = 0;
      yearDeposits = 0;
    }
  }
  return { final: balance, deposits, interest: balance - deposits, rows };
}

/** Lump sum growth with yearly compounding: P(1 + r)^t. */
export function lumpsumValue(principal: number, ratePct: number, years: number): number {
  return principal * Math.pow(1 + ratePct / 100, years);
}

/**
 * SIP future value. Instalments are paid at the start of each month (the
 * convention mutual-fund calculators use): FV = P·((1+i)^n − 1)/i·(1+i), with
 * i = yearly return / 12. `stepUpPct` raises the instalment once a year.
 */
export function sipValue(monthly: number, ratePct: number, years: number, stepUpPct = 0): { final: number; invested: number; rows: YearRow[] } {
  const i = ratePct / 12 / 100;
  const months = Math.round(years * 12);
  let balance = 0;
  let invested = 0;
  let amount = monthly;
  const rows: YearRow[] = [];
  let yd = 0;
  let yi = 0;
  for (let m = 1; m <= months; m++) {
    balance += amount;
    const int = balance * i;
    balance += int;
    invested += amount;
    yd += amount;
    yi += int;
    if (m % 12 === 0 || m === months) {
      rows.push({ year: Math.ceil(m / 12), deposits: yd, interest: yi, balance });
      yd = 0;
      yi = 0;
      amount = amount * (1 + stepUpPct / 100);
    }
  }
  return { final: balance, invested, rows };
}

/** Closed-form SIP future value without step-up (annuity due). */
export function sipClosedForm(monthly: number, ratePct: number, months: number): number {
  const i = ratePct / 12 / 100;
  if (i === 0) return monthly * months;
  return monthly * ((Math.pow(1 + i, months) - 1) / i) * (1 + i);
}

/** Level monthly payment on a reducing-balance loan. */
export function loanPayment(principal: number, annualRatePct: number, months: number): number {
  const r = annualRatePct / 12 / 100;
  if (r === 0) return principal / months;
  const f = Math.pow(1 + r, months);
  return (principal * r * f) / (f - 1);
}

export type AmortRow = { month: number; payment: number; principal: number; interest: number; extra: number; balance: number };

/** Monthly amortization schedule with an optional extra principal payment each month. */
export function amortize(principal: number, annualRatePct: number, months: number, extraMonthly = 0): { payment: number; rows: AmortRow[]; totalInterest: number; totalPaid: number } {
  const r = annualRatePct / 12 / 100;
  const payment = loanPayment(principal, annualRatePct, months);
  let balance = principal;
  let totalInterest = 0;
  let totalPaid = 0;
  const rows: AmortRow[] = [];
  for (let m = 1; m <= months && balance > 0.005; m++) {
    const interest = balance * r;
    const scheduled = Math.min(payment - interest, balance);
    const extra = Math.min(extraMonthly, balance - scheduled);
    balance -= scheduled + extra;
    if (balance < 0.005) balance = 0;
    totalInterest += interest;
    totalPaid += interest + scheduled + extra;
    rows.push({ month: m, payment: interest + scheduled, principal: scheduled, interest, extra, balance });
  }
  return { payment, rows, totalInterest, totalPaid };
}

/** CAGR as a fraction: (end / start)^(1 / years) − 1. */
export function cagr(start: number, end: number, years: number): number {
  return Math.pow(end / start, 1 / years) - 1;
}

/** Monthly saving (end of month) needed to grow `current` to `target` in `months` at `ratePct` a year. */
export function savingsNeeded(target: number, current: number, ratePct: number, months: number): number {
  const i = ratePct / 12 / 100;
  if (i === 0) return (target - current) / months;
  const f = Math.pow(1 + i, months);
  return ((target - current * f) * i) / (f - 1);
}

/** Exact doubling time in years at `ratePct` compounded yearly: ln 2 / ln(1 + r). */
export function doublingYears(ratePct: number): number {
  return Math.log(2) / Math.log(1 + ratePct / 100);
}

/** Fixed deposit maturity: P(1 + r/n)^(n·t). `perYear` 0 means simple interest (interest paid out). */
export function fdMaturity(principal: number, ratePct: number, years: number, perYear: number): number {
  if (perYear === 0) return principal + simpleInterest(principal, ratePct, years);
  return principal * Math.pow(1 + ratePct / 100 / perYear, perYear * years);
}

/**
 * Recurring deposit maturity as Indian banks compute it: each monthly
 * instalment compounds quarterly for the time it stays deposited,
 * M = Σ R(1 + r/4)^(4·k/12) for k = n … 1 months remaining.
 */
export function rdMaturity(monthly: number, ratePct: number, months: number): number {
  const q = ratePct / 400;
  let total = 0;
  for (let k = 1; k <= months; k++) total += monthly * Math.pow(1 + q, k / 3);
  return total;
}

export type PpfRow = { year: number; deposit: number; interest: number; balance: number };

/**
 * PPF: a yearly deposit made before 5 April earns interest for the whole
 * year, credited once a year. FV = D·((1+r)^n − 1)/r·(1+r).
 */
export function ppfSchedule(yearly: number, ratePct: number, years: number): { final: number; invested: number; rows: PpfRow[] } {
  const r = ratePct / 100;
  let balance = 0;
  const rows: PpfRow[] = [];
  for (let y = 1; y <= years; y++) {
    balance += yearly;
    const interest = balance * r;
    balance += interest;
    rows.push({ year: y, deposit: yearly, interest, balance });
  }
  return { final: balance, invested: yearly * years, rows };
}

/** Value of `amount` after `years` of inflation at `ratePct`, and today's money's future purchasing power. */
export function inflate(amount: number, ratePct: number, years: number): { futureCost: number; purchasingPower: number } {
  const f = Math.pow(1 + ratePct / 100, years);
  return { futureCost: amount * f, purchasingPower: amount / f };
}

/** Price after stacked percentage discounts, e.g. 20% then 10% = 28% off. */
export function stackedDiscount(price: number, ...pcts: number[]): number {
  return pcts.reduce((p, d) => p * (1 - d / 100), price);
}

export type SplitPerson = { name: string; own: number };
export type SplitShare = { name: string; base: number; tax: number; tip: number; total: number };

/**
 * Splits a bill: the shared part (subtotal minus personal items) is divided
 * equally, each person adds their own items, and tax/tip are shared in
 * proportion to what each person ordered.
 */
export function splitBill(subtotal: number, taxPct: number, tipPct: number, people: SplitPerson[], tipOnTax = false): SplitShare[] {
  const own = people.reduce((s, p) => s + Math.max(0, p.own), 0);
  const shared = Math.max(0, subtotal - own) / people.length;
  return people.map((p) => {
    const base = shared + Math.max(0, p.own);
    const tax = (base * taxPct) / 100;
    const tip = ((tipOnTax ? base + tax : base) * tipPct) / 100;
    return { name: p.name, base, tax, tip, total: base + tax + tip };
  });
}

/** Unit conversion to a base unit (g, ml, or count) for unit-price comparisons. */
export const UNITS: Record<string, { dim: "mass" | "volume" | "count" | "length"; toBase: number; label: string }> = {
  g: { dim: "mass", toBase: 1, label: "g" },
  kg: { dim: "mass", toBase: 1000, label: "kg" },
  oz: { dim: "mass", toBase: 28.349523125, label: "oz" },
  lb: { dim: "mass", toBase: 453.59237, label: "lb" },
  ml: { dim: "volume", toBase: 1, label: "ml" },
  l: { dim: "volume", toBase: 1000, label: "L" },
  floz: { dim: "volume", toBase: 29.5735295625, label: "fl oz" },
  gal: { dim: "volume", toBase: 3785.411784, label: "gal (US)" },
  pc: { dim: "count", toBase: 1, label: "pieces" },
  m: { dim: "length", toBase: 1, label: "m" },
  ft: { dim: "length", toBase: 0.3048, label: "ft" },
};

/** Price per base unit (per g, per ml, per piece or per metre). */
export function unitPrice(price: number, qty: number, unit: string): number {
  const u = UNITS[unit];
  return price / (qty * (u?.toBase ?? 1));
}
