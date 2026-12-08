// Copied from kissthepdf-web/src/features/tools/business/finance/LumpsumCalculator.tsx by scripts/sync-from-web.mjs (source sha256 75160c188259).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/kit/CalculatorTool";
import { money, num } from "@/kit/format";
import { lumpsumValue, sipClosedForm } from "./formulas";
import { currencyField, need } from "./shared";

const FIELDS: CalcField[] = [
  currencyField,
  { key: "amount", label: "One-time investment", kind: "number", default: 100000, min: 0, step: 1000 },
  { key: "rate", label: "Expected return (yearly)", kind: "number", default: 12, min: 0, max: 50, step: 0.5, suffix: "% p.a." },
  { key: "years", label: "Time period", kind: "number", default: 10, min: 1, max: 60, step: 1, suffix: "years" },
];

function compute(v: CalcValues) {
  const cur = v.s("currency");
  const p = v.n("amount");
  const rate = v.n("rate");
  const years = v.n("years");
  need(p > 0, "Enter an investment amount above zero.");
  need(rate >= 0 && rate <= 100, "Enter an expected return between 0% and 100%.");
  need(years > 0 && years <= 100, "Enter a time period between 1 and 100 years.");
  const fv = lumpsumValue(p, rate, years);
  const months = Math.round(years * 12);
  const sipEq = sipClosedForm(p / months, rate, months);
  const rows: (string | number)[][] = [];
  for (let y = 1; y <= Math.ceil(years); y++) {
    const val = lumpsumValue(p, rate, Math.min(y, years));
    rows.push([`Year ${y}`, money(val - p, cur, 0), money(val, cur, 0)]);
  }
  return {
    primary: { label: "Estimated value", value: money(fv, cur, 0), sub: `${num(fv / p, 2)}× your money in ${num(years, 1)} years` },
    items: [
      { label: "Invested", value: money(p, cur, 0) },
      { label: "Estimated returns", value: money(fv - p, cur, 0) },
      { label: "Same money as a monthly SIP", value: money(sipEq, cur, 0), hint: `${money(p / months, cur, 0)} a month for ${months} months` },
      { label: "Absolute return", value: `${num(((fv - p) / p) * 100, 1)}%` },
    ],
    breakdown: [
      { label: "Invested", value: p, tone: "bg-violet" },
      { label: "Returns", value: fv - p, tone: "bg-mint" },
    ],
    table: { caption: "Value at the end of each year", columns: ["Year", "Returns so far", "Value"], rows, csvName: "lumpsum-growth.csv" },
    notes: ["Market returns vary year to year. This assumes a constant yearly return, compounded once a year."],
  };
}

export default function LumpsumCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
