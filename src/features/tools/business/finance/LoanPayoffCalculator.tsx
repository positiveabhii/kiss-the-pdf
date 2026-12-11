"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { loanPayoffComparison } from "./extra-formulas";
import { currencyField, need } from "./shared";

const FIELDS: CalcField[] = [
  currencyField,
  { key: "principal", label: "Remaining loan balance", kind: "number", default: 250000, min: 1, step: 1000 },
  { key: "rate", label: "Interest rate (APR)", kind: "number", default: 7.5, min: 0, max: 60, step: 0.1, suffix: "% p.a." },
  { key: "months", label: "Remaining term (months)", kind: "number", default: 240, min: 1, max: 600, step: 1 },
  { key: "extra", label: "Extra monthly payment", kind: "number", default: 300, min: 0, step: 50 },
  { key: "lump", label: "One-time lump sum now", kind: "number", default: 0, min: 0, step: 500 },
];

function compute(v: CalcValues) {
  const cur = v.s("currency");
  const p = v.n("principal");
  const rate = v.n("rate");
  const months = Math.round(v.n("months"));
  const extra = v.n("extra") || 0;
  const lump = v.n("lump") || 0;
  need(p > 0, "Loan balance must be above 0.");
  need(rate >= 0 && rate <= 60, "Interest rate must be between 0% and 60%.");
  need(months >= 1 && months <= 600, "Remaining term must be between 1 and 600 months.");
  need(extra >= 0 && lump >= 0, "Extra payments cannot be negative.");

  const res = loanPayoffComparison(p, rate, months, extra, lump);
  return {
    primary: {
      label: "Interest saved",
      value: money(res.interestSaved, cur),
      sub: `${res.monthsSaved} months sooner · Payoff in ${res.newMonths} months (${num(res.newMonths / 12, 1)} years)`,
    },
    items: [
      { label: "Scheduled monthly payment", value: money(res.basePayment, cur) },
      { label: "New monthly outlay", value: money(res.basePayment + extra, cur) },
      { label: "Original total interest", value: money(res.baseTotalInterest, cur) },
      { label: "New total interest", value: money(res.newTotalInterest, cur) },
      { label: "Original payoff", value: `${months} months` },
      { label: "Accelerated payoff", value: `${res.newMonths} months` },
    ],
    breakdown: [
      { label: "Principal", value: p, tone: "bg-violet" },
      { label: "Interest paid", value: res.newTotalInterest, tone: "bg-butter" },
      { label: "Interest saved", value: res.interestSaved, tone: "bg-mint" },
    ],
    table: {
      caption: "Accelerated payoff schedule",
      columns: ["Month", "Payment", "Principal", "Interest", "Balance"],
      rows: res.rows.map((r) => [r.month, money(r.payment, cur), money(r.principal, cur), money(r.interest, cur), money(r.balance, cur)]),
      csvName: "loan-payoff-schedule.csv",
    },
  };
}

export default function LoanPayoffCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} columns={2} />;
}
