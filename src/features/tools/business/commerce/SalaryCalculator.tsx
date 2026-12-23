"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { byCurrency } from "./defaults";
import { convertPay, type PayPeriod } from "./formulas";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const PERIODS: { value: PayPeriod; label: string; name: string; pay: string }[] = [
  { value: "hour", label: msg("Per hour"), name: msg("Hourly"), pay: msg("Hourly pay") },
  { value: "day", label: msg("Per day"), name: msg("Daily"), pay: msg("Daily pay") },
  { value: "week", label: msg("Per week"), name: msg("Weekly"), pay: msg("Weekly pay") },
  { value: "month", label: msg("Per month"), name: msg("Monthly"), pay: msg("Monthly pay") },
  { value: "year", label: msg("Per year"), name: msg("Yearly"), pay: msg("Yearly pay") },
];

const FIELDS: CalcField[] = [
  { key: "currency", label: msg("Currency"), kind: "currency" },
  { key: "amount", label: msg("Pay"), kind: "number", default: byCurrency(50000, 4500), min: 0, step: 100 },
  { key: "period", label: msg("Pay is"), kind: "select", default: "month", options: PERIODS.map((p) => ({ value: p.value, label: p.label })) },
  { key: "hours", label: msg("Hours per day"), kind: "number", default: 8, min: 0.5, max: 24, step: 0.5 },
  { key: "days", label: msg("Days per week"), kind: "number", default: 5, min: 0.5, max: 7, step: 0.5 },
  { key: "weeks", label: msg("Paid weeks per year"), kind: "number", default: 52, min: 1, max: 52, step: 1, hint: msg("52 if holidays are paid. Lower it for unpaid time off.") },
];

function compute(v: CalcValues, t: Translate) {
  const cur = v.s("currency");
  const amount = v.n("amount");
  const period = (PERIODS.some((p) => p.value === v.s("period")) ? v.s("period") : "month") as PayPeriod;
  const hours = v.n("hours");
  const days = v.n("days");
  const weeks = v.n("weeks");
  if (!(amount >= 0)) return { error: msg("Enter your pay (0 or more).") };
  if (!(hours > 0 && hours <= 24)) return { error: msg("Hours per day must be between 0.5 and 24.") };
  if (!(days > 0 && days <= 7)) return { error: msg("Days per week must be between 0.5 and 7.") };
  if (!(weeks >= 1 && weeks <= 52)) return { error: msg("Paid weeks per year must be between 1 and 52.") };

  const r = convertPay(amount, period, hours, days, weeks);
  const show: PayPeriod = period === "year" ? "month" : "year";
  const payLabel = PERIODS.find((p) => p.value === show)!.pay;
  return {
    primary: { label: payLabel, value: money(r[show], cur), sub: t("From {amount} {period}", { amount: money(amount, cur), period: t(PERIODS.find((p) => p.value === period)!.label).toLowerCase() }) },
    items: PERIODS.map((p) => ({ label: p.name, value: money(r[p.value], cur) })).concat([{ label: msg("Working hours per year"), value: num(r.hoursPerYear, 1) }]),
    notes: [
      t("Based on {hours} hours a day, {days} days a week and {weeks} paid weeks a year. Figures are before tax and deductions; a month is a year divided by 12, not 4 weeks.", { hours: num(hours, 2), days: num(days, 2), weeks: num(weeks, 0) }),
    ],
  };
}

export default function SalaryCalculator({ period = "month" }: { period?: PayPeriod }) {
  const t = useT();
  const fields: CalcField[] = FIELDS.map((f) => (f.key === "period" && f.kind === "select" ? { ...f, default: period } : f));
  return <CalculatorTool fields={fields} compute={(v) => compute(v, t)} columns={2} />;
}
