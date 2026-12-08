// Copied from kissthepdf-web/src/features/tools/business/finance/RdCalculator.tsx by scripts/sync-from-web.mjs (source sha256 dc274722714d).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/kit/CalculatorTool";
import { money, num } from "@/kit/format";
import { rdMaturity } from "./formulas";
import { currencyField, need } from "./shared";

const FIELDS: CalcField[] = [
  currencyField,
  { key: "monthly", label: "Monthly deposit", kind: "number", default: 5000, min: 0, step: 500 },
  { key: "rate", label: "Interest rate (yearly)", kind: "number", default: 7, min: 0, max: 20, step: 0.05, suffix: "% p.a." },
  { key: "months", label: "Tenure", kind: "number", default: 60, min: 3, max: 120, step: 3, suffix: "months", hint: "Most banks offer 6 to 120 months, in multiples of 3." },
];

function compute(v: CalcValues) {
  const cur = v.s("currency");
  const r = v.n("monthly");
  const rate = v.n("rate");
  const months = Math.round(v.n("months"));
  need(r > 0, "Enter a monthly deposit above zero.");
  need(rate >= 0 && rate <= 50, "Enter an interest rate between 0% and 50%.");
  need(months >= 1 && months <= 600, "Enter a tenure between 1 and 600 months.");
  const maturity = rdMaturity(r, rate, months);
  const deposited = r * months;
  const rows: (string | number)[][] = [];
  for (let m = 12; m < months + 12; m += 12) {
    const k = Math.min(m, months);
    const val = rdMaturity(r, rate, k);
    rows.push([`Month ${k}`, money(r * k, cur, 0), money(val - r * k, cur, 0), money(val, cur, 0)]);
  }
  return {
    primary: { label: "Maturity amount", value: money(maturity, cur), sub: `${months} deposits of ${money(r, cur)}` },
    items: [
      { label: "Total deposited", value: money(deposited, cur) },
      { label: "Interest earned", value: money(maturity - deposited, cur) },
      { label: "Tenure", value: `${num(months / 12, 2)} years` },
      { label: "Interest share", value: `${num(((maturity - deposited) / maturity) * 100, 1)}%` },
    ],
    breakdown: [
      { label: "Deposits", value: deposited, tone: "bg-violet" },
      { label: "Interest", value: maturity - deposited, tone: "bg-mint" },
    ],
    table: { caption: "If you closed it after…", columns: ["After", "Deposited", "Interest", "Value"], rows, csvName: "rd-growth.csv" },
    notes: ["Uses the Indian bank method: each monthly instalment earns interest compounded quarterly for as long as it stays deposited. RD interest is taxable."],
  };
}

export default function RdCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
