// Copied from kissthepdf-web/src/features/tools/business/commerce/ProfitMarginCalculator.tsx by scripts/sync-from-web.mjs (source sha256 164275270719).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import type { CalcField, CalcResult, CalcValues } from "@/kit/CalculatorTool";
import { money, num } from "@/kit/format";
import { costForMargin, marginFromCostPrice, priceForMargin } from "./formulas";
import { ModeCalculator, type CalcMode } from "@/kit/ModeCalculator";

const currency: CalcField = { key: "currency", label: "Currency", kind: "currency" };
const units: CalcField = { key: "units", label: "Units sold", kind: "number", default: 1, min: 0, step: 1, hint: "Optional: multiplies profit for a batch or a month of sales." };
const cost: CalcField = { key: "cost", label: "Cost per unit", kind: "number", default: 600, min: 0, step: 1, hint: "What the item costs you: purchase price or cost to make." };
const price: CalcField = { key: "price", label: "Selling price per unit", kind: "number", default: 1000, min: 0, step: 1 };
const margin: CalcField = { key: "margin", label: "Target profit margin", kind: "number", default: 30, min: 0, max: 99.99, step: 0.5, suffix: "%" };

function result(c: number, p: number, cur: string, qty: number): CalcResult {
  const r = marginFromCostPrice(c, p);
  const q = Number.isFinite(qty) && qty > 0 ? qty : 1;
  return {
    primary: {
      label: r.profit < 0 ? "Loss margin" : "Profit margin",
      value: `${num(r.marginPct, 2)}%`,
      sub: `${money(r.profit, cur)} ${r.profit < 0 ? "loss" : "profit"} on a ${money(p, cur)} sale`,
    },
    items: [
      { label: "Selling price", value: money(p, cur) },
      { label: "Cost", value: money(c, cur) },
      { label: "Gross profit per unit", value: money(r.profit, cur) },
      { label: "Markup on cost", value: Number.isFinite(r.markupPct) ? `${num(r.markupPct, 2)}%` : "—" },
      ...(q !== 1
        ? [
            { label: `Revenue (${num(q, 0)} units)`, value: money(p * q, cur) },
            { label: `Profit (${num(q, 0)} units)`, value: money(r.profit * q, cur) },
          ]
        : []),
    ],
    breakdown:
      r.profit >= 0
        ? [
            { label: "Cost", value: c, tone: "bg-coral" },
            { label: "Profit", value: r.profit, tone: "bg-mint" },
          ]
        : undefined,
    table: {
      caption: `Price for other margins at a cost of ${money(c, cur)}`,
      columns: ["Margin", "Selling price", "Profit", "Markup"],
      rows: [10, 15, 20, 25, 30, 40, 50, 60].map((m) => {
        const pp = priceForMargin(c, m);
        return [`${m}%`, money(pp, cur), money(pp - c, cur), `${num((m / (100 - m)) * 100, 1)}%`];
      }),
      csvName: "margin-prices.csv",
    },
    notes: r.profit < 0 ? ["The selling price is below cost, so every sale loses money."] : undefined,
  };
}

const MODES: CalcMode[] = [
  {
    value: "cost-price",
    label: "Margin from cost and price",
    fields: [currency, cost, price, units],
    compute: (v: CalcValues) => {
      const c = v.n("cost");
      const p = v.n("price");
      if (!(c >= 0)) return { error: "Enter the cost (0 or more)." };
      if (!(p > 0)) return { error: "Enter a selling price above zero." };
      return result(c, p, v.s("currency"), v.n("units"));
    },
  },
  {
    value: "cost-margin",
    label: "Price from cost and margin",
    fields: [currency, cost, margin, units],
    compute: (v: CalcValues) => {
      const c = v.n("cost");
      const m = v.n("margin");
      if (!(c > 0)) return { error: "Enter a cost above zero." };
      if (!(m >= 0 && m < 100)) return { error: "A margin must be at least 0% and below 100%: at 100% the price would be infinite." };
      const p = priceForMargin(c, m);
      const cur = v.s("currency");
      return { ...result(c, p, cur, v.n("units")), primary: { label: "Selling price", value: money(p, cur), sub: `Gives a ${num(m, 2)}% margin (${money(p - c, cur)} profit) on a ${money(c, cur)} cost` } };
    },
  },
  {
    value: "price-margin",
    label: "Max cost from price and margin",
    fields: [currency, price, margin, units],
    compute: (v: CalcValues) => {
      const p = v.n("price");
      const m = v.n("margin");
      if (!(p > 0)) return { error: "Enter a selling price above zero." };
      if (!(m >= 0 && m < 100)) return { error: "Enter a margin from 0% to just below 100%." };
      const r = result(costForMargin(p, m), p, v.s("currency"), v.n("units"));
      return { ...r, primary: { label: "Maximum cost per unit", value: money(costForMargin(p, m), v.s("currency")), sub: `Keeps a ${num(m, 2)}% margin at a ${money(p, v.s("currency"))} price` } };
    },
  },
];

export default function ProfitMarginCalculator() {
  return <ModeCalculator modes={MODES} />;
}
