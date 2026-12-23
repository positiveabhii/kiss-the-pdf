"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { sipValue } from "./formulas";
import { currencyField, need, yearRows } from "./shared";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const FIELDS: CalcField[] = [
  currencyField,
  { key: "monthly", label: msg("Monthly investment"), kind: "number", default: 10000, min: 0, step: 500 },
  { key: "rate", label: msg("Expected return (yearly)"), kind: "number", default: 12, min: 0, max: 50, step: 0.5, suffix: "% p.a." },
  { key: "years", label: msg("Time period"), kind: "number", default: 10, min: 1, max: 50, step: 1, suffix: msg("years") },
  { key: "stepup", label: msg("Annual step-up"), kind: "number", default: 0, min: 0, max: 50, step: 1, suffix: msg("% a year"), hint: msg("Raise your SIP by this much every year (0 for a flat SIP).") },
];

function compute(v: CalcValues, t: Translate) {
  const cur = v.s("currency");
  const p = v.n("monthly");
  const rate = v.n("rate");
  const years = v.n("years");
  const step = v.n("stepup") || 0;
  need(p > 0, msg("Enter a monthly investment above zero."));
  need(rate >= 0 && rate <= 100, msg("Enter an expected return between 0% and 100%."));
  need(years >= 1 && years <= 60, msg("Enter a time period between 1 and 60 years."));
  need(step >= 0 && step <= 100, msg("Step-up must be between 0% and 100%."));
  const r = sipValue(p, rate, years, step);
  const gains = r.final - r.invested;
  return {
    primary: { label: msg("Estimated value"), value: money(r.final, cur, 0), sub: t("{multiple}× what you put in over {years} years", { multiple: num(r.final / r.invested, 2), years: num(years, 1) }) },
    items: [
      { label: msg("Total invested"), value: money(r.invested, cur, 0) },
      { label: msg("Estimated returns"), value: money(gains, cur, 0) },
      { label: msg("Last monthly SIP"), value: money(p * Math.pow(1 + step / 100, Math.ceil(years) - 1), cur, 0), hint: step ? msg("After yearly step-ups") : undefined },
      { label: msg("Returns share"), value: `${num((gains / r.final) * 100, 1)}%` },
    ],
    breakdown: [
      { label: msg("Invested"), value: r.invested, tone: "bg-violet" },
      { label: msg("Returns"), value: gains, tone: "bg-mint" },
    ],
    table: { caption: msg("Growth year by year"), columns: [msg("Year"), msg("Invested"), msg("Returns"), msg("Value")], rows: yearRows(r.rows, cur, t), csvName: "sip-growth.csv" },
    notes: [msg("Mutual fund returns are not guaranteed. This assumes a constant yearly return and instalments at the start of each month, the convention most SIP calculators use.")],
  };
}

export default function SipCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} />;
}
