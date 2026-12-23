"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { inflate } from "./formulas";
import { currencyField, need } from "./shared";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const FIELDS: CalcField[] = [
  currencyField,
  { key: "amount", label: msg("Amount today"), kind: "number", default: 100000, min: 0, step: 1000 },
  { key: "rate", label: msg("Inflation rate"), kind: "number", default: 6, min: -20, max: 100, step: 0.1, suffix: msg("% a year"), hint: msg("Long-run averages: around 5–6% in India, 2–3% in the US, UK and euro area.") },
  { key: "years", label: msg("Years"), kind: "number", default: 10, min: 1, max: 100, step: 1 },
];

function compute(v: CalcValues, t: Translate) {
  const cur = v.s("currency");
  const amount = v.n("amount");
  const rate = v.n("rate");
  const years = v.n("years");
  need(amount > 0, msg("Enter an amount above zero."));
  need(rate > -100 && rate <= 100, msg("Enter an inflation rate between −99% and 100%."));
  need(years > 0 && years <= 200, msg("Enter a number of years above zero."));
  const r = inflate(amount, rate, years);
  const rows: (string | number)[][] = [];
  for (let y = 1; y <= Math.ceil(years) && y <= 100; y++) {
    const x = inflate(amount, rate, Math.min(y, years));
    rows.push([t("Year {year}", { year: y }), money(x.futureCost, cur, 0), money(x.purchasingPower, cur, 0)]);
  }
  return {
    primary: { label: t("Cost in {years} years", { years: num(years) }), value: money(r.futureCost, cur, 0), sub: t("What {amount} buys today will cost this much", { amount: money(amount, cur, 0) }) },
    items: [
      { label: msg("Future value of today's money"), value: money(r.purchasingPower, cur, 0), hint: t("{amount} kept as cash will only buy this much", { amount: money(amount, cur, 0) }) },
      { label: msg("Loss of purchasing power"), value: `${num((1 - r.purchasingPower / amount) * 100, 1)}%` },
      { label: msg("Prices rise by"), value: `${num((r.futureCost / amount - 1) * 100, 1)}%` },
      { label: msg("Prices double in"), value: rate > 0 ? t("{years} years", { years: num(Math.log(2) / Math.log(1 + rate / 100), 1) }) : t("Never") },
    ],
    table: { caption: msg("Year by year"), columns: [msg("Year"), msg("Cost of the same things"), msg("Buying power of today's amount")], rows, csvName: "inflation.csv" },
  };
}

export default function InflationCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} />;
}
