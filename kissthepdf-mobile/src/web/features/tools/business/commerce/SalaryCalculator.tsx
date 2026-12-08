// Copied from kissthepdf-web/src/features/tools/business/commerce/SalaryCalculator.tsx by scripts/sync-from-web.mjs (source sha256 78b2e83ad5b1).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/kit/CalculatorTool";
import { money, num } from "@/kit/format";
import { byCurrency } from "./defaults";
import { convertPay, type PayPeriod } from "./formulas";

const PERIODS: { value: PayPeriod; label: string; name: string }[] = [
  { value: "hour", label: "Per hour", name: "Hourly" },
  { value: "day", label: "Per day", name: "Daily" },
  { value: "week", label: "Per week", name: "Weekly" },
  { value: "month", label: "Per month", name: "Monthly" },
  { value: "year", label: "Per year", name: "Yearly" },
];

const FIELDS: CalcField[] = [
  { key: "currency", label: "Currency", kind: "currency" },
  { key: "amount", label: "Pay", kind: "number", default: byCurrency(50000, 4500), min: 0, step: 100 },
  { key: "period", label: "Pay is", kind: "select", default: "month", options: PERIODS.map((p) => ({ value: p.value, label: p.label })) },
  { key: "hours", label: "Hours per day", kind: "number", default: 8, min: 0.5, max: 24, step: 0.5 },
  { key: "days", label: "Days per week", kind: "number", default: 5, min: 0.5, max: 7, step: 0.5 },
  { key: "weeks", label: "Paid weeks per year", kind: "number", default: 52, min: 1, max: 52, step: 1, hint: "52 if holidays are paid. Lower it for unpaid time off." },
];

function compute(v: CalcValues) {
  const cur = v.s("currency");
  const amount = v.n("amount");
  const period = (PERIODS.some((p) => p.value === v.s("period")) ? v.s("period") : "month") as PayPeriod;
  const hours = v.n("hours");
  const days = v.n("days");
  const weeks = v.n("weeks");
  if (!(amount >= 0)) return { error: "Enter your pay (0 or more)." };
  if (!(hours > 0 && hours <= 24)) return { error: "Hours per day must be between 0.5 and 24." };
  if (!(days > 0 && days <= 7)) return { error: "Days per week must be between 0.5 and 7." };
  if (!(weeks >= 1 && weeks <= 52)) return { error: "Paid weeks per year must be between 1 and 52." };

  const r = convertPay(amount, period, hours, days, weeks);
  const show: PayPeriod = period === "year" ? "month" : "year";
  const name = PERIODS.find((p) => p.value === show)!.name;
  return {
    primary: { label: `${name} pay`, value: money(r[show], cur), sub: `From ${money(amount, cur)} ${PERIODS.find((p) => p.value === period)!.label.toLowerCase()}` },
    items: PERIODS.map((p) => ({ label: p.name, value: money(r[p.value], cur) })).concat([{ label: "Working hours per year", value: num(r.hoursPerYear, 1) }]),
    notes: [
      `Based on ${num(hours, 2)} hours a day, ${num(days, 2)} days a week and ${num(weeks, 0)} paid weeks a year. Figures are before tax and deductions; a month is a year divided by 12, not 4 weeks.`,
    ],
  };
}

export default function SalaryCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} columns={2} />;
}
