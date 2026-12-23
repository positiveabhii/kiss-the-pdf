"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { byCurrency } from "./defaults";
import { roas } from "./formulas";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const FIELDS: CalcField[] = [
  { key: "currency", label: msg("Currency"), kind: "currency" },
  { key: "spend", label: msg("Ad spend"), kind: "number", default: byCurrency(50000, 5000), min: 0, step: 1000 },
  { key: "revenue", label: msg("Revenue from ads"), kind: "number", default: byCurrency(200000, 20000), min: 0, step: 1000, hint: msg("Conversion value attributed to the campaign.") },
  { key: "margin", label: msg("Gross margin (optional)"), kind: "number", default: 40, min: 0, max: 100, step: 1, suffix: "%", hint: msg("Profit left from each sale before ads. Gives break-even ROAS and profit.") },
];

function compute(v: CalcValues, t: Translate) {
  const cur = v.s("currency");
  const spend = v.n("spend");
  const revenue = v.n("revenue");
  const margin = v.n("margin");
  if (!(spend > 0)) return { error: msg("Enter the ad spend (above zero).") };
  if (!(revenue >= 0)) return { error: msg("Enter the revenue from ads (0 or more).") };
  const hasMargin = margin > 0 && margin <= 100;
  const r = roas(revenue, spend, hasMargin ? margin : undefined);
  const profitable = hasMargin ? r.roas >= r.breakEvenRoas : undefined;
  return {
    primary: {
      label: "ROAS",
      value: `${num(r.roas, 2)} : 1`,
      sub: t(
        !hasMargin
          ? msg("{back} back for every {unit} spent")
          : profitable
            ? msg("{back} back for every {unit} spent, above break-even")
            : msg("{back} back for every {unit} spent, below break-even"),
        { back: money(r.roas, cur), unit: money(1, cur) }
      ),
    },
    items: [
      { label: msg("ROAS as a percentage"), value: `${num(r.roasPct, 0)}%` },
      { label: msg("ACoS (spend ÷ revenue)"), value: revenue > 0 ? `${num(r.acos, 2)}%` : "—" },
      ...(hasMargin
        ? [
            { label: msg("Break-even ROAS"), value: `${num(r.breakEvenRoas, 2)} : 1` },
            { label: msg("Profit after ad spend"), value: money(r.profit, cur) },
          ]
        : []),
    ],
    breakdown: hasMargin
      ? [
          { label: msg("Ad spend"), value: spend, tone: "bg-coral" },
          { label: msg("Gross profit"), value: (revenue * margin) / 100, tone: "bg-mint" },
        ]
      : undefined,
    notes: hasMargin
      ? [
          t(
            profitable
              ? msg("At a {margin}% margin you need {roas} : 1 just to cover the ads. This campaign clears it.")
              : msg("At a {margin}% margin you need {roas} : 1 just to cover the ads. This campaign loses money on the first sale."),
            { margin: num(margin, 1), roas: num(r.breakEvenRoas, 2) }
          ),
        ]
      : [msg("Add your gross margin to see whether this ROAS is actually profitable.")],
  };
}

export default function RoasCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} />;
}
