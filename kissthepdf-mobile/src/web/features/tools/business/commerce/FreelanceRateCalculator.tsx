// Copied from kissthepdf-web/src/features/tools/business/commerce/FreelanceRateCalculator.tsx by scripts/sync-from-web.mjs (source sha256 53aaa3144de7).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/kit/CalculatorTool";
import { money, num } from "@/kit/format";
import { byCurrency } from "./defaults";
import { freelanceRate } from "./formulas";

const FIELDS: CalcField[] = [
  { key: "currency", label: "Currency", kind: "currency" },
  { key: "takeHome", label: "Take-home income you want (per year)", kind: "number", default: byCurrency(1200000, 60000), min: 0, step: 10000, hint: "What you want left after tax and business costs." },
  { key: "expenses", label: "Business expenses (per year)", kind: "number", default: byCurrency(150000, 8000), min: 0, step: 1000, hint: "Laptop, software, internet, co-working, insurance, accountant." },
  { key: "tax", label: "Income tax rate (effective)", kind: "number", default: 20, min: 0, max: 90, step: 0.5, suffix: "%" },
  { key: "hours", label: "Billable hours per week", kind: "number", default: 25, min: 1, max: 80, step: 1, hint: "Hours you can actually invoice, not hours worked. 20–30 is typical." },
  { key: "weeksOff", label: "Weeks off per year", kind: "number", default: 6, min: 0, max: 51, step: 1, hint: "Holidays, public holidays, sick days, quiet periods." },
  { key: "buffer", label: "Profit / savings buffer", kind: "number", default: 10, min: 0, max: 100, step: 1, suffix: "%", hint: "Extra on top for lean months and growth." },
  { key: "day", label: "Hours in a working day", kind: "number", default: 8, min: 1, max: 24, step: 0.5 },
];

function compute(v: CalcValues) {
  const cur = v.s("currency");
  const takeHome = v.n("takeHome");
  const expenses = Number.isFinite(v.n("expenses")) ? v.n("expenses") : 0;
  const tax = Number.isFinite(v.n("tax")) ? v.n("tax") : 0;
  const hours = v.n("hours");
  const weeksOff = Number.isFinite(v.n("weeksOff")) ? v.n("weeksOff") : 0;
  const buffer = Number.isFinite(v.n("buffer")) ? v.n("buffer") : 0;
  const day = v.n("day");
  if (!(takeHome >= 0)) return { error: "Enter the yearly take-home income you want." };
  if (!(expenses >= 0) || !(buffer >= 0)) return { error: "Expenses and buffer can't be negative." };
  if (!(tax >= 0 && tax < 100)) return { error: "Enter a tax rate from 0% to below 100%." };
  if (!(hours > 0 && hours <= 80)) return { error: "Billable hours per week must be between 1 and 80." };
  if (!(weeksOff >= 0 && weeksOff < 52)) return { error: "Weeks off must be between 0 and 51." };
  if (!(day > 0 && day <= 24)) return { error: "Hours in a working day must be between 1 and 24." };

  const r = freelanceRate({ takeHome, expenses, taxPct: tax, billableHoursPerWeek: hours, weeksOff, bufferPct: buffer });
  if (!r) return { error: "Check the hours and weeks: there are no billable hours left." };
  const bufferAmt = r.revenue - (expenses + r.preTax);
  return {
    primary: { label: "Minimum hourly rate", value: money(r.hourly, cur), sub: `${num(r.hours, 0)} billable hours a year over ${num(r.weeks, 0)} working weeks` },
    items: [
      { label: `Day rate (${num(day, 1)} h)`, value: money(r.hourly * day, cur) },
      { label: "Weekly billing", value: money(r.hourly * hours, cur) },
      { label: "Revenue needed per year", value: money(r.revenue, cur, 0) },
      { label: "Revenue needed per month", value: money(r.revenue / 12, cur, 0) },
      { label: "Income tax", value: money(r.tax, cur, 0) },
      { label: "Rounded-up rate to quote", value: money(Math.ceil(r.hourly / 5) * 5, cur, 0) },
    ],
    breakdown: [
      { label: "Take-home", value: takeHome, tone: "bg-mint" },
      { label: "Tax", value: r.tax, tone: "bg-coral" },
      { label: "Expenses", value: expenses, tone: "bg-butter" },
      { label: "Buffer", value: bufferAmt, tone: "bg-sky" },
    ],
    notes: ["This is a floor, not a market rate: charge more if clients value your speciality, and check what similar freelancers in your field ask."],
  };
}

export default function FreelanceRateCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
