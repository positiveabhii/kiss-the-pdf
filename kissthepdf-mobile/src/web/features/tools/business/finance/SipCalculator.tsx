// Copied from kissthepdf-web/src/features/tools/business/finance/SipCalculator.tsx by scripts/sync-from-web.mjs (source sha256 9ee30914f872).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/kit/CalculatorTool";
import { money, num } from "@/kit/format";
import { sipValue } from "./formulas";
import { currencyField, need, yearRows } from "./shared";

const FIELDS: CalcField[] = [
  currencyField,
  { key: "monthly", label: "Monthly investment", kind: "number", default: 10000, min: 0, step: 500 },
  { key: "rate", label: "Expected return (yearly)", kind: "number", default: 12, min: 0, max: 50, step: 0.5, suffix: "% p.a." },
  { key: "years", label: "Time period", kind: "number", default: 10, min: 1, max: 50, step: 1, suffix: "years" },
  { key: "stepup", label: "Annual step-up", kind: "number", default: 0, min: 0, max: 50, step: 1, suffix: "% a year", hint: "Raise your SIP by this much every year (0 for a flat SIP)." },
];

function compute(v: CalcValues) {
  const cur = v.s("currency");
  const p = v.n("monthly");
  const rate = v.n("rate");
  const years = v.n("years");
  const step = v.n("stepup") || 0;
  need(p > 0, "Enter a monthly investment above zero.");
  need(rate >= 0 && rate <= 100, "Enter an expected return between 0% and 100%.");
  need(years >= 1 && years <= 60, "Enter a time period between 1 and 60 years.");
  need(step >= 0 && step <= 100, "Step-up must be between 0% and 100%.");
  const r = sipValue(p, rate, years, step);
  const gains = r.final - r.invested;
  return {
    primary: { label: "Estimated value", value: money(r.final, cur, 0), sub: `${num(r.final / r.invested, 2)}× what you put in over ${num(years, 1)} years` },
    items: [
      { label: "Total invested", value: money(r.invested, cur, 0) },
      { label: "Estimated returns", value: money(gains, cur, 0) },
      { label: "Last monthly SIP", value: money(p * Math.pow(1 + step / 100, Math.ceil(years) - 1), cur, 0), hint: step ? "After yearly step-ups" : undefined },
      { label: "Returns share", value: `${num((gains / r.final) * 100, 1)}%` },
    ],
    breakdown: [
      { label: "Invested", value: r.invested, tone: "bg-violet" },
      { label: "Returns", value: gains, tone: "bg-mint" },
    ],
    table: { caption: "Growth year by year", columns: ["Year", "Invested", "Returns", "Value"], rows: yearRows(r.rows, cur), csvName: "sip-growth.csv" },
    notes: ["Mutual fund returns are not guaranteed. This assumes a constant yearly return and instalments at the start of each month, the convention most SIP calculators use."],
  };
}

export default function SipCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
