"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { emi, tenureMax, tenureMonths } from "./emi";
import type { Translate } from "@/i18n/format";
import { useCompute } from "./use-compute";
import { msg } from "@/i18n/msg";

// Re-exported so existing imports of `emi` from this file keep working.
export { emi };

const FIELDS: CalcField[] = [
  { key: "currency", label: msg("Currency"), kind: "currency" },
  { key: "principal", label: msg("Loan amount"), kind: "number", default: 500000, min: 0, step: 1000 },
  { key: "rate", label: msg("Interest rate (yearly)"), kind: "number", default: 9.5, min: 0, max: 60, step: 0.05, suffix: "% p.a." },
  { key: "tenure", label: msg("Tenure"), kind: "number", default: 5, min: 1, max: (v) => tenureMax(v.s("unit")), step: 1 },
  {
    key: "unit",
    label: msg("Tenure in"),
    kind: "segmented",
    default: "years",
    options: [
      { value: "years", label: msg("Years") },
      { value: "months", label: msg("Months") },
    ],
  },
];

function compute(v: CalcValues, t: Translate) {
  const cur = v.s("currency");
  const p = v.n("principal");
  const rate = v.n("rate");
  const months = tenureMonths(v.n("tenure"), v.s("unit"));
  if (!(p > 0)) return { error: msg("Enter a loan amount above zero.") };
  if (!(rate >= 0)) return { error: msg("Enter an interest rate (0 or more).") };
  if (!(months >= 1) || months > 600) return { error: msg("Tenure must be between 1 month and 50 years.") };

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
    rows.push([t("Year {number}", { number: String(start / 12 + 1) }), money(yp, cur, 0), money(yi, cur, 0), money(Math.max(0, balance), cur, 0)]);
  }

  return {
    primary: { label: msg("Monthly EMI"), value: money(m, cur), sub: t("{count} payments of {amount}", { count: String(months), amount: money(m, cur) }) },
    items: [
      { label: msg("Total interest"), value: money(interest, cur) },
      { label: msg("Total payment"), value: money(total, cur) },
      { label: msg("Interest share"), value: `${num((interest / total) * 100, 1)}%` },
      { label: msg("Loan amount"), value: money(p, cur) },
    ],
    breakdown: [
      { label: msg("Principal"), value: p, tone: "bg-violet" },
      { label: msg("Interest"), value: interest, tone: "bg-butter" },
    ],
    table: { caption: msg("Repayment schedule (yearly)"), columns: [msg("Period"), msg("Principal paid"), msg("Interest paid"), msg("Balance")], rows, csvName: "emi-schedule.csv" },
  };
}

export default function EmiCalculator() {
  const translated = useCompute(compute);
  return <CalculatorTool fields={FIELDS} compute={translated} />;
}
