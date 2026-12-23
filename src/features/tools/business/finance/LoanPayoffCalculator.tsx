"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { loanPayoffComparison } from "./extra-formulas";
import { currencyField, need } from "./shared";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const FIELDS: CalcField[] = [
  currencyField,
  { key: "principal", label: msg("Remaining loan balance"), kind: "number", default: 250000, min: 1, step: 1000 },
  { key: "rate", label: msg("Interest rate (APR)"), kind: "number", default: 7.5, min: 0, max: 60, step: 0.1, suffix: "% p.a." },
  { key: "months", label: msg("Remaining term (months)"), kind: "number", default: 240, min: 1, max: 600, step: 1 },
  { key: "extra", label: msg("Extra monthly payment"), kind: "number", default: 300, min: 0, step: 50 },
  { key: "lump", label: msg("One-time lump sum now"), kind: "number", default: 0, min: 0, step: 500 },
];

function compute(v: CalcValues, t: Translate) {
  const cur = v.s("currency");
  const p = v.n("principal");
  const rate = v.n("rate");
  const months = Math.round(v.n("months"));
  const extra = v.n("extra") || 0;
  const lump = v.n("lump") || 0;
  need(p > 0, msg("Loan balance must be above 0."));
  need(rate >= 0 && rate <= 60, msg("Interest rate must be between 0% and 60%."));
  need(months >= 1 && months <= 600, msg("Remaining term must be between 1 and 600 months."));
  need(extra >= 0 && lump >= 0, msg("Extra payments cannot be negative."));

  const res = loanPayoffComparison(p, rate, months, extra, lump);
  return {
    primary: {
      label: msg("Interest saved"),
      value: money(res.interestSaved, cur),
      sub: t("{saved} months sooner · Payoff in {months} months ({years} years)", { saved: res.monthsSaved, months: res.newMonths, years: num(res.newMonths / 12, 1) }),
    },
    items: [
      { label: msg("Scheduled monthly payment"), value: money(res.basePayment, cur) },
      { label: msg("New monthly outlay"), value: money(res.basePayment + extra, cur) },
      { label: msg("Original total interest"), value: money(res.baseTotalInterest, cur) },
      { label: msg("New total interest"), value: money(res.newTotalInterest, cur) },
      { label: msg("Original payoff"), value: t("{months} months", { months }) },
      { label: msg("Accelerated payoff"), value: t("{months} months", { months: res.newMonths }) },
    ],
    breakdown: [
      { label: msg("Principal"), value: p, tone: "bg-violet" },
      { label: msg("Interest paid"), value: res.newTotalInterest, tone: "bg-butter" },
      { label: msg("Interest saved"), value: res.interestSaved, tone: "bg-mint" },
    ],
    table: {
      caption: msg("Accelerated payoff schedule"),
      columns: [msg("Month"), msg("Payment"), msg("Principal"), msg("Interest"), msg("Balance")],
      rows: res.rows.map((r) => [r.month, money(r.payment, cur), money(r.principal, cur), money(r.interest, cur), money(r.balance, cur)]),
      csvName: "loan-payoff-schedule.csv",
    },
  };
}

export default function LoanPayoffCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} columns={2} />;
}
