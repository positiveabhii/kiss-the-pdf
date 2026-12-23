"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { fdMaturity } from "./formulas";
import { currencyField, need } from "./shared";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const FIELDS: CalcField[] = [
  currencyField,
  { key: "principal", label: msg("Deposit amount"), kind: "number", default: 100000, min: 0, step: 1000 },
  { key: "rate", label: msg("Interest rate (yearly)"), kind: "number", default: 7, min: 0, max: 30, step: 0.05, suffix: "% p.a." },
  { key: "years", label: msg("Years"), kind: "number", default: 5, min: 0, max: 20, step: 1 },
  { key: "months", label: msg("Months"), kind: "number", default: 0, min: 0, max: 11, step: 1 },
  { key: "days", label: msg("Days"), kind: "number", default: 0, min: 0, max: 30, step: 1 },
  {
    key: "freq",
    label: msg("Interest"),
    kind: "select",
    default: "4",
    options: [
      { value: "4", label: msg("Compounded quarterly (most Indian banks)") },
      { value: "12", label: msg("Compounded monthly") },
      { value: "2", label: msg("Compounded half-yearly") },
      { value: "1", label: msg("Compounded yearly") },
      { value: "0", label: msg("Simple interest (paid out)") },
    ],
  },
];

function compute(v: CalcValues, t: Translate) {
  const cur = v.s("currency");
  const p = v.n("principal");
  const rate = v.n("rate");
  const years = (v.n("years") || 0) + (v.n("months") || 0) / 12 + (v.n("days") || 0) / 365;
  const freq = Number(v.s("freq"));
  need(p > 0, msg("Enter a deposit amount above zero."));
  need(rate >= 0 && rate <= 50, msg("Enter an interest rate between 0% and 50%."));
  need(years > 0 && years <= 30, msg("Enter a tenure between 1 day and 30 years."));
  // Indian banks pay simple interest on deposits shorter than 6 months.
  const short = years < 0.5 && freq !== 0;
  const maturity = fdMaturity(p, rate, years, short ? 0 : freq);
  const interest = maturity - p;
  const yieldPct = (Math.pow(maturity / p, 1 / years) - 1) * 100;
  const rows: (string | number)[][] = [];
  for (let y = 1; y <= Math.ceil(years); y++) {
    const at = Math.min(y, years);
    const val = fdMaturity(p, rate, at, short ? 0 : freq);
    rows.push([t("Year {year}", { year: y }), money(val - p, cur, 0), money(val, cur, 0)]);
  }
  return {
    primary: { label: msg("Maturity amount"), value: money(maturity, cur), sub: t("Interest earned {amount}", { amount: money(interest, cur) }) },
    items: [
      { label: msg("Deposit"), value: money(p, cur) },
      { label: msg("Interest earned"), value: money(interest, cur) },
      { label: msg("Effective yearly yield"), value: `${num(yieldPct, 2)}%` },
      { label: msg("Tenure"), value: t("{months} months", { months: num(years * 12, 1) }) },
    ],
    breakdown: [
      { label: msg("Deposit"), value: p, tone: "bg-violet" },
      { label: msg("Interest"), value: interest, tone: "bg-mint" },
    ],
    table: { caption: msg("Value at the end of each year"), columns: [msg("Year"), msg("Interest so far"), msg("Value")], rows, csvName: "fd-growth.csv" },
    notes: [
      short
        ? msg("Deposits shorter than 6 months usually earn simple interest, so that is what is shown.")
        : msg("Interest on FDs is taxable, and banks deduct TDS when the year's interest crosses the threshold. The maturity shown is before tax."),
    ],
  };
}

export default function FdCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} columns={2} />;
}
