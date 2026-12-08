// @mobile-adapted copy of kissthepdf-web/src/features/tools/business/finance/LoanCalculator.tsx:
// import paths point at the mobile kit; the website link to the EMI calculator became plain text. Logic unchanged.

import { T } from "@/ui/primitives";
import { CalculatorTool, type CalcField, type CalcValues } from "@/kit/CalculatorTool";
import { money, num } from "@/kit/format";
import { amortize } from "@web/features/tools/business/finance/formulas";
import { currencyField, need } from "@web/features/tools/business/finance/shared";

const FIELDS: CalcField[] = [
  currencyField,
  { key: "principal", label: "Loan amount", kind: "number", default: 1000000, min: 0, step: 1000 },
  { key: "rate", label: "Interest rate (yearly)", kind: "number", default: 10.5, min: 0, max: 60, step: 0.05, suffix: "% p.a." },
  { key: "tenure", label: "Tenure", kind: "number", default: 5, min: 1, max: 40, step: 1 },
  { key: "unit", label: "Tenure in", kind: "segmented", default: "years", options: [{ value: "years", label: "Years" }, { value: "months", label: "Months" }] },
  { key: "extra", label: "Extra payment each month", kind: "number", default: 0, min: 0, step: 500, hint: "Optional prepayment towards principal." },
  { key: "start", label: "First payment", kind: "date", default: "today" },
];

function monthLabel(start: string, offset: number): string {
  const d = new Date(`${start}T00:00:00`);
  if (Number.isNaN(d.getTime())) return `Month ${offset + 1}`;
  d.setMonth(d.getMonth() + offset);
  return new Intl.DateTimeFormat(undefined, { month: "short", year: "numeric" }).format(d);
}

function compute(v: CalcValues) {
  const cur = v.s("currency");
  const p = v.n("principal");
  const rate = v.n("rate");
  const months = Math.round(v.s("unit") === "years" ? v.n("tenure") * 12 : v.n("tenure"));
  const extra = v.n("extra") || 0;
  need(p > 0, "Enter a loan amount above zero.");
  need(rate >= 0 && rate <= 100, "Enter an interest rate between 0% and 100%.");
  need(months >= 1 && months <= 600, "Tenure must be between 1 month and 50 years.");
  need(extra >= 0, "The extra payment can't be negative.");
  const a = amortize(p, rate, months, extra);
  const base = extra > 0 ? amortize(p, rate, months) : a;
  const start = v.s("start");
  const rows = a.rows.map((r, i) => [monthLabel(start, i), money(r.payment + r.extra, cur), money(r.principal + r.extra, cur), money(r.interest, cur), money(r.balance, cur)]);
  const saved = base.totalInterest - a.totalInterest;
  return {
    primary: { label: "Monthly payment", value: money(a.payment + extra, cur), sub: extra ? `${money(a.payment, cur)} scheduled + ${money(extra, cur)} extra` : `${months} payments` },
    items: [
      { label: "Total interest", value: money(a.totalInterest, cur) },
      { label: "Total repaid", value: money(a.totalPaid, cur) },
      { label: "Paid off in", value: `${a.rows.length} months`, hint: `Last payment ${monthLabel(start, a.rows.length - 1)}` },
      extra ? { label: "Interest saved by prepaying", value: money(saved, cur), hint: `${months - a.rows.length} months sooner` } : { label: "Interest share", value: `${num((a.totalInterest / a.totalPaid) * 100, 1)}%` },
    ],
    breakdown: [
      { label: "Principal", value: p, tone: "bg-violet" },
      { label: "Interest", value: a.totalInterest, tone: "bg-butter" },
    ],
    table: { caption: "Amortization schedule (monthly)", columns: ["Month", "Payment", "Principal", "Interest", "Balance"], rows, csvName: "loan-amortization.csv" },
  };
}

export function LoanCalculator() {
  return (
    <CalculatorTool
      fields={FIELDS}
      compute={compute}
      columns={2}
      footer={<T variant="small">Only need the instalment and a yearly summary? Try the EMI calculator.</T>}
    />
  );
}
