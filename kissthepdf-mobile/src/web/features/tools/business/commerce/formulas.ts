// Copied from kissthepdf-web/src/features/tools/business/commerce/formulas.ts by scripts/sync-from-web.mjs (source sha256 ee86b4653886).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Pure formulas for the Business calculators (tax, pricing, pay, marketing).
 * Rates are percentages (18 means 18%) unless a name says otherwise.
 */


// ── GST / VAT / sales tax ────────────────────────────────────────────────

export type TaxResult = { base: number; tax: number; total: number };

/** Adds tax to a tax-exclusive amount: tax = amount × rate / 100. */
export function addTax(amount: number, ratePct: number): TaxResult {
  const tax = (amount * ratePct) / 100;
  return { base: amount, tax, total: amount + tax };
}

/** Removes tax from a tax-inclusive amount: base = amount × 100 / (100 + rate). */
export function removeTax(inclusive: number, ratePct: number): TaxResult {
  const base = (inclusive * 100) / (100 + ratePct);
  return { base, tax: inclusive - base, total: inclusive };
}

/**
 * Splits GST for a supply. Within one state (intra-state) the tax is shared
 * equally between CGST and SGST/UTGST; between states (inter-state) it is all IGST.
 */
export function gstSplit(tax: number, ratePct: number, supply: "intra" | "inter") {
  if (supply === "inter") return { cgst: 0, sgst: 0, igst: tax, halfRate: 0 };
  return { cgst: tax / 2, sgst: tax / 2, igst: 0, halfRate: ratePct / 2 };
}

/** Current Indian GST rates; see gst-rates.ts for the source and the date they were checked. */
export { GST_SLABS } from "./gst-rates";

/** Standard VAT rates (2026) for the quick picker; users can always enter their own. */
export const VAT_RATES: { code: string; label: string; rate: number }[] = [
  { code: "GB", label: "United Kingdom 20%", rate: 20 },
  { code: "IE", label: "Ireland 23%", rate: 23 },
  { code: "DE", label: "Germany 19%", rate: 19 },
  { code: "FR", label: "France 20%", rate: 20 },
  { code: "ES", label: "Spain 21%", rate: 21 },
  { code: "IT", label: "Italy 22%", rate: 22 },
  { code: "NL", label: "Netherlands 21%", rate: 21 },
  { code: "BE", label: "Belgium 21%", rate: 21 },
  { code: "PT", label: "Portugal 23%", rate: 23 },
  { code: "SE", label: "Sweden 25%", rate: 25 },
  { code: "PL", label: "Poland 23%", rate: 23 },
  { code: "CH", label: "Switzerland 8.1%", rate: 8.1 },
  { code: "AE", label: "UAE 5%", rate: 5 },
  { code: "SA", label: "Saudi Arabia 15%", rate: 15 },
  { code: "ZA", label: "South Africa 15%", rate: 15 },
  { code: "NG", label: "Nigeria 7.5%", rate: 7.5 },
  { code: "KE", label: "Kenya 16%", rate: 16 },
  { code: "PH", label: "Philippines 12%", rate: 12 },
  { code: "MX", label: "Mexico 16%", rate: 16 },
];

// ── Pricing ──────────────────────────────────────────────────────────────

/** Profit, margin (profit ÷ price) and markup (profit ÷ cost) from cost and selling price. */
export function marginFromCostPrice(cost: number, price: number) {
  const profit = price - cost;
  return { cost, price, profit, marginPct: price === 0 ? NaN : (profit / price) * 100, markupPct: cost === 0 ? NaN : (profit / cost) * 100 };
}

/** Selling price that gives a target margin: price = cost ÷ (1 − margin). Margin must be below 100%. */
export function priceForMargin(cost: number, marginPct: number): number {
  if (marginPct >= 100) return NaN;
  return cost / (1 - marginPct / 100);
}

/** Cost that leaves a target margin at a given price: cost = price × (1 − margin). */
export function costForMargin(price: number, marginPct: number): number {
  return price * (1 - marginPct / 100);
}

/** Selling price from cost and markup: price = cost × (1 + markup). */
export function priceForMarkup(cost: number, markupPct: number): number {
  return cost * (1 + markupPct / 100);
}

/** Margin ⇄ markup conversion: markup = m ÷ (1 − m), margin = k ÷ (1 + k). */
export function markupToMargin(markupPct: number): number {
  return (markupPct / (100 + markupPct)) * 100;
}
export function marginToMarkup(marginPct: number): number {
  if (marginPct >= 100) return NaN;
  return (marginPct / (100 - marginPct)) * 100;
}

// ── Break-even ───────────────────────────────────────────────────────────

/** Units needed to cover fixed costs: fixed ÷ (price − variable cost per unit). */
export function breakEven(fixed: number, price: number, variable: number) {
  const contribution = price - variable;
  if (contribution <= 0) return { contribution, units: Infinity, revenue: Infinity, ratioPct: (contribution / price) * 100 };
  const units = fixed / contribution;
  return { contribution, units, revenue: units * price, ratioPct: (contribution / price) * 100 };
}

// ── Revenue projection ───────────────────────────────────────────────────

/**
 * Compounds revenue per period: R(k) = R0 × (1 + g)^(k−1) for k = 1…n.
 * Returns each period's revenue, the running total and the total.
 */
