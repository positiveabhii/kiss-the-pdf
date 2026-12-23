"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { byCurrency } from "./defaults";
import { freelanceRate } from "./formulas";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const FIELDS: CalcField[] = [
  { key: "currency", label: msg("Currency"), kind: "currency" },
  { key: "takeHome", label: msg("Take-home income you want (per year)"), kind: "number", default: byCurrency(1200000, 60000), min: 0, step: 10000, hint: msg("What you want left after tax and business costs.") },
  { key: "expenses", label: msg("Business expenses (per year)"), kind: "number", default: byCurrency(150000, 8000), min: 0, step: 1000, hint: msg("Laptop, software, internet, co-working, insurance, accountant.") },
  { key: "tax", label: msg("Income tax rate (effective)"), kind: "number", default: 20, min: 0, max: 90, step: 0.5, suffix: "%" },
  { key: "hours", label: msg("Billable hours per week"), kind: "number", default: 25, min: 1, max: 80, step: 1, hint: msg("Hours you can actually invoice, not hours worked. 20–30 is typical.") },
  { key: "weeksOff", label: msg("Weeks off per year"), kind: "number", default: 6, min: 0, max: 51, step: 1, hint: msg("Holidays, public holidays, sick days, quiet periods.") },
  { key: "buffer", label: msg("Profit / savings buffer"), kind: "number", default: 10, min: 0, max: 100, step: 1, suffix: "%", hint: msg("Extra on top for lean months and growth.") },
  { key: "day", label: msg("Hours in a working day"), kind: "number", default: 8, min: 1, max: 24, step: 0.5 },
];

function compute(v: CalcValues, t: Translate) {
  const cur = v.s("currency");
  const takeHome = v.n("takeHome");
  const expenses = Number.isFinite(v.n("expenses")) ? v.n("expenses") : 0;
  const tax = Number.isFinite(v.n("tax")) ? v.n("tax") : 0;
  const hours = v.n("hours");
  const weeksOff = Number.isFinite(v.n("weeksOff")) ? v.n("weeksOff") : 0;
  const buffer = Number.isFinite(v.n("buffer")) ? v.n("buffer") : 0;
  const day = v.n("day");
  if (!(takeHome >= 0)) return { error: msg("Enter the yearly take-home income you want.") };
  if (!(expenses >= 0) || !(buffer >= 0)) return { error: msg("Expenses and buffer can't be negative.") };
  if (!(tax >= 0 && tax < 100)) return { error: msg("Enter a tax rate from 0% to below 100%.") };
  if (!(hours > 0 && hours <= 80)) return { error: msg("Billable hours per week must be between 1 and 80.") };
  if (!(weeksOff >= 0 && weeksOff < 52)) return { error: msg("Weeks off must be between 0 and 51.") };
  if (!(day > 0 && day <= 24)) return { error: msg("Hours in a working day must be between 1 and 24.") };

  const r = freelanceRate({ takeHome, expenses, taxPct: tax, billableHoursPerWeek: hours, weeksOff, bufferPct: buffer });
  if (!r) return { error: msg("Check the hours and weeks: there are no billable hours left.") };
  const bufferAmt = r.revenue - (expenses + r.preTax);
  return {
    primary: { label: msg("Minimum hourly rate"), value: money(r.hourly, cur), sub: t("{hours} billable hours a year over {weeks} working weeks", { hours: num(r.hours, 0), weeks: num(r.weeks, 0) }) },
    items: [
      { label: t("Day rate ({hours} h)", { hours: num(day, 1) }), value: money(r.hourly * day, cur) },
      { label: msg("Weekly billing"), value: money(r.hourly * hours, cur) },
      { label: msg("Revenue needed per year"), value: money(r.revenue, cur, 0) },
      { label: msg("Revenue needed per month"), value: money(r.revenue / 12, cur, 0) },
      { label: msg("Income tax"), value: money(r.tax, cur, 0) },
      { label: msg("Rounded-up rate to quote"), value: money(Math.ceil(r.hourly / 5) * 5, cur, 0) },
    ],
    breakdown: [
      { label: msg("Take-home"), value: takeHome, tone: "bg-mint" },
      { label: msg("Tax"), value: r.tax, tone: "bg-coral" },
      { label: msg("Expenses"), value: expenses, tone: "bg-butter" },
      { label: msg("Buffer"), value: bufferAmt, tone: "bg-sky" },
    ],
    notes: [msg("This is a floor, not a market rate: charge more if clients value your speciality, and check what similar freelancers in your field ask.")],
  };
}

export default function FreelanceRateCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} />;
}
