// Copied from kissthepdf-web/src/features/tools/business/commerce/RoiCalculator.tsx by scripts/sync-from-web.mjs (source sha256 cc5ce8a41189).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/kit/CalculatorTool";
import { money, num } from "@/kit/format";
import { byCurrency } from "./defaults";
import { roi } from "./formulas";

const FIELDS: CalcField[] = [
  { key: "currency", label: "Currency", kind: "currency" },
  { key: "invested", label: "Amount invested", kind: "number", default: byCurrency(100000, 10000), min: 0, step: 1000, hint: "Include fees and other costs of the investment." },
  { key: "final", label: "Amount returned (final value)", kind: "number", default: byCurrency(145000, 14500), min: 0, step: 1000, hint: "Sale value plus any income received." },
  { key: "years", label: "Holding period", kind: "number", default: 3, min: 0, max: 100, step: 0.25, suffix: "years", hint: "Needed for the annualised ROI. Use decimals for months (6 months = 0.5)." },
];

function compute(v: CalcValues) {
  const cur = v.s("currency");
  const inv = v.n("invested");
  const fin = v.n("final");
  const years = v.n("years");
  if (!(inv > 0)) return { error: "Enter the amount invested (above zero)." };
  if (!(fin >= 0)) return { error: "Enter the final value (0 or more)." };
  const r = roi(inv, fin, years);
  const hasYears = years > 0 && Number.isFinite(r.annualPct);
  return {
    primary: { label: r.gain >= 0 ? "Return on investment" : "Loss on investment", value: `${num(r.roiPct, 2)}%`, sub: `${r.gain >= 0 ? "Gain" : "Loss"} of ${money(Math.abs(r.gain), cur)} on ${money(inv, cur)}` },
    items: [
      { label: "Net gain / loss", value: money(r.gain, cur) },
      { label: "Annualised ROI", value: hasYears ? `${num(r.annualPct, 2)}% a year` : "Add a holding period" },
      { label: "Money multiple", value: `× ${num(r.multiple, 3)}` },
      { label: "Final value", value: money(fin, cur) },
    ],
    breakdown:
      r.gain >= 0
        ? [
            { label: "Invested", value: inv, tone: "bg-violet" },
            { label: "Gain", value: r.gain, tone: "bg-mint" },
          ]
        : undefined,
    notes: hasYears && years < 1 ? ["Annualising a return over less than a year assumes you could repeat it all year, which can exaggerate it."] : undefined,
  };
}

export default function RoiCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
