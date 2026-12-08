// Copied from kissthepdf-web/src/features/tools/utilities/EmiCalculator.tsx by scripts/sync-from-web.mjs (source sha256 a1608e31c555).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/kit/CalculatorTool";
import { money, num } from "@/kit/format";

const FIELDS: CalcField[] = [
  { key: "currency", label: "Currency", kind: "currency" },
  { key: "principal", label: "Loan amount", kind: "number", default: 500000, min: 0, step: 1000 },
  { key: "rate", label: "Interest rate (yearly)", kind: "number", default: 9.5, min: 0, max: 60, step: 0.05, suffix: "% p.a." },
  { key: "tenure", label: "Tenure", kind: "number", default: 5, min: 1, max: 40, step: 1 },
  {
    key: "unit",
    label: "Tenure in",
    kind: "segmented",
    default: "years",
    options: [
      { value: "years", label: "Years" },
      { value: "months", label: "Months" },
    ],
  },
];

/** Monthly EMI for a reducing-balance loan: P·r·(1+r)^n / ((1+r)^n − 1). */
export function emi(principal: number, annualRatePct: number, months: number): number {
  const r = annualRatePct / 12 / 100;
  if (r === 0) return principal / months;
  const f = Math.pow(1 + r, months);
  return (principal * r * f) / (f - 1);
}

function compute(v: CalcValues) {
  const cur = v.s("currency");
  const p = v.n("principal");
  const rate = v.n("rate");
  const months = Math.round(v.s("unit") === "years" ? v.n("tenure") * 12 : v.n("tenure"));
  if (!(p > 0)) return { error: "Enter a loan amount above zero." };
  if (!(rate >= 0)) return { error: "Enter an interest rate (0 or more)." };
  if (!(months >= 1) || months > 600) return { error: "Tenure must be between 1 month and 50 years." };

  const m = emi(p, rate, months);
  const total = m * months;
  const interest = total - p;

  // Year-by-year schedule (monthly would be 360 rows for a 30-year loan).
  const r = rate / 12 / 100;
  let balance = p;
  const rows: (string | number)[][] = [];
  for (let start = 0; start < months; start += 12) {
    let yi = 0;
    let yp = 0;
    for (let k = start; k < Math.min(start + 12, months); k++) {
      const int = balance * r;
      const pr = Math.min(m - int, balance);
      yi += int;
      yp += pr;
      balance -= pr;
    }
    rows.push([`Year ${start / 12 + 1}`, money(yp, cur, 0), money(yi, cur, 0), money(Math.max(0, balance), cur, 0)]);
  }

  return {
    primary: { label: "Monthly EMI", value: money(m, cur), sub: `${months} payments of ${money(m, cur)}` },
    items: [
      { label: "Total interest", value: money(interest, cur) },
      { label: "Total payment", value: money(total, cur) },
      { label: "Interest share", value: `${num((interest / total) * 100, 1)}%` },
      { label: "Loan amount", value: money(p, cur) },
    ],
    breakdown: [
      { label: "Principal", value: p, tone: "bg-violet" },
      { label: "Interest", value: interest, tone: "bg-butter" },
    ],
    table: { caption: "Repayment schedule (yearly)", columns: ["Period", "Principal paid", "Interest paid", "Balance"], rows, csvName: "emi-schedule.csv" },
  };
}

export default function EmiCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
