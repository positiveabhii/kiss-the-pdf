"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { byCurrency } from "./defaults";
import { commission } from "./formulas";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const FIELDS: CalcField[] = [
  { key: "currency", label: msg("Currency"), kind: "currency" },
  { key: "sales", label: msg("Sales amount"), kind: "number", default: byCurrency(500000, 50000), min: 0, step: 1000 },
  { key: "rate", label: msg("Commission rate"), kind: "number", default: 5, min: 0, max: 100, step: 0.25, suffix: "%" },
  { key: "base", label: msg("Base pay (optional)"), kind: "number", default: 0, min: 0, step: 1000, hint: msg("Fixed salary for the same period, added to the commission.") },
  { key: "tiered", label: msg("Higher rate above a target (tiered)"), kind: "toggle", default: false },
  { key: "threshold", label: msg("Target / threshold"), kind: "number", default: byCurrency(300000, 30000), min: 0, step: 1000, hint: msg("Used when tiered is on: the higher rate applies only to sales above this.") },
  { key: "above", label: msg("Rate above the target"), kind: "number", default: 8, min: 0, max: 100, step: 0.25, suffix: "%" },
];

function compute(v: CalcValues, t: Translate) {
  const cur = v.s("currency");
  const sales = v.n("sales");
  const rate = v.n("rate");
  const base = Number.isFinite(v.n("base")) ? Math.max(0, v.n("base")) : 0;
  const tiered = v.b("tiered");
  if (!(sales >= 0)) return { error: msg("Enter the sales amount (0 or more).") };
  if (!(rate >= 0 && rate <= 100)) return { error: msg("Enter a commission rate from 0% to 100%.") };
  const threshold = v.n("threshold");
  const above = v.n("above");
  if (tiered && !(threshold >= 0)) return { error: msg("Enter the target above which the higher rate applies.") };
  if (tiered && !(above >= 0 && above <= 100)) return { error: msg("Enter the rate above the target (0% to 100%).") };

  const c = tiered ? commission(sales, rate, threshold, above) : commission(sales, rate);
  return {
    primary: { label: msg("Commission earned"), value: money(c.total, cur), sub: base > 0 ? t("Total pay {total} including {base} base", { total: money(c.total + base, cur), base: money(base, cur) }) : t("{percent}% of {amount}", { percent: num(c.effectivePct, 3), amount: money(sales, cur) }) },
    items: [
      ...(tiered
        ? [
            { label: t("{rate}% on the first {amount}", { rate: num(rate, 2), amount: money(Math.min(sales, threshold), cur, 0) }), value: money(c.onBase, cur) },
            { label: t("{rate}% on {amount} above", { rate: num(above, 2), amount: money(Math.max(0, sales - threshold), cur, 0) }), value: money(c.onAbove, cur) },
          ]
        : []),
      { label: msg("Effective rate"), value: `${num(c.effectivePct, 3)}%` },
      ...(base > 0 ? [{ label: msg("Base pay"), value: money(base, cur) }, { label: msg("Total pay"), value: money(base + c.total, cur) }] : []),
      { label: msg("Seller keeps"), value: money(sales - c.total, cur), hint: msg("Sales minus commission") },
    ],
    breakdown:
      base > 0
        ? [
            { label: msg("Base pay"), value: base, tone: "bg-violet" },
            { label: msg("Commission"), value: c.total, tone: "bg-mint" },
          ]
        : undefined,
  };
}

export default function CommissionCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} />;
}
