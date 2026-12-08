// Copied from kissthepdf-web/src/features/tools/business/finance/CagrCalculator.tsx by scripts/sync-from-web.mjs (source sha256 861a562dcf09).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/kit/CalculatorTool";
import { money, num } from "@/kit/format";
import { cagr } from "./formulas";
import { currencyField, need } from "./shared";

const FIELDS: CalcField[] = [
  currencyField,
  { key: "start", label: "Beginning value", kind: "number", default: 100000, min: 0, step: 1000 },
  { key: "end", label: "Ending value", kind: "number", default: 250000, min: 0, step: 1000 },
  { key: "years", label: "Duration", kind: "number", default: 5, min: 0, step: 0.5, suffix: "years", hint: "Use decimals for part years, e.g. 2.5." },
];

function compute(v: CalcValues) {
  const cur = v.s("currency");
  const start = v.n("start");
  const end = v.n("end");
  const years = v.n("years");
  need(start > 0, "Enter a beginning value above zero.");
  need(end >= 0, "Enter an ending value (0 or more).");
  need(years > 0 && years <= 200, "Enter a duration above zero.");
  const g = cagr(start, end, years);
  const absolute = (end - start) / start;
  const rows: (string | number)[][] = [];
  for (let y = 0; y <= Math.ceil(years) && y <= 100; y++) rows.push([y === 0 ? "Start" : `Year ${y}`, money(start * Math.pow(1 + g, Math.min(y, years)), cur, 0)]);
  return {
    primary: { label: "CAGR", value: `${num(g * 100, 2)}%`, sub: `per year for ${num(years, 2)} years` },
    items: [
      { label: "Absolute return", value: `${num(absolute * 100, 2)}%` },
      { label: "Gain", value: money(end - start, cur) },
      { label: "Growth multiple", value: `${num(end / start, 3)}×` },
      { label: "Simple average per year", value: `${num((absolute / years) * 100, 2)}%`, hint: "Overstates growth; CAGR is the true yearly rate" },
    ],
    table: { caption: "Smoothed path at the CAGR", columns: ["Year", "Value"], rows, csvName: "cagr-path.csv" },
  };
}

export default function CagrCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
