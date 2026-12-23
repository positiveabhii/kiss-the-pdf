"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { byCurrency } from "./defaults";
import { roi } from "./formulas";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const FIELDS: CalcField[] = [
  { key: "currency", label: msg("Currency"), kind: "currency" },
  { key: "invested", label: msg("Amount invested"), kind: "number", default: byCurrency(100000, 10000), min: 0, step: 1000, hint: msg("Include fees and other costs of the investment.") },
  { key: "final", label: msg("Amount returned (final value)"), kind: "number", default: byCurrency(145000, 14500), min: 0, step: 1000, hint: msg("Sale value plus any income received.") },
  { key: "years", label: msg("Holding period"), kind: "number", default: 3, min: 0, max: 100, step: 0.25, suffix: msg("years"), hint: msg("Needed for the annualised ROI. Use decimals for months (6 months = 0.5).") },
];

function compute(v: CalcValues, t: Translate) {
  const cur = v.s("currency");
  const inv = v.n("invested");
  const fin = v.n("final");
  const years = v.n("years");
  if (!(inv > 0)) return { error: msg("Enter the amount invested (above zero).") };
  if (!(fin >= 0)) return { error: msg("Enter the final value (0 or more).") };
  const r = roi(inv, fin, years);
  const hasYears = years > 0 && Number.isFinite(r.annualPct);
  return {
    primary: { label: r.gain >= 0 ? msg("Return on investment") : msg("Loss on investment"), value: `${num(r.roiPct, 2)}%`, sub: t(r.gain >= 0 ? msg("Gain of {amount} on {invested}") : msg("Loss of {amount} on {invested}"), { amount: money(Math.abs(r.gain), cur), invested: money(inv, cur) }) },
    items: [
      { label: msg("Net gain / loss"), value: money(r.gain, cur) },
      { label: msg("Annualised ROI"), value: hasYears ? t("{percent}% a year", { percent: num(r.annualPct, 2) }) : t("Add a holding period") },
      { label: msg("Money multiple"), value: `× ${num(r.multiple, 3)}` },
      { label: msg("Final value"), value: money(fin, cur) },
    ],
    breakdown:
      r.gain >= 0
        ? [
            { label: msg("Invested"), value: inv, tone: "bg-violet" },
            { label: msg("Gain"), value: r.gain, tone: "bg-mint" },
          ]
        : undefined,
    notes: hasYears && years < 1 ? [msg("Annualising a return over less than a year assumes you could repeat it all year, which can exaggerate it.")] : undefined,
  };
}

export default function RoiCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} />;
}
