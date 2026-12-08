// Copied from kissthepdf-web/src/features/tools/business/commerce/MarkupCalculator.tsx by scripts/sync-from-web.mjs (source sha256 9f247e509c25).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import type { CalcField, CalcResult, CalcValues } from "@/kit/CalculatorTool";
import { money, num } from "@/kit/format";
import { markupToMargin, priceForMarkup } from "./formulas";
import { ModeCalculator, type CalcMode } from "@/kit/ModeCalculator";

const currency: CalcField = { key: "currency", label: "Currency", kind: "currency" };
const cost: CalcField = { key: "cost", label: "Cost per unit", kind: "number", default: 400, min: 0, step: 1 };
const markup: CalcField = { key: "markup", label: "Markup", kind: "number", default: 50, min: 0, step: 1, suffix: "%" };
const price: CalcField = { key: "price", label: "Selling price per unit", kind: "number", default: 600, min: 0, step: 1 };

function result(c: number, k: number, cur: string, primary: "price" | "markup"): CalcResult {
  const p = priceForMarkup(c, k);
  const marginPct = markupToMargin(k);
  return {
    primary:
      primary === "price"
        ? { label: "Selling price", value: money(p, cur), sub: `${money(c, cur)} cost + ${num(k, 2)}% markup` }
        : { label: "Markup", value: `${num(k, 2)}%`, sub: `${money(p - c, cur)} added to a ${money(c, cur)} cost` },
    items: [
      { label: "Selling price", value: money(p, cur) },
      { label: "Profit per unit", value: money(p - c, cur) },
      { label: "Markup on cost", value: `${num(k, 2)}%` },
      { label: "Gross margin on price", value: `${num(marginPct, 2)}%` },
      { label: "Price multiplier", value: `× ${num(1 + k / 100, 4)}` },
    ],
    breakdown: [
      { label: "Cost", value: c, tone: "bg-coral" },
      { label: "Markup", value: Math.max(0, p - c), tone: "bg-mint" },
    ],
    table: {
      caption: `Common markups on a ${money(c, cur)} cost`,
      columns: ["Markup", "Price", "Profit", "Margin"],
      rows: [10, 20, 25, 30, 40, 50, 75, 100, 150, 200].map((m) => [`${m}%`, money(priceForMarkup(c, m), cur), money((c * m) / 100, cur), `${num(markupToMargin(m), 2)}%`]),
      csvName: "markup-table.csv",
    },
  };
}

const MODES: CalcMode[] = [
  {
    value: "price",
    label: "Price from cost and markup",
    fields: [currency, cost, markup],
    compute: (v: CalcValues) => {
      const c = v.n("cost");
      const k = v.n("markup");
      if (!(c >= 0)) return { error: "Enter the cost (0 or more)." };
      if (!(k >= 0)) return { error: "Enter a markup percentage (0 or more)." };
      return result(c, k, v.s("currency"), "price");
    },
  },
  {
    value: "markup",
    label: "Markup from cost and price",
    fields: [currency, cost, price],
    compute: (v: CalcValues) => {
      const c = v.n("cost");
      const p = v.n("price");
      if (!(c > 0)) return { error: "Enter a cost above zero; markup is a percentage of cost." };
      if (!(p >= 0)) return { error: "Enter the selling price." };
      if (p < c) return { error: `The price is below cost: that is a ${num(((c - p) / c) * 100, 2)}% loss, not a markup.` };
      return result(c, ((p - c) / c) * 100, v.s("currency"), "markup");
    },
  },
];

export default function MarkupCalculator() {
  return <ModeCalculator modes={MODES} />;
}