export function projectRevenue(start: number, growthPct: number, periods: number) {
  const rows: { period: number; revenue: number; cumulative: number }[] = [];
  let cumulative = 0;
  for (let k = 1; k <= periods; k++) {
    const revenue = start * Math.pow(1 + growthPct / 100, k - 1);
    cumulative += revenue;
    rows.push({ period: k, revenue, cumulative });
  }
  return { rows, total: cumulative, last: rows.length ? rows[rows.length - 1].revenue : 0 };
}

// ── Commission ───────────────────────────────────────────────────────────

/**
 * Commission on sales. Flat: sales × rate. Tiered: the base rate up to the
 * threshold, and the higher rate only on the part above it.
 */
export function commission(sales: number, ratePct: number, threshold = Infinity, aboveRatePct = ratePct) {
  const below = Math.min(sales, threshold);
  const above = Math.max(0, sales - threshold);
  const c1 = (below * ratePct) / 100;
  const c2 = (above * aboveRatePct) / 100;
  return { total: c1 + c2, onBase: c1, onAbove: c2, effectivePct: sales > 0 ? ((c1 + c2) / sales) * 100 : 0 };
}

// ── Salary ───────────────────────────────────────────────────────────────

export type PayPeriod = "hour" | "day" | "week" | "month" | "year";

/** Converts pay in one period to all periods. A year = hours/day × days/week × weeks/year. */
export function convertPay(amount: number, period: PayPeriod, hoursPerDay: number, daysPerWeek: number, weeksPerYear = 52) {
  const perHour: Record<PayPeriod, number> = {
    hour: 1,
    day: hoursPerDay,
    week: hoursPerDay * daysPerWeek,
    month: (hoursPerDay * daysPerWeek * weeksPerYear) / 12,
    year: hoursPerDay * daysPerWeek * weeksPerYear,
  };
  const hourly = amount / perHour[period];
  return {
    hour: hourly,
    day: hourly * perHour.day,
    week: hourly * perHour.week,
    month: hourly * perHour.month,
    year: hourly * perHour.year,
    hoursPerYear: perHour.year,
  };
}

// ── Freelance rate ───────────────────────────────────────────────────────

/**
 * Hourly rate that pays a target take-home income after business expenses
 * and income tax: revenue = expenses + income ÷ (1 − tax), rate = revenue ÷ billable hours.
 */
export function freelanceRate(opts: {
  takeHome: number;
  expenses: number;
  taxPct: number;
  billableHoursPerWeek: number;
  weeksOff: number;
  bufferPct?: number;
}) {
  const { takeHome, expenses, taxPct, billableHoursPerWeek, weeksOff, bufferPct = 0 } = opts;
  if (taxPct >= 100) return null;
  const weeks = 52 - weeksOff;
  const hours = billableHoursPerWeek * weeks;
  if (!(hours > 0)) return null;
  const preTax = takeHome / (1 - taxPct / 100);
  const revenue = (expenses + preTax) * (1 + bufferPct / 100);
  const hourly = revenue / hours;
  return { revenue, preTax, tax: preTax - takeHome, hours, weeks, hourly };
}

// ── ROI / ROAS ───────────────────────────────────────────────────────────

/** ROI = (final − invested) ÷ invested. Annualised = (final ÷ invested)^(1/years) − 1. */
export function roi(invested: number, finalValue: number, years?: number) {
  const gain = finalValue - invested;
  const roiPct = (gain / invested) * 100;
  const annualPct = years && years > 0 && finalValue >= 0 ? (Math.pow(finalValue / invested, 1 / years) - 1) * 100 : NaN;
  return { gain, roiPct, annualPct, multiple: finalValue / invested };
}

/** ROAS = revenue ÷ ad spend. Break-even ROAS = 1 ÷ gross margin. */
export function roas(revenue: number, spend: number, marginPct?: number) {
  const value = revenue / spend;
  const breakEvenRoas = marginPct && marginPct > 0 ? 100 / marginPct : NaN;
  const profit = marginPct !== undefined && Number.isFinite(marginPct) ? (revenue * marginPct) / 100 - spend : NaN;
  return { roas: value, roasPct: value * 100, breakEvenRoas, profit, acos: (spend / revenue) * 100 };
}

// ── Rates: conversion, CTR, CPM, CPC ─────────────────────────────────────

/** part ÷ whole × 100 (conversion rate, CTR). */
export function ratePct(part: number, whole: number): number {
  return whole === 0 ? NaN : (part / whole) * 100;
}

/** CPM = cost ÷ impressions × 1000; and its two inversions. */
export const cpm = {
  cpm: (cost: number, impressions: number) => (cost / impressions) * 1000,
  cost: (cpmValue: number, impressions: number) => (cpmValue * impressions) / 1000,
  impressions: (cost: number, cpmValue: number) => (cost / cpmValue) * 1000,
};

/** CPC = cost ÷ clicks; and its two inversions. */
export const cpc = {
  cpc: (cost: number, clicks: number) => cost / clicks,
  cost: (cpcValue: number, clicks: number) => cpcValue * clicks,
  clicks: (cost: number, cpcValue: number) => cost / cpcValue,
};

