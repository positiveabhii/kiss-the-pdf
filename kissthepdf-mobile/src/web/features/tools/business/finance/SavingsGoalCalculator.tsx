// Copied from kissthepdf-web/src/features/tools/business/finance/SavingsGoalCalculator.tsx by scripts/sync-from-web.mjs (source sha256 eece83973e8c).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/kit/CalculatorTool";
import { money, num } from "@/kit/format";
import { compoundGrowth, savingsNeeded } from "./formulas";
import { currencyField, need, yearRows } from "./shared";

const FIELDS: CalcField[] = [
  currencyField,
  { key: "target", label: "Savings goal", kind: "number", default: 1000000, min: 0, step: 10000 },
  { key: "current", label: "Already saved", kind: "number", default: 0, min: 0, step: 1000 },
  { key: "years", label: "Time to reach it", kind: "number", default: 5, min: 0, step: 1, suffix: "years" },
  { key: "rate", label: "Expected return", kind: "number", default: 7, min: 0, max: 50, step: 0.25, suffix: "% a year", hint: "0 for a savings jar; a deposit or fund rate otherwise." },
];

function compute(v: CalcValues) {
  const cur = v.s("currency");
  const target = v.n("target");
  const current = v.n("current") || 0;
  const years = v.n("years");
  const rate = v.n("rate") || 0;
  need(target > 0, "Enter a savings goal.");
  need(current >= 0, "Already saved can't be negative.");
  need(years > 0 && years <= 80, "Enter a time between 1 month and 80 years.");
  const months = Math.max(1, Math.round(years * 12));
  const pmt = savingsNeeded(target, current, rate, months);
  if (pmt <= 0) {
    return {
      primary: { label: "Monthly saving needed", value: money(0, cur), sub: "What you've already saved will grow to the goal on its own." },
      items: [{ label: "Projected value", value: money(compoundGrowth(current, rate, years, 12).final, cur, 0) }],
    };
  }
  const g = compoundGrowth(current, rate, months / 12, 12, pmt);
  const deposits = current + pmt * months;
  return {
    primary: { label: "Save each month", value: money(pmt, cur), sub: `for ${months} months to reach ${money(target, cur, 0)}` },
    items: [
      { label: "Save each week", value: money((pmt * 12) / 52, cur) },
      { label: "Save each year", value: money(pmt * 12, cur) },
      { label: "Total you put in", value: money(deposits, cur, 0) },
      { label: "Growth from returns", value: money(target - deposits, cur, 0), hint: `${num(((target - deposits) / target) * 100, 1)}% of the goal` },
    ],
    breakdown: [
      { label: "Already saved", value: current, tone: "bg-sky" },
      { label: "New savings", value: pmt * months, tone: "bg-violet" },
      { label: "Returns", value: Math.max(0, target - deposits), tone: "bg-mint" },
    ].filter((b) => b.value > 0),
    table: { caption: "Progress year by year", columns: ["Year", "Saved this year", "Returns", "Balance"], rows: yearRows(g.rows, cur), csvName: "savings-plan.csv" },
  };
}

export default function SavingsGoalCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
