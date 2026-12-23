"use client";

import type { CalcField, CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { costForMargin, marginFromCostPrice, priceForMargin } from "./formulas";
import { ModeCalculator, type CalcMode } from "./ModeCalculator";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const currency: CalcField = { key: "currency", label: msg("Currency"), kind: "currency" };
const units: CalcField = { key: "units", label: msg("Units sold"), kind: "number", default: 1, min: 0, step: 1, hint: msg("Optional: multiplies profit for a batch or a month of sales.") };
const cost: CalcField = { key: "cost", label: msg("Cost per unit"), kind: "number", default: 600, min: 0, step: 1, hint: msg("What the item costs you: purchase price or cost to make.") };
const price: CalcField = { key: "price", label: msg("Selling price per unit"), kind: "number", default: 1000, min: 0, step: 1 };
const margin: CalcField = { key: "margin", label: msg("Target profit margin"), kind: "number", default: 30, min: 0, max: 99.99, step: 0.5, suffix: "%" };

function result(c: number, p: number, cur: string, qty: number, t: Translate): CalcResult {
  const r = marginFromCostPrice(c, p);
  const q = Number.isFinite(qty) && qty > 0 ? qty : 1;
  return {
    primary: {
      label: r.profit < 0 ? msg("Loss margin") : msg("Profit margin"),
      value: `${num(r.marginPct, 2)}%`,
      sub: t(r.profit < 0 ? msg("{amount} loss on a {price} sale") : msg("{amount} profit on a {price} sale"), { amount: money(r.profit, cur), price: money(p, cur) }),
    },
    items: [
      { label: msg("Selling price"), value: money(p, cur) },
      { label: msg("Cost"), value: money(c, cur) },
      { label: msg("Gross profit per unit"), value: money(r.profit, cur) },
      { label: msg("Markup on cost"), value: Number.isFinite(r.markupPct) ? `${num(r.markupPct, 2)}%` : "—" },
      ...(q !== 1
        ? [
            { label: t("Revenue ({count} units)", { count: num(q, 0) }), value: money(p * q, cur) },
            { label: t("Profit ({count} units)", { count: num(q, 0) }), value: money(r.profit * q, cur) },
          ]
        : []),
    ],
    breakdown:
      r.profit >= 0
        ? [
            { label: msg("Cost"), value: c, tone: "bg-coral" },
            { label: msg("Profit"), value: r.profit, tone: "bg-mint" },
          ]
        : undefined,
    table: {
      caption: t("Price for other margins at a cost of {cost}", { cost: money(c, cur) }),
      columns: [msg("Margin"), msg("Selling price"), msg("Profit"), msg("Markup")],
      rows: [10, 15, 20, 25, 30, 40, 50, 60].map((m) => {
        const pp = priceForMargin(c, m);
        return [`${m}%`, money(pp, cur), money(pp - c, cur), `${num((m / (100 - m)) * 100, 1)}%`];
      }),
      csvName: "margin-prices.csv",
    },
    notes: r.profit < 0 ? [msg("The selling price is below cost, so every sale loses money.")] : undefined,
  };
}

const modes = (t: Translate): CalcMode[] => [
  {
    value: "cost-price",
    label: msg("Margin from cost and price"),
    fields: [currency, cost, price, units],
    compute: (v: CalcValues) => {
      const c = v.n("cost");
      const p = v.n("price");
      if (!(c >= 0)) return { error: msg("Enter the cost (0 or more).") };
      if (!(p > 0)) return { error: msg("Enter a selling price above zero.") };
      return result(c, p, v.s("currency"), v.n("units"), t);
    },
  },
  {
    value: "cost-margin",
    label: msg("Price from cost and margin"),
    fields: [currency, cost, margin, units],
    compute: (v: CalcValues) => {
      const c = v.n("cost");
      const m = v.n("margin");
      if (!(c > 0)) return { error: msg("Enter a cost above zero.") };
      if (!(m >= 0 && m < 100)) return { error: msg("A margin must be at least 0% and below 100%: at 100% the price would be infinite.") };
      const p = priceForMargin(c, m);
      const cur = v.s("currency");
      return { ...result(c, p, cur, v.n("units"), t), primary: { label: msg("Selling price"), value: money(p, cur), sub: t("Gives a {margin}% margin ({profit} profit) on a {cost} cost", { margin: num(m, 2), profit: money(p - c, cur), cost: money(c, cur) }) } };
    },
  },
  {
    value: "price-margin",
    label: msg("Max cost from price and margin"),
    fields: [currency, price, margin, units],
    compute: (v: CalcValues) => {
      const p = v.n("price");
      const m = v.n("margin");
      if (!(p > 0)) return { error: msg("Enter a selling price above zero.") };
      if (!(m >= 0 && m < 100)) return { error: msg("Enter a margin from 0% to just below 100%.") };
      const r = result(costForMargin(p, m), p, v.s("currency"), v.n("units"), t);
      return { ...r, primary: { label: msg("Maximum cost per unit"), value: money(costForMargin(p, m), v.s("currency")), sub: t("Keeps a {margin}% margin at a {price} price", { margin: num(m, 2), price: money(p, v.s("currency")) }) } };
    },
  },
];

export default function ProfitMarginCalculator({ mode }: { mode?: string }) {
  const t = useT();
  return <ModeCalculator modes={modes(t)} initial={mode} />;
}
