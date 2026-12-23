"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { compoundGrowth, savingsNeeded } from "./formulas";
import { currencyField, need, yearRows } from "./shared";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const FIELDS: CalcField[] = [
  currencyField,
  { key: "target", label: msg("Savings goal"), kind: "number", default: 1000000, min: 0, step: 10000 },
  { key: "current", label: msg("Already saved"), kind: "number", default: 0, min: 0, step: 1000 },
  { key: "years", label: msg("Time to reach it"), kind: "number", default: 5, min: 0, step: 1, suffix: msg("years") },
  { key: "rate", label: msg("Expected return"), kind: "number", default: 7, min: 0, max: 50, step: 0.25, suffix: msg("% a year"), hint: msg("0 for a savings jar; a deposit or fund rate otherwise.") },
];

function compute(v: CalcValues, t: Translate) {
  const cur = v.s("currency");
  const target = v.n("target");
  const current = v.n("current") || 0;
  const years = v.n("years");
  const rate = v.n("rate") || 0;
  need(target > 0, msg("Enter a savings goal."));
  need(current >= 0, msg("Already saved can't be negative."));
  need(years > 0 && years <= 80, msg("Enter a time between 1 month and 80 years."));
  const months = Math.max(1, Math.round(years * 12));
  const pmt = savingsNeeded(target, current, rate, months);
  if (pmt <= 0) {
    return {
      primary: { label: msg("Monthly saving needed"), value: money(0, cur), sub: msg("What you've already saved will grow to the goal on its own.") },
      items: [{ label: msg("Projected value"), value: money(compoundGrowth(current, rate, years, 12).final, cur, 0) }],
    };
  }
  const g = compoundGrowth(current, rate, months / 12, 12, pmt);
  const deposits = current + pmt * months;
  return {
    primary: { label: msg("Save each month"), value: money(pmt, cur), sub: t("for {months} months to reach {amount}", { months, amount: money(target, cur, 0) }) },
    items: [
      { label: msg("Save each week"), value: money((pmt * 12) / 52, cur) },
      { label: msg("Save each year"), value: money(pmt * 12, cur) },
      { label: msg("Total you put in"), value: money(deposits, cur, 0) },
      { label: msg("Growth from returns"), value: money(target - deposits, cur, 0), hint: t("{percent}% of the goal", { percent: num(((target - deposits) / target) * 100, 1) }) },
    ],
    breakdown: [
      { label: msg("Already saved"), value: current, tone: "bg-sky" },
      { label: msg("New savings"), value: pmt * months, tone: "bg-violet" },
      { label: msg("Returns"), value: Math.max(0, target - deposits), tone: "bg-mint" },
    ].filter((b) => b.value > 0),
    table: { caption: msg("Progress year by year"), columns: [msg("Year"), msg("Saved this year"), msg("Returns"), msg("Balance")], rows: yearRows(g.rows, cur, t), csvName: "savings-plan.csv" },
  };
}

export default function SavingsGoalCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} />;
}
