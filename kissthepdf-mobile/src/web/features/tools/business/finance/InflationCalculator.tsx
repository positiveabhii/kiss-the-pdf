// Copied from kissthepdf-web/src/features/tools/business/finance/InflationCalculator.tsx by scripts/sync-from-web.mjs (source sha256 41c66ea61409).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/kit/CalculatorTool";
import { money, num } from "@/kit/format";
import { inflate } from "./formulas";
import { currencyField, need } from "./shared";

const FIELDS: CalcField[] = [
  currencyField,
  { key: "amount", label: "Amount today", kind: "number", default: 100000, min: 0, step: 1000 },
  { key: "rate", label: "Inflation rate", kind: "number", default: 6, min: -20, max: 100, step: 0.1, suffix: "% a year", hint: "Long-run averages: around 5–6% in India, 2–3% in the US, UK and euro area." },
  { key: "years", label: "Years", kind: "number", default: 10, min: 1, max: 100, step: 1 },
];

function compute(v: CalcValues) {
  const cur = v.s("currency");
  const amount = v.n("amount");
  const rate = v.n("rate");
  const years = v.n("years");
  need(amount > 0, "Enter an amount above zero.");
  need(rate > -100 && rate <= 100, "Enter an inflation rate between −99% and 100%.");
  need(years > 0 && years <= 200, "Enter a number of years above zero.");
  const r = inflate(amount, rate, years);
  const rows: (string | number)[][] = [];
  for (let y = 1; y <= Math.ceil(years) && y <= 100; y++) {
    const x = inflate(amount, rate, Math.min(y, years));
    rows.push([`Year ${y}`, money(x.futureCost, cur, 0), money(x.purchasingPower, cur, 0)]);
  }
  return {
    primary: { label: `Cost in ${num(years)} years`, value: money(r.futureCost, cur, 0), sub: `What ${money(amount, cur, 0)} buys today will cost this much` },
    items: [
      { label: "Future value of today's money", value: money(r.purchasingPower, cur, 0), hint: `${money(amount, cur, 0)} kept as cash will only buy this much` },
      { label: "Loss of purchasing power", value: `${num((1 - r.purchasingPower / amount) * 100, 1)}%` },
      { label: "Prices rise by", value: `${num((r.futureCost / amount - 1) * 100, 1)}%` },
      { label: "Prices double in", value: rate > 0 ? `${num(Math.log(2) / Math.log(1 + rate / 100), 1)} years` : "Never" },
    ],
    table: { caption: "Year by year", columns: ["Year", "Cost of the same things", "Buying power of today's amount"], rows, csvName: "inflation.csv" },
  };
}

export default function InflationCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
