// Copied from kissthepdf-web/src/features/tools/business/commerce/RoasCalculator.tsx by scripts/sync-from-web.mjs (source sha256 0c7848d90c4a).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/kit/CalculatorTool";
import { money, num } from "@/kit/format";
import { byCurrency } from "./defaults";
import { roas } from "./formulas";

const FIELDS: CalcField[] = [
  { key: "currency", label: "Currency", kind: "currency" },
  { key: "spend", label: "Ad spend", kind: "number", default: byCurrency(50000, 5000), min: 0, step: 1000 },
  { key: "revenue", label: "Revenue from ads", kind: "number", default: byCurrency(200000, 20000), min: 0, step: 1000, hint: "Conversion value attributed to the campaign." },
  { key: "margin", label: "Gross margin (optional)", kind: "number", default: 40, min: 0, max: 100, step: 1, suffix: "%", hint: "Profit left from each sale before ads. Gives break-even ROAS and profit." },
];

function compute(v: CalcValues) {
  const cur = v.s("currency");
  const spend = v.n("spend");
  const revenue = v.n("revenue");
  const margin = v.n("margin");
  if (!(spend > 0)) return { error: "Enter the ad spend (above zero)." };
  if (!(revenue >= 0)) return { error: "Enter the revenue from ads (0 or more)." };
  const hasMargin = margin > 0 && margin <= 100;
  const r = roas(revenue, spend, hasMargin ? margin : undefined);
  const profitable = hasMargin ? r.roas >= r.breakEvenRoas : undefined;
  return {
    primary: {
      label: "ROAS",
      value: `${num(r.roas, 2)} : 1`,
      sub: `${money(r.roas, cur)} back for every ${money(1, cur)} spent${hasMargin ? (profitable ? ", above break-even" : ", below break-even") : ""}`,
    },
    items: [
      { label: "ROAS as a percentage", value: `${num(r.roasPct, 0)}%` },
      { label: "ACoS (spend ÷ revenue)", value: revenue > 0 ? `${num(r.acos, 2)}%` : "—" },
      ...(hasMargin
        ? [
            { label: "Break-even ROAS", value: `${num(r.breakEvenRoas, 2)} : 1` },
            { label: "Profit after ad spend", value: money(r.profit, cur) },
          ]
        : []),
    ],
    breakdown: hasMargin
      ? [
          { label: "Ad spend", value: spend, tone: "bg-coral" },
          { label: "Gross profit", value: (revenue * margin) / 100, tone: "bg-mint" },
        ]
      : undefined,
    notes: hasMargin
      ? [`At a ${num(margin, 1)}% margin you need ${num(r.breakEvenRoas, 2)} : 1 just to cover the ads. ${profitable ? "This campaign clears it." : "This campaign loses money on the first sale."}`]
      : ["Add your gross margin to see whether this ROAS is actually profitable."],
  };
}

export default function RoasCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
