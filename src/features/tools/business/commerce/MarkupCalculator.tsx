"use client";

import type { CalcField, CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { markupToMargin, priceForMarkup } from "./formulas";
import { ModeCalculator, type CalcMode } from "./ModeCalculator";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const currency: CalcField = { key: "currency", label: msg("Currency"), kind: "currency" };
const cost: CalcField = { key: "cost", label: msg("Cost per unit"), kind: "number", default: 400, min: 0, step: 1 };
const markup: CalcField = { key: "markup", label: msg("Markup"), kind: "number", default: 50, min: 0, step: 1, suffix: "%" };
const price: CalcField = { key: "price", label: msg("Selling price per unit"), kind: "number", default: 600, min: 0, step: 1 };

function result(c: number, k: number, cur: string, primary: "price" | "markup", t: Translate): CalcResult {
  const p = priceForMarkup(c, k);
  const marginPct = markupToMargin(k);
  return {
    primary:
      primary === "price"
        ? { label: msg("Selling price"), value: money(p, cur), sub: t("{cost} cost + {markup}% markup", { cost: money(c, cur), markup: num(k, 2) }) }
        : { label: msg("Markup"), value: `${num(k, 2)}%`, sub: t("{amount} added to a {cost} cost", { amount: money(p - c, cur), cost: money(c, cur) }) },
    items: [
      { label: msg("Selling price"), value: money(p, cur) },
      { label: msg("Profit per unit"), value: money(p - c, cur) },
      { label: msg("Markup on cost"), value: `${num(k, 2)}%` },
      { label: msg("Gross margin on price"), value: `${num(marginPct, 2)}%` },
      { label: msg("Price multiplier"), value: `× ${num(1 + k / 100, 4)}` },
    ],
    breakdown: [
      { label: msg("Cost"), value: c, tone: "bg-coral" },
      { label: msg("Markup"), value: Math.max(0, p - c), tone: "bg-mint" },
    ],
    table: {
      caption: t("Common markups on a {cost} cost", { cost: money(c, cur) }),
      columns: [msg("Markup"), msg("Price"), msg("Profit"), msg("Margin")],
      rows: [10, 20, 25, 30, 40, 50, 75, 100, 150, 200].map((m) => [`${m}%`, money(priceForMarkup(c, m), cur), money((c * m) / 100, cur), `${num(markupToMargin(m), 2)}%`]),
      csvName: "markup-table.csv",
    },
  };
}

const modes = (t: Translate): CalcMode[] => [
  {
    value: "price",
    label: msg("Price from cost and markup"),
    fields: [currency, cost, markup],
    compute: (v: CalcValues) => {
      const c = v.n("cost");
      const k = v.n("markup");
      if (!(c >= 0)) return { error: msg("Enter the cost (0 or more).") };
      if (!(k >= 0)) return { error: msg("Enter a markup percentage (0 or more).") };
      return result(c, k, v.s("currency"), "price", t);
    },
  },
  {
    value: "markup",
    label: msg("Markup from cost and price"),
    fields: [currency, cost, price],
    compute: (v: CalcValues) => {
      const c = v.n("cost");
      const p = v.n("price");
      if (!(c > 0)) return { error: msg("Enter a cost above zero; markup is a percentage of cost.") };
      if (!(p >= 0)) return { error: msg("Enter the selling price.") };
      if (p < c) return { error: t("The price is below cost: that is a {percent}% loss, not a markup.", { percent: num(((c - p) / c) * 100, 2) }) };
      return result(c, ((p - c) / c) * 100, v.s("currency"), "markup", t);
    },
  },
];

export default function MarkupCalculator() {
  const t = useT();
  return <ModeCalculator modes={modes(t)} />;
}
