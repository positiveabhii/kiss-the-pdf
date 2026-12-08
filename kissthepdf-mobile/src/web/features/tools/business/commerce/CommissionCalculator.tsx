// Copied from kissthepdf-web/src/features/tools/business/commerce/CommissionCalculator.tsx by scripts/sync-from-web.mjs (source sha256 43e083cadce5).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/kit/CalculatorTool";
import { money, num } from "@/kit/format";
import { byCurrency } from "./defaults";
import { commission } from "./formulas";

const FIELDS: CalcField[] = [
  { key: "currency", label: "Currency", kind: "currency" },
  { key: "sales", label: "Sales amount", kind: "number", default: byCurrency(500000, 50000), min: 0, step: 1000 },
  { key: "rate", label: "Commission rate", kind: "number", default: 5, min: 0, max: 100, step: 0.25, suffix: "%" },
  { key: "base", label: "Base pay (optional)", kind: "number", default: 0, min: 0, step: 1000, hint: "Fixed salary for the same period, added to the commission." },
  { key: "tiered", label: "Higher rate above a target (tiered)", kind: "toggle", default: false },
  { key: "threshold", label: "Target / threshold", kind: "number", default: byCurrency(300000, 30000), min: 0, step: 1000, hint: "Used when tiered is on: the higher rate applies only to sales above this." },
  { key: "above", label: "Rate above the target", kind: "number", default: 8, min: 0, max: 100, step: 0.25, suffix: "%" },
];

function compute(v: CalcValues) {
  const cur = v.s("currency");
  const sales = v.n("sales");
  const rate = v.n("rate");
  const base = Number.isFinite(v.n("base")) ? Math.max(0, v.n("base")) : 0;
  const tiered = v.b("tiered");
  if (!(sales >= 0)) return { error: "Enter the sales amount (0 or more)." };
  if (!(rate >= 0 && rate <= 100)) return { error: "Enter a commission rate from 0% to 100%." };
  const threshold = v.n("threshold");
  const above = v.n("above");
  if (tiered && !(threshold >= 0)) return { error: "Enter the target above which the higher rate applies." };
  if (tiered && !(above >= 0 && above <= 100)) return { error: "Enter the rate above the target (0% to 100%)." };

  const c = tiered ? commission(sales, rate, threshold, above) : commission(sales, rate);
  return {
    primary: { label: "Commission earned", value: money(c.total, cur), sub: base > 0 ? `Total pay ${money(c.total + base, cur)} including ${money(base, cur)} base` : `${num(c.effectivePct, 3)}% of ${money(sales, cur)}` },
    items: [
      ...(tiered
        ? [
            { label: `${num(rate, 2)}% on the first ${money(Math.min(sales, threshold), cur, 0)}`, value: money(c.onBase, cur) },
            { label: `${num(above, 2)}% on ${money(Math.max(0, sales - threshold), cur, 0)} above`, value: money(c.onAbove, cur) },
          ]
        : []),
      { label: "Effective rate", value: `${num(c.effectivePct, 3)}%` },
      ...(base > 0 ? [{ label: "Base pay", value: money(base, cur) }, { label: "Total pay", value: money(base + c.total, cur) }] : []),
      { label: "Seller keeps", value: money(sales - c.total, cur), hint: "Sales minus commission" },
    ],
    breakdown:
      base > 0
        ? [
            { label: "Base pay", value: base, tone: "bg-violet" },
            { label: "Commission", value: c.total, tone: "bg-mint" },
          ]
        : undefined,
  };
}

export default function CommissionCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
