"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { creditCardPayoff } from "./extra-formulas";
import { currencyField, need } from "./shared";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const FIELDS: CalcField[] = [
  currencyField,
  { key: "balance", label: msg("Current card balance"), kind: "number", default: 5000, min: 1, step: 100 },
  { key: "apr", label: msg("Interest rate (APR)"), kind: "number", default: 21.5, min: 0, max: 60, step: 0.25, suffix: "% p.a." },
  {
    key: "strategy",
    label: msg("Payment strategy"),
    kind: "segmented",
    default: "fixed",
    options: [
      { value: "fixed", label: msg("Fixed monthly payment") },
      { value: "minimum", label: msg("Minimum payment only") },
    ],
  },
  { key: "monthly", label: msg("Fixed monthly payment"), kind: "number", default: 200, min: 1, step: 25, hint: msg("Used when Fixed monthly payment is selected.") },
  { key: "minPct", label: msg("Minimum % of balance"), kind: "number", default: 2.5, min: 1, max: 20, step: 0.5, suffix: "%", hint: msg("Used for Minimum payment mode.") },
  { key: "minFloor", label: msg("Minimum floor amount"), kind: "number", default: 25, min: 1, step: 5 },
];

function compute(v: CalcValues, t: Translate) {
  const cur = v.s("currency");
  const balance = v.n("balance");
  const apr = v.n("apr");
  const useMin = v.s("strategy") === "minimum";
  const monthly = v.n("monthly");
  const minPct = v.n("minPct");
  const minFloor = v.n("minFloor");
  need(balance > 0, msg("Enter a card balance above 0."));
  need(apr >= 0 && apr <= 60, msg("Enter an APR between 0% and 60%."));
  need(useMin ? minPct > 0 && minFloor > 0 : monthly > 0, msg("Monthly payment must be positive."));

  const res = creditCardPayoff(balance, apr, monthly, {
    useMinimum: useMin,
    minPct,
    minDollar: minFloor,
  });

  if (res.neverPaysOff) {
    const monthlyInterest = (balance * apr) / 1200;
    return {
      error: t("Payment does not cover first month's interest ({amount}). Increase your monthly payment above {amount}.", { amount: money(monthlyInterest, cur) }),
    };
  }

  return {
    primary: {
      label: msg("Payoff time"),
      value: t("{months} months ({years} years)", { months: res.months, years: num(res.months / 12, 1) }),
      sub: t("Total paid: {paid} · Total interest: {interest}", { paid: money(res.totalPaid, cur), interest: money(res.totalInterest, cur) }),
    },
    items: [
      { label: msg("Starting balance"), value: money(balance, cur) },
      { label: msg("Total interest paid"), value: money(res.totalInterest, cur) },
      { label: msg("Total amount paid"), value: money(res.totalPaid, cur) },
      { label: msg("First month interest"), value: money(res.rows[0]?.interest ?? 0, cur) },
    ],
    breakdown: [
      { label: msg("Principal"), value: balance, tone: "bg-violet" },
      { label: msg("Interest"), value: res.totalInterest, tone: "bg-coral" },
    ],
    table: {
      caption: msg("Month-by-month payoff schedule"),
      columns: [msg("Month"), msg("Payment"), msg("Principal"), msg("Interest"), msg("Remaining")],
      rows: res.rows.map((r) => [r.month, money(r.payment, cur), money(r.principal, cur), money(r.interest, cur), money(r.balance, cur)]),
      csvName: "credit-card-payoff.csv",
    },
  };
}

export default function CreditCardPayoffCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} columns={2} />;
}
