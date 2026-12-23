"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { compoundGrowth } from "./formulas";
import { currencyField, FREQUENCIES, need, yearRows } from "./shared";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const FIELDS: CalcField[] = [
  currencyField,
  { key: "principal", label: msg("Initial amount"), kind: "number", default: 100000, min: 0, step: 1000 },
  { key: "rate", label: msg("Interest rate (yearly)"), kind: "number", default: 8, min: 0, max: 100, step: 0.1, suffix: "% p.a." },
  { key: "years", label: msg("Time period"), kind: "number", default: 10, min: 0, max: 100, step: 1, suffix: msg("years") },
  { key: "freq", label: msg("Compounding"), kind: "select", default: "12", options: FREQUENCIES },
  { key: "monthly", label: msg("Monthly contribution"), kind: "number", default: 0, min: 0, step: 500, hint: msg("Optional. Added at the end of every month.") },
];

function compute(v: CalcValues, t: Translate) {
  const cur = v.s("currency");
  const p = v.n("principal") || 0;
  const rate = v.n("rate");
  const years = v.n("years");
  const freq = Number(v.s("freq"));
  const monthly = v.n("monthly") || 0;
  need(p >= 0 && monthly >= 0, msg("Amounts can't be negative."));
  need(p > 0 || monthly > 0, msg("Enter an initial amount or a monthly contribution."));
  need(rate >= 0 && rate <= 100, msg("Enter an interest rate between 0% and 100%."));
  need(years > 0 && years <= 100, msg("Enter a time period between 1 month and 100 years."));
  const r = compoundGrowth(p, rate, years, freq, monthly);
  const ear = Math.pow(1 + rate / 100 / freq, freq) - 1;
  return {
    primary: { label: msg("Future value"), value: money(r.final, cur), sub: t("After {years} years, compounded {frequency}", { years: num(years, 2), frequency: t(FREQUENCIES.find((f) => f.value === String(freq))?.label ?? "").toLowerCase() }) },
    items: [
      { label: msg("Total interest"), value: money(r.interest, cur) },
      { label: msg("Total deposits"), value: money(r.deposits, cur) },
      { label: msg("Effective annual rate"), value: `${num(ear * 100, 3)}%`, hint: msg("What the rate is worth after compounding") },
      { label: msg("Growth"), value: `${num(r.final / r.deposits, 2)}×` },
    ],
    breakdown: [
      { label: msg("Initial amount"), value: p, tone: "bg-violet" },
      { label: msg("Contributions"), value: r.deposits - p, tone: "bg-sky" },
      { label: msg("Interest"), value: r.interest, tone: "bg-butter" },
    ].filter((b) => b.value > 0),
    table: { caption: msg("Year-by-year growth"), columns: [msg("Year"), msg("Contributions"), msg("Interest"), msg("Balance")], rows: yearRows(r.rows, cur, t), csvName: "compound-interest.csv" },
  };
}

export default function CompoundInterestCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} />;
}
