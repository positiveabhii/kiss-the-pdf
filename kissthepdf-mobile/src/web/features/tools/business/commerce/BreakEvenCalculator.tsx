// Copied from kissthepdf-web/src/features/tools/business/commerce/BreakEvenCalculator.tsx by scripts/sync-from-web.mjs (source sha256 c748a9a1f630).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/kit/CalculatorTool";
import { money, num } from "@/kit/format";
import { byCurrency } from "./defaults";
import { breakEven } from "./formulas";

const FIELDS: CalcField[] = [
  { key: "currency", label: "Currency", kind: "currency" },
  { key: "fixed", label: "Fixed costs (per period)", kind: "number", default: byCurrency(150000, 10000), min: 0, step: 1000, hint: "Rent, salaries, software, loan payments: costs that don't change with sales." },
  { key: "price", label: "Selling price per unit", kind: "number", default: byCurrency(500, 50), min: 0, step: 1 },
  { key: "variable", label: "Variable cost per unit", kind: "number", default: byCurrency(200, 30), min: 0, step: 1, hint: "Materials, packaging, shipping, payment fees per sale." },
  { key: "target", label: "Target profit (optional)", kind: "number", default: 0, min: 0, step: 1000, hint: "Units needed to reach this profit are shown too." },
];

function compute(v: CalcValues) {
  const cur = v.s("currency");
  const fixed = v.n("fixed");
  const price = v.n("price");
  const variable = v.n("variable");
  const target = Number.isFinite(v.n("target")) ? Math.max(0, v.n("target")) : 0;
  if (!(fixed >= 0)) return { error: "Enter your fixed costs (0 or more)." };
  if (!(price > 0)) return { error: "Enter a selling price above zero." };
  if (!(variable >= 0)) return { error: "Enter the variable cost per unit (0 or more)." };
  const r = breakEven(fixed, price, variable);
  if (!Number.isFinite(r.units))
    return { error: `Each sale loses ${money(variable - price, cur)} (or makes nothing) before fixed costs, so you can never break even. Raise the price or cut the variable cost.` };

  const unitsWhole = Math.ceil(r.units - 1e-9);
  const targetUnits = Math.ceil((fixed + target) / r.contribution - 1e-9);
  const multiples = [0.5, 0.75, 1, 1.25, 1.5, 2, 3];
  return {
    primary: { label: "Break-even point", value: `${num(unitsWhole, 0)} units`, sub: `${money(unitsWhole * price, cur)} in sales covers ${money(fixed, cur)} of fixed costs` },
    items: [
      { label: "Break-even sales", value: money(r.revenue, cur) },
      { label: "Contribution per unit", value: money(r.contribution, cur) },
      { label: "Contribution margin ratio", value: `${num(r.ratioPct, 2)}%` },
      { label: "Exact break-even units", value: num(r.units, 2) },
      ...(target > 0
        ? [
            { label: `Units for ${money(target, cur, 0)} profit`, value: num(targetUnits, 0) },
            { label: "Sales for target profit", value: money(targetUnits * price, cur) },
          ]
        : []),
    ],
    breakdown: [
      { label: "Variable cost", value: variable, tone: "bg-coral" },
      { label: "Contribution", value: r.contribution, tone: "bg-mint" },
    ],
    table: {
      caption: "Profit at different sales volumes",
      columns: ["Units sold", "Revenue", "Total cost", "Profit / loss"],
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
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
