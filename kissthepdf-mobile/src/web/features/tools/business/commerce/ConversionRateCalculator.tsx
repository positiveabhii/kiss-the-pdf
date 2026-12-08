// Copied from kissthepdf-web/src/features/tools/business/commerce/ConversionRateCalculator.tsx by scripts/sync-from-web.mjs (source sha256 042f9fbcf113).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/kit/CalculatorTool";
import { money, num } from "@/kit/format";
import { byCurrency } from "./defaults";
import { ratePct } from "./formulas";

const FIELDS: CalcField[] = [
  { key: "currency", label: "Currency", kind: "currency" },
  { key: "visitors", label: "Visitors (or sessions, leads)", kind: "number", default: 12000, min: 0, step: 100 },
  { key: "conversions", label: "Conversions", kind: "number", default: 300, min: 0, step: 1, hint: "Orders, sign-ups, form fills: whatever counts as success." },
  { key: "aov", label: "Average order value (optional)", kind: "number", default: byCurrency(1500, 60), min: 0, step: 10 },
  { key: "target", label: "Target conversion rate (optional)", kind: "number", default: 3, min: 0, max: 100, step: 0.1, suffix: "%" },
];

function compute(v: CalcValues) {
  const cur = v.s("currency");
  const visitors = v.n("visitors");
  const conv = v.n("conversions");
  const aov = v.n("aov");
  const target = v.n("target");
  if (!(visitors > 0)) return { error: "Enter the number of visitors (above zero)." };
  if (!(conv >= 0)) return { error: "Enter the number of conversions (0 or more)." };
  if (conv > visitors) return { error: "Conversions are higher than visitors. Count unique converters, or use orders per session only if each session can convert once." };
  const rate = ratePct(conv, visitors);
  const hasAov = aov > 0;
  const hasTarget = target > 0 && target <= 100;
  const neededConv = hasTarget ? Math.ceil((visitors * target) / 100) : 0;
  return {
    primary: { label: "Conversion rate", value: `${num(rate, 2)}%`, sub: `${num(conv, 0)} of ${num(visitors, 0)} visitors converted` },
    items: [
      { label: "Visitors per conversion", value: conv > 0 ? num(visitors / conv, 1) : "—" },
      { label: "Did not convert", value: num(visitors - conv, 0) },
      ...(hasAov
        ? [
            { label: "Revenue", value: money(conv * aov, cur, 0) },
            { label: "Revenue per visitor", value: money((conv * aov) / visitors, cur) },
          ]
        : []),
      ...(hasTarget
        ? [
            { label: `Conversions at ${num(target, 2)}%`, value: num(neededConv, 0) },
            { label: hasAov ? "Extra revenue at target" : "Extra conversions at target", value: hasAov ? money(Math.max(0, neededConv - conv) * aov, cur, 0) : num(Math.max(0, neededConv - conv), 0) },
          ]
        : []),
    ],
    breakdown: [
      { label: "Converted", value: conv, tone: "bg-mint" },
      { label: "Did not convert", value: visitors - conv, tone: "bg-stone" },
    ],
  };
}

export default function ConversionRateCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
