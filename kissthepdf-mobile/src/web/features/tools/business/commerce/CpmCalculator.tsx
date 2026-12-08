// Copied from kissthepdf-web/src/features/tools/business/commerce/CpmCalculator.tsx by scripts/sync-from-web.mjs (source sha256 a8d8dc6c6252).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import type { CalcField, CalcResult, CalcValues } from "@/kit/CalculatorTool";
import { money, num } from "@/kit/format";
import { byCurrency } from "./defaults";
import { cpm } from "./formulas";
import { ModeCalculator, type CalcMode } from "@/kit/ModeCalculator";

const currency: CalcField = { key: "currency", label: "Currency", kind: "currency" };
const cost: CalcField = { key: "cost", label: "Campaign cost", kind: "number", default: byCurrency(25000, 2500), min: 0, step: 100 };
const imp: CalcField = { key: "impressions", label: "Impressions", kind: "number", default: 500000, min: 0, step: 1000 };
const rate: CalcField = { key: "cpm", label: "CPM (cost per 1,000 impressions)", kind: "number", default: byCurrency(50, 5), min: 0, step: 0.5 };

function result(c: number, i: number, m: number, cur: string, solved: "cpm" | "cost" | "impressions"): CalcResult {
  const primary =
    solved === "cpm"
      ? { label: "CPM", value: money(m, cur), sub: `per 1,000 impressions (${money(c, cur)} for ${num(i, 0)})` }
      : solved === "cost"
        ? { label: "Campaign cost", value: money(c, cur), sub: `${num(i, 0)} impressions at ${money(m, cur)} CPM` }
        : { label: "Impressions", value: num(i, 0), sub: `${money(c, cur)} at ${money(m, cur)} CPM` };
  return {
    primary,
    items: [
      { label: "CPM", value: money(m, cur) },
      { label: "Cost", value: money(c, cur) },
      { label: "Impressions", value: num(i, 0) },
      { label: "Cost per impression", value: money(c / i, cur, 4) },
    ],
  };
}

const MODES: CalcMode[] = [
  {
    value: "cpm",
    label: "CPM",
    fields: [currency, cost, imp],
    compute: (v: CalcValues) => {
      const c = v.n("cost");
      const i = v.n("impressions");
      if (!(c >= 0)) return { error: "Enter the campaign cost." };
      if (!(i > 0)) return { error: "Enter the impressions (above zero)." };
      return result(c, i, cpm.cpm(c, i), v.s("currency"), "cpm");
    },
  },
  {
    value: "cost",
    label: "Cost",
    fields: [currency, rate, imp],
    compute: (v: CalcValues) => {
      const m = v.n("cpm");
      const i = v.n("impressions");
      if (!(m >= 0)) return { error: "Enter the CPM." };
      if (!(i > 0)) return { error: "Enter the impressions (above zero)." };
      return result(cpm.cost(m, i), i, m, v.s("currency"), "cost");
    },
  },
  {
    value: "impressions",
    label: "Impressions",
    fields: [currency, cost, rate],
    compute: (v: CalcValues) => {
      const c = v.n("cost");
      const m = v.n("cpm");
      if (!(c > 0)) return { error: "Enter the budget (above zero)." };
      if (!(m > 0)) return { error: "Enter the CPM (above zero)." };
      return result(c, cpm.impressions(c, m), m, v.s("currency"), "impressions");
    },
  },
];

export default function CpmCalculator() {
  return <ModeCalculator modes={MODES} />;
}
