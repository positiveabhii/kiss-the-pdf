"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { lumpsumValue, sipClosedForm } from "./formulas";
import { currencyField, need } from "./shared";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const FIELDS: CalcField[] = [
  currencyField,
  { key: "amount", label: msg("One-time investment"), kind: "number", default: 100000, min: 0, step: 1000 },
  { key: "rate", label: msg("Expected return (yearly)"), kind: "number", default: 12, min: 0, max: 50, step: 0.5, suffix: "% p.a." },
  { key: "years", label: msg("Time period"), kind: "number", default: 10, min: 1, max: 60, step: 1, suffix: msg("years") },
];

function compute(v: CalcValues, t: Translate) {
  const cur = v.s("currency");
  const p = v.n("amount");
  const rate = v.n("rate");
  const years = v.n("years");
  need(p > 0, msg("Enter an investment amount above zero."));
  need(rate >= 0 && rate <= 100, msg("Enter an expected return between 0% and 100%."));
  need(years > 0 && years <= 100, msg("Enter a time period between 1 and 100 years."));
  const fv = lumpsumValue(p, rate, years);
  const months = Math.round(years * 12);
  const sipEq = sipClosedForm(p / months, rate, months);
  const rows: (string | number)[][] = [];
  for (let y = 1; y <= Math.ceil(years); y++) {
    const val = lumpsumValue(p, rate, Math.min(y, years));
    rows.push([t("Year {year}", { year: y }), money(val - p, cur, 0), money(val, cur, 0)]);
  }
  return {
    primary: { label: msg("Estimated value"), value: money(fv, cur, 0), sub: t("{multiple}× your money in {years} years", { multiple: num(fv / p, 2), years: num(years, 1) }) },
    items: [
      { label: msg("Invested"), value: money(p, cur, 0) },
      { label: msg("Estimated returns"), value: money(fv - p, cur, 0) },
      { label: msg("Same money as a monthly SIP"), value: money(sipEq, cur, 0), hint: t("{amount} a month for {months} months", { amount: money(p / months, cur, 0), months }) },
      { label: msg("Absolute return"), value: `${num(((fv - p) / p) * 100, 1)}%` },
    ],
    breakdown: [
      { label: msg("Invested"), value: p, tone: "bg-violet" },
      { label: msg("Returns"), value: fv - p, tone: "bg-mint" },
    ],
    table: { caption: msg("Value at the end of each year"), columns: [msg("Year"), msg("Returns so far"), msg("Value")], rows, csvName: "lumpsum-growth.csv" },
    notes: [msg("Market returns vary year to year. This assumes a constant yearly return, compounded once a year.")],
  };
}

export default function LumpsumCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} />;
}
