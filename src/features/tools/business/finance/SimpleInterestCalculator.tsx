"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { compoundGrowth, simpleInterest } from "./formulas";
import { currencyField, need } from "./shared";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const FIELDS: CalcField[] = [
  currencyField,
  { key: "principal", label: msg("Principal"), kind: "number", default: 50000, min: 0, step: 1000 },
  { key: "rate", label: msg("Interest rate"), kind: "number", default: 8, min: 0, max: 100, step: 0.1, suffix: "%" },
  { key: "per", label: msg("Rate is per"), kind: "segmented", default: "year", options: [{ value: "year", label: msg("Year") }, { value: "month", label: msg("Month") }] },
  { key: "time", label: msg("Time"), kind: "number", default: 3, min: 0, step: 1 },
  { key: "unit", label: msg("Time in"), kind: "segmented", default: "years", options: [{ value: "years", label: msg("Years") }, { value: "months", label: msg("Months") }, { value: "days", label: msg("Days") }] },
];

function compute(v: CalcValues, t: Translate) {
  const cur = v.s("currency");
  const p = v.n("principal");
  const rateIn = v.n("rate");
  const time = v.n("time");
  need(p > 0, msg("Enter a principal above zero."));
  need(rateIn >= 0, msg("Enter an interest rate (0 or more)."));
  need(time > 0, msg("Enter a time above zero."));
  const yearly = v.s("per") === "month" ? rateIn * 12 : rateIn;
  const unit = v.s("unit");
  const years = unit === "years" ? time : unit === "months" ? time / 12 : time / 365;
  const si = simpleInterest(p, yearly, years);
  const ci = compoundGrowth(p, yearly, years, 1).final - p;
  const rows: (string | number)[][] = [];
  if (years >= 1 && years <= 100) for (let y = 1; y <= Math.ceil(years); y++) rows.push([t("Year {year}", { year: y }), money(simpleInterest(p, yearly, Math.min(y, years)), cur), money(p + simpleInterest(p, yearly, Math.min(y, years)), cur)]);
  return {
    primary: { label: msg("Simple interest"), value: money(si, cur), sub: t("Total amount {amount}", { amount: money(p + si, cur) }) },
    items: [
      { label: msg("Total amount (A = P + SI)"), value: money(p + si, cur) },
      { label: msg("Yearly rate"), value: `${num(yearly, 3)}%` },
      { label: msg("Interest per year"), value: money(simpleInterest(p, yearly, 1), cur) },
      { label: msg("Compound interest instead"), value: money(ci, cur), hint: msg("Same rate, compounded yearly") },
    ],
    breakdown: [
      { label: msg("Principal"), value: p, tone: "bg-violet" },
      { label: msg("Interest"), value: si, tone: "bg-butter" },
    ],
    table: { caption: msg("Interest by year"), columns: [msg("Year"), msg("Interest so far"), msg("Amount")], rows, csvName: "simple-interest.csv" },
    notes: unit === "days" ? [msg("Days are converted using a 365-day year, the usual convention for loans and deposits.")] : undefined,
  };
}

export default function SimpleInterestCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} />;
}
