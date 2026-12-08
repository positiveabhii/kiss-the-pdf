// Copied from kissthepdf-web/src/features/tools/business/commerce/CtrCalculator.tsx by scripts/sync-from-web.mjs (source sha256 149e518b924a).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/kit/CalculatorTool";
import { money, num } from "@/kit/format";
import { ratePct } from "./formulas";

const FIELDS: CalcField[] = [
  { key: "currency", label: "Currency", kind: "currency" },
  { key: "impressions", label: "Impressions", kind: "number", default: 80000, min: 0, step: 100, hint: "Times the ad, search result or email was shown (or delivered)." },
  { key: "clicks", label: "Clicks", kind: "number", default: 1600, min: 0, step: 1 },
  { key: "cost", label: "Cost (optional)", kind: "number", default: 0, min: 0, step: 100, hint: "Add the spend to also see CPC and CPM." },
  { key: "target", label: "Target CTR (optional)", kind: "number", default: 0, min: 0, max: 100, step: 0.1, suffix: "%" },
];

function compute(v: CalcValues) {
  const cur = v.s("currency");
  const imp = v.n("impressions");
  const clicks = v.n("clicks");
  const cost = v.n("cost");
  const target = v.n("target");
  if (!(imp > 0)) return { error: "Enter the number of impressions (above zero)." };
  if (!(clicks >= 0)) return { error: "Enter the number of clicks (0 or more)." };
  if (clicks > imp) return { error: "Clicks can't be more than impressions. Check that both numbers cover the same period and campaign." };
  const ctr = ratePct(clicks, imp);
  return {
    primary: { label: "Click-through rate", value: `${num(ctr, 2)}%`, sub: `${num(clicks, 0)} clicks from ${num(imp, 0)} impressions` },
    items: [
      { label: "Clicks per 1,000 impressions", value: num((clicks / imp) * 1000, 2) },
      { label: "Impressions per click", value: clicks > 0 ? num(imp / clicks, 1) : "—" },
      ...(cost > 0
        ? [
            { label: "Cost per click (CPC)", value: clicks > 0 ? money(cost / clicks, cur) : "—" },
            { label: "Cost per 1,000 impressions (CPM)", value: money((cost / imp) * 1000, cur) },
          ]
        : []),
      ...(target > 0 && target <= 100 ? [{ label: `Clicks at ${num(target, 2)}% CTR`, value: num(Math.round((imp * target) / 100), 0) }] : []),
    ],
    notes: ["Typical CTRs vary widely: search ads often 3–6%, display ads under 1%, organic search results depend heavily on position."],
  };
}

export default function CtrCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
