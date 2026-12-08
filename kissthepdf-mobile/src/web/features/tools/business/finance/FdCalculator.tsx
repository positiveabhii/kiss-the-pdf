// Copied from kissthepdf-web/src/features/tools/business/finance/FdCalculator.tsx by scripts/sync-from-web.mjs (source sha256 f51666e60187).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/kit/CalculatorTool";
import { money, num } from "@/kit/format";
import { fdMaturity } from "./formulas";
import { currencyField, need } from "./shared";

const FIELDS: CalcField[] = [
  currencyField,
  { key: "principal", label: "Deposit amount", kind: "number", default: 100000, min: 0, step: 1000 },
  { key: "rate", label: "Interest rate (yearly)", kind: "number", default: 7, min: 0, max: 30, step: 0.05, suffix: "% p.a." },
  { key: "years", label: "Years", kind: "number", default: 5, min: 0, max: 20, step: 1 },
  { key: "months", label: "Months", kind: "number", default: 0, min: 0, max: 11, step: 1 },
  { key: "days", label: "Days", kind: "number", default: 0, min: 0, max: 30, step: 1 },
  {
    key: "freq",
    label: "Interest",
    kind: "select",
    default: "4",
    options: [
      { value: "4", label: "Compounded quarterly (most Indian banks)" },
      { value: "12", label: "Compounded monthly" },
      { value: "2", label: "Compounded half-yearly" },
      { value: "1", label: "Compounded yearly" },
      { value: "0", label: "Simple interest (paid out)" },
    ],
  },
];

function compute(v: CalcValues) {
  const cur = v.s("currency");
  const p = v.n("principal");
  const rate = v.n("rate");
  const years = (v.n("years") || 0) + (v.n("months") || 0) / 12 + (v.n("days") || 0) / 365;
  const freq = Number(v.s("freq"));
  need(p > 0, "Enter a deposit amount above zero.");
  need(rate >= 0 && rate <= 50, "Enter an interest rate between 0% and 50%.");
  need(years > 0 && years <= 30, "Enter a tenure between 1 day and 30 years.");
  // Indian banks pay simple interest on deposits shorter than 6 months.
  const short = years < 0.5 && freq !== 0;
  const maturity = fdMaturity(p, rate, years, short ? 0 : freq);
  const interest = maturity - p;
  const yieldPct = (Math.pow(maturity / p, 1 / years) - 1) * 100;
  const rows: (string | number)[][] = [];
  for (let y = 1; y <= Math.ceil(years); y++) {
    const t = Math.min(y, years);
    const val = fdMaturity(p, rate, t, short ? 0 : freq);
    rows.push([`Year ${y}`, money(val - p, cur, 0), money(val, cur, 0)]);
  }
  return {
    primary: { label: "Maturity amount", value: money(maturity, cur), sub: `Interest earned ${money(interest, cur)}` },
    items: [
      { label: "Deposit", value: money(p, cur) },
      { label: "Interest earned", value: money(interest, cur) },
      { label: "Effective yearly yield", value: `${num(yieldPct, 2)}%` },
      { label: "Tenure", value: `${num(years * 12, 1)} months` },
    ],
    breakdown: [
      { label: "Deposit", value: p, tone: "bg-violet" },
      { label: "Interest", value: interest, tone: "bg-mint" },
    ],
    table: { caption: "Value at the end of each year", columns: ["Year", "Interest so far", "Value"], rows, csvName: "fd-growth.csv" },
    notes: [
      short ? "Deposits shorter than 6 months usually earn simple interest, so that is what is shown." : "Interest on FDs is taxable, and banks deduct TDS when the year's interest crosses the threshold. The maturity shown is before tax.",
    ],
  };
}

export default function FdCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} columns={2} />;
}
