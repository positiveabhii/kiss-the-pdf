"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { byCurrency } from "./defaults";
import { ratePct } from "./formulas";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const FIELDS: CalcField[] = [
  { key: "currency", label: msg("Currency"), kind: "currency" },
  { key: "visitors", label: msg("Visitors (or sessions, leads)"), kind: "number", default: 12000, min: 0, step: 100 },
  { key: "conversions", label: msg("Conversions"), kind: "number", default: 300, min: 0, step: 1, hint: msg("Orders, sign-ups, form fills: whatever counts as success.") },
  { key: "aov", label: msg("Average order value (optional)"), kind: "number", default: byCurrency(1500, 60), min: 0, step: 10 },
  { key: "target", label: msg("Target conversion rate (optional)"), kind: "number", default: 3, min: 0, max: 100, step: 0.1, suffix: "%" },
];

function compute(v: CalcValues, t: Translate) {
  const cur = v.s("currency");
  const visitors = v.n("visitors");
  const conv = v.n("conversions");
  const aov = v.n("aov");
  const target = v.n("target");
  if (!(visitors > 0)) return { error: msg("Enter the number of visitors (above zero).") };
  if (!(conv >= 0)) return { error: msg("Enter the number of conversions (0 or more).") };
  if (conv > visitors) return { error: msg("Conversions are higher than visitors. Count unique converters, or use orders per session only if each session can convert once.") };
  const rate = ratePct(conv, visitors);
  const hasAov = aov > 0;
  const hasTarget = target > 0 && target <= 100;
  const neededConv = hasTarget ? Math.ceil((visitors * target) / 100) : 0;
  return {
    primary: { label: msg("Conversion rate"), value: `${num(rate, 2)}%`, sub: t("{converted} of {visitors} visitors converted", { converted: num(conv, 0), visitors: num(visitors, 0) }) },
    items: [
      { label: msg("Visitors per conversion"), value: conv > 0 ? num(visitors / conv, 1) : "—" },
      { label: msg("Did not convert"), value: num(visitors - conv, 0) },
      ...(hasAov
        ? [
            { label: msg("Revenue"), value: money(conv * aov, cur, 0) },
            { label: msg("Revenue per visitor"), value: money((conv * aov) / visitors, cur) },
          ]
        : []),
      ...(hasTarget
        ? [
            { label: t("Conversions at {rate}%", { rate: num(target, 2) }), value: num(neededConv, 0) },
            { label: hasAov ? msg("Extra revenue at target") : msg("Extra conversions at target"), value: hasAov ? money(Math.max(0, neededConv - conv) * aov, cur, 0) : num(Math.max(0, neededConv - conv), 0) },
          ]
        : []),
    ],
    breakdown: [
      { label: msg("Converted"), value: conv, tone: "bg-mint" },
      { label: msg("Did not convert"), value: visitors - conv, tone: "bg-stone" },
    ],
  };
}

export default function ConversionRateCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} />;
}
