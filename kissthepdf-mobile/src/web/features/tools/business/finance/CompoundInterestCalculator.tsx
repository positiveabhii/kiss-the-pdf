// Copied from kissthepdf-web/src/features/tools/business/finance/CompoundInterestCalculator.tsx by scripts/sync-from-web.mjs (source sha256 e564041e9139).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/kit/CalculatorTool";
import { money, num } from "@/kit/format";
import { compoundGrowth } from "./formulas";
import { currencyField, FREQUENCIES, need, yearRows } from "./shared";

const FIELDS: CalcField[] = [
  currencyField,
  { key: "principal", label: "Initial amount", kind: "number", default: 100000, min: 0, step: 1000 },
  { key: "rate", label: "Interest rate (yearly)", kind: "number", default: 8, min: 0, max: 100, step: 0.1, suffix: "% p.a." },
  { key: "years", label: "Time period", kind: "number", default: 10, min: 0, max: 100, step: 1, suffix: "years" },
  { key: "freq", label: "Compounding", kind: "select", default: "12", options: FREQUENCIES },
  { key: "monthly", label: "Monthly contribution", kind: "number", default: 0, min: 0, step: 500, hint: "Optional. Added at the end of every month." },
];

function compute(v: CalcValues) {
  const cur = v.s("currency");
  const p = v.n("principal") || 0;
  const rate = v.n("rate");
  const years = v.n("years");
  const freq = Number(v.s("freq"));
  const monthly = v.n("monthly") || 0;
  need(p >= 0 && monthly >= 0, "Amounts can't be negative.");
  need(p > 0 || monthly > 0, "Enter an initial amount or a monthly contribution.");
  need(rate >= 0 && rate <= 100, "Enter an interest rate between 0% and 100%.");
  need(years > 0 && years <= 100, "Enter a time period between 1 month and 100 years.");
  const r = compoundGrowth(p, rate, years, freq, monthly);
  const ear = Math.pow(1 + rate / 100 / freq, freq) - 1;
  return {
    primary: { label: "Future value", value: money(r.final, cur), sub: `After ${num(years, 2)} years, compounded ${FREQUENCIES.find((f) => f.value === String(freq))?.label.toLowerCase()}` },
    items: [
      { label: "Total interest", value: money(r.interest, cur) },
      { label: "Total deposits", value: money(r.deposits, cur) },
      { label: "Effective annual rate", value: `${num(ear * 100, 3)}%`, hint: "What the rate is worth after compounding" },
      { label: "Growth", value: `${num(r.final / r.deposits, 2)}×` },
    ],
    breakdown: [
      { label: "Initial amount", value: p, tone: "bg-violet" },
      { label: "Contributions", value: r.deposits - p, tone: "bg-sky" },
      { label: "Interest", value: r.interest, tone: "bg-butter" },
    ].filter((b) => b.value > 0),
    table: { caption: "Year-by-year growth", columns: ["Year", "Contributions", "Interest", "Balance"], rows: yearRows(r.rows, cur), csvName: "compound-interest.csv" },
  };
}

export default function CompoundInterestCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
