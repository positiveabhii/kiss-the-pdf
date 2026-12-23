"use client";

import Link from "@/i18n/link";
import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { amortize } from "./formulas";
import { currencyField, need } from "./shared";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";
import { rich } from "@/i18n/rich";

const FIELDS: CalcField[] = [
  currencyField,
  { key: "principal", label: msg("Loan amount"), kind: "number", default: 1000000, min: 0, step: 1000 },
  { key: "rate", label: msg("Interest rate (yearly)"), kind: "number", default: 10.5, min: 0, max: 60, step: 0.05, suffix: "% p.a." },
  { key: "tenure", label: msg("Tenure"), kind: "number", default: 5, min: 1, max: 40, step: 1 },
  { key: "unit", label: msg("Tenure in"), kind: "segmented", default: "years", options: [{ value: "years", label: msg("Years") }, { value: "months", label: msg("Months") }] },
  { key: "extra", label: msg("Extra payment each month"), kind: "number", default: 0, min: 0, step: 500, hint: msg("Optional prepayment towards principal.") },
  { key: "start", label: msg("First payment"), kind: "date", default: "today" },
];

function monthLabel(start: string, offset: number, t: Translate): string {
  const d = new Date(`${start}T00:00:00`);
  if (Number.isNaN(d.getTime())) return t("Month {month}", { month: offset + 1 });
  d.setMonth(d.getMonth() + offset);
  return new Intl.DateTimeFormat(undefined, { month: "short", year: "numeric" }).format(d);
}

function compute(v: CalcValues, t: Translate) {
  const cur = v.s("currency");
  const p = v.n("principal");
  const rate = v.n("rate");
  const months = Math.round(v.s("unit") === "years" ? v.n("tenure") * 12 : v.n("tenure"));
  const extra = v.n("extra") || 0;
  need(p > 0, msg("Enter a loan amount above zero."));
  need(rate >= 0 && rate <= 100, msg("Enter an interest rate between 0% and 100%."));
  need(months >= 1 && months <= 600, msg("Tenure must be between 1 month and 50 years."));
  need(extra >= 0, msg("The extra payment can't be negative."));
  const a = amortize(p, rate, months, extra);
  const base = extra > 0 ? amortize(p, rate, months) : a;
  const start = v.s("start");
  const rows = a.rows.map((r, i) => [monthLabel(start, i, t), money(r.payment + r.extra, cur), money(r.principal + r.extra, cur), money(r.interest, cur), money(r.balance, cur)]);
  const saved = base.totalInterest - a.totalInterest;
  return {
    primary: { label: msg("Monthly payment"), value: money(a.payment + extra, cur), sub: extra ? t("{scheduled} scheduled + {extra} extra", { scheduled: money(a.payment, cur), extra: money(extra, cur) }) : t("{count} payments", { count: months }) },
    items: [
      { label: msg("Total interest"), value: money(a.totalInterest, cur) },
      { label: msg("Total repaid"), value: money(a.totalPaid, cur) },
      { label: msg("Paid off in"), value: t("{months} months", { months: a.rows.length }), hint: t("Last payment {month}", { month: monthLabel(start, a.rows.length - 1, t) }) },
      extra ? { label: msg("Interest saved by prepaying"), value: money(saved, cur), hint: t("{months} months sooner", { months: months - a.rows.length }) } : { label: msg("Interest share"), value: `${num((a.totalInterest / a.totalPaid) * 100, 1)}%` },
    ],
    breakdown: [
      { label: msg("Principal"), value: p, tone: "bg-violet" },
      { label: msg("Interest"), value: a.totalInterest, tone: "bg-butter" },
    ],
    table: { caption: msg("Amortization schedule (monthly)"), columns: [msg("Month"), msg("Payment"), msg("Principal"), msg("Interest"), msg("Balance")], rows, csvName: "loan-amortization.csv" },
  };
}

export default function LoanCalculator() {
  const t = useT();
  return (
    <CalculatorTool
      fields={FIELDS}
      compute={(v) => compute(v, t)}
      columns={2}
      footer={
        <p className="text-xs text-ink-muted">
          {rich(t("Only need the instalment and a yearly summary? Try the <a>EMI calculator</a>."), {
            a: (c) => (
              <Link href="/emi-calculator" className="font-bold text-ink underline">
                {c}
              </Link>
            ),
          })}
        </p>
      }
    />
  );
}
