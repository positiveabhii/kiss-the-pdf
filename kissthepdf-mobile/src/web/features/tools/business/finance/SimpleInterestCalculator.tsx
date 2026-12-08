// Copied from kissthepdf-web/src/features/tools/business/finance/SimpleInterestCalculator.tsx by scripts/sync-from-web.mjs (source sha256 e90c84d9eb01).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/kit/CalculatorTool";
import { money, num } from "@/kit/format";
import { compoundGrowth, simpleInterest } from "./formulas";
import { currencyField, need } from "./shared";

const FIELDS: CalcField[] = [
  currencyField,
  { key: "principal", label: "Principal", kind: "number", default: 50000, min: 0, step: 1000 },
  { key: "rate", label: "Interest rate", kind: "number", default: 8, min: 0, max: 100, step: 0.1, suffix: "%" },
  { key: "per", label: "Rate is per", kind: "segmented", default: "year", options: [{ value: "year", label: "Year" }, { value: "month", label: "Month" }] },
  { key: "time", label: "Time", kind: "number", default: 3, min: 0, step: 1 },
  { key: "unit", label: "Time in", kind: "segmented", default: "years", options: [{ value: "years", label: "Years" }, { value: "months", label: "Months" }, { value: "days", label: "Days" }] },
];

function compute(v: CalcValues) {
  const cur = v.s("currency");
  const p = v.n("principal");
  const rateIn = v.n("rate");
  const time = v.n("time");
  need(p > 0, "Enter a principal above zero.");
  need(rateIn >= 0, "Enter an interest rate (0 or more).");
  need(time > 0, "Enter a time above zero.");
  const yearly = v.s("per") === "month" ? rateIn * 12 : rateIn;
  const unit = v.s("unit");
  const years = unit === "years" ? time : unit === "months" ? time / 12 : time / 365;
  const si = simpleInterest(p, yearly, years);
  const ci = compoundGrowth(p, yearly, years, 1).final - p;
  const rows: (string | number)[][] = [];
  if (years >= 1 && years <= 100) for (let y = 1; y <= Math.ceil(years); y++) rows.push([`Year ${y}`, money(simpleInterest(p, yearly, Math.min(y, years)), cur), money(p + simpleInterest(p, yearly, Math.min(y, years)), cur)]);
  return {
    primary: { label: "Simple interest", value: money(si, cur), sub: `Total amount ${money(p + si, cur)}` },
    items: [
      { label: "Total amount (A = P + SI)", value: money(p + si, cur) },
      { label: "Yearly rate", value: `${num(yearly, 3)}%` },
      { label: "Interest per year", value: money(simpleInterest(p, yearly, 1), cur) },
      { label: "Compound interest instead", value: money(ci, cur), hint: "Same rate, compounded yearly" },
    ],
    breakdown: [
      { label: "Principal", value: p, tone: "bg-violet" },
      { label: "Interest", value: si, tone: "bg-butter" },
    ],
    table: { caption: "Interest by year", columns: ["Year", "Interest so far", "Amount"], rows, csvName: "simple-interest.csv" },
    notes: unit === "days" ? ["Days are converted using a 365-day year, the usual convention for loans and deposits."] : undefined,
  };
}

export default function SimpleInterestCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
