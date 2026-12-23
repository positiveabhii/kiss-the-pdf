"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { byCurrency } from "./defaults";
import { breakEven } from "./formulas";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const FIELDS: CalcField[] = [
  { key: "currency", label: msg("Currency"), kind: "currency" },
  { key: "fixed", label: msg("Fixed costs (per period)"), kind: "number", default: byCurrency(150000, 10000), min: 0, step: 1000, hint: msg("Rent, salaries, software, loan payments: costs that don't change with sales.") },
  { key: "price", label: msg("Selling price per unit"), kind: "number", default: byCurrency(500, 50), min: 0, step: 1 },
  { key: "variable", label: msg("Variable cost per unit"), kind: "number", default: byCurrency(200, 30), min: 0, step: 1, hint: msg("Materials, packaging, shipping, payment fees per sale.") },
  { key: "target", label: msg("Target profit (optional)"), kind: "number", default: 0, min: 0, step: 1000, hint: msg("Units needed to reach this profit are shown too.") },
];

function compute(v: CalcValues, t: Translate) {
  const cur = v.s("currency");
  const fixed = v.n("fixed");
  const price = v.n("price");
  const variable = v.n("variable");
  const target = Number.isFinite(v.n("target")) ? Math.max(0, v.n("target")) : 0;
  if (!(fixed >= 0)) return { error: msg("Enter your fixed costs (0 or more).") };
  if (!(price > 0)) return { error: msg("Enter a selling price above zero.") };
  if (!(variable >= 0)) return { error: msg("Enter the variable cost per unit (0 or more).") };
  const r = breakEven(fixed, price, variable);
  if (!Number.isFinite(r.units))
    return { error: t("Each sale loses {amount} (or makes nothing) before fixed costs, so you can never break even. Raise the price or cut the variable cost.", { amount: money(variable - price, cur) }) };

  const unitsWhole = Math.ceil(r.units - 1e-9);
  const targetUnits = Math.ceil((fixed + target) / r.contribution - 1e-9);
  const multiples = [0.5, 0.75, 1, 1.25, 1.5, 2, 3];
  return {
    primary: { label: msg("Break-even point"), value: t("{count} units", { count: num(unitsWhole, 0) }), sub: t("{sales} in sales covers {fixed} of fixed costs", { sales: money(unitsWhole * price, cur), fixed: money(fixed, cur) }) },
    items: [
      { label: msg("Break-even sales"), value: money(r.revenue, cur) },
      { label: msg("Contribution per unit"), value: money(r.contribution, cur) },
      { label: msg("Contribution margin ratio"), value: `${num(r.ratioPct, 2)}%` },
      { label: msg("Exact break-even units"), value: num(r.units, 2) },
      ...(target > 0
        ? [
            { label: t("Units for {amount} profit", { amount: money(target, cur, 0) }), value: num(targetUnits, 0) },
            { label: msg("Sales for target profit"), value: money(targetUnits * price, cur) },
          ]
        : []),
    ],
    breakdown: [
      { label: msg("Variable cost"), value: variable, tone: "bg-coral" },
      { label: msg("Contribution"), value: r.contribution, tone: "bg-mint" },
    ],
    table: {
      caption: msg("Profit at different sales volumes"),
      columns: [msg("Units sold"), msg("Revenue"), msg("Total cost"), msg("Profit / loss")],
      rows: multiples.map((m) => {
        const u = Math.round(unitsWhole * m);
        const rev = u * price;
        const tc = fixed + u * variable;
        return [num(u, 0), money(rev, cur, 0), money(tc, cur, 0), money(rev - tc, cur, 0)];
      }),
      csvName: "break-even.csv",
    },
  };
}

export default function BreakEvenCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} />;
}
