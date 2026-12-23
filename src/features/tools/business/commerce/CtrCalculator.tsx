"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { ratePct } from "./formulas";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const FIELDS: CalcField[] = [
  { key: "currency", label: msg("Currency"), kind: "currency" },
  { key: "impressions", label: msg("Impressions"), kind: "number", default: 80000, min: 0, step: 100, hint: msg("Times the ad, search result or email was shown (or delivered).") },
  { key: "clicks", label: msg("Clicks"), kind: "number", default: 1600, min: 0, step: 1 },
  { key: "cost", label: msg("Cost (optional)"), kind: "number", default: 0, min: 0, step: 100, hint: msg("Add the spend to also see CPC and CPM.") },
  { key: "target", label: msg("Target CTR (optional)"), kind: "number", default: 0, min: 0, max: 100, step: 0.1, suffix: "%" },
];

function compute(v: CalcValues, t: Translate) {
  const cur = v.s("currency");
  const imp = v.n("impressions");
  const clicks = v.n("clicks");
  const cost = v.n("cost");
  const target = v.n("target");
  if (!(imp > 0)) return { error: msg("Enter the number of impressions (above zero).") };
  if (!(clicks >= 0)) return { error: msg("Enter the number of clicks (0 or more).") };
  if (clicks > imp) return { error: msg("Clicks can't be more than impressions. Check that both numbers cover the same period and campaign.") };
  const ctr = ratePct(clicks, imp);
  return {
    primary: { label: msg("Click-through rate"), value: `${num(ctr, 2)}%`, sub: t("{clicks} clicks from {impressions} impressions", { clicks: num(clicks, 0), impressions: num(imp, 0) }) },
    items: [
      { label: msg("Clicks per 1,000 impressions"), value: num((clicks / imp) * 1000, 2) },
      { label: msg("Impressions per click"), value: clicks > 0 ? num(imp / clicks, 1) : "—" },
      ...(cost > 0
        ? [
            { label: msg("Cost per click (CPC)"), value: clicks > 0 ? money(cost / clicks, cur) : "—" },
            { label: msg("Cost per 1,000 impressions (CPM)"), value: money((cost / imp) * 1000, cur) },
          ]
        : []),
      ...(target > 0 && target <= 100 ? [{ label: t("Clicks at {rate}% CTR", { rate: num(target, 2) }), value: num(Math.round((imp * target) / 100), 0) }] : []),
    ],
    notes: [msg("Typical CTRs vary widely: search ads often 3–6%, display ads under 1%, organic search results depend heavily on position.")],
  };
}

export default function CtrCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} />;
}
