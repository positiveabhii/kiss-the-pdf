"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { creditCardPayoff } from "./extra-formulas";
import { currencyField, need } from "./shared";

const FIELDS: CalcField[] = [
  currencyField,
  { key: "balance", label: "Current card balance", kind: "number", default: 5000, min: 1, step: 100 },
  { key: "apr", label: "Interest rate (APR)", kind: "number", default: 21.5, min: 0, max: 60, step: 0.25, suffix: "% p.a." },
  {
    key: "strategy",
    label: "Payment strategy",
    kind: "segmented",
    default: "fixed",
    options: [
      { value: "fixed", label: "Fixed monthly payment" },
      { value: "minimum", label: "Minimum payment only" },
    ],
  },
  { key: "monthly", label: "Fixed monthly payment", kind: "number", default: 200, min: 1, step: 25, hint: "Used when Fixed monthly payment is selected." },
  { key: "minPct", label: "Minimum % of balance", kind: "number", default: 2.5, min: 1, max: 20, step: 0.5, suffix: "%", hint: "Used for Minimum payment mode." },
  { key: "minFloor", label: "Minimum floor amount", kind: "number", default: 25, min: 1, step: 5 },
];

function compute(v: CalcValues) {
  const cur = v.s("currency");
  const balance = v.n("balance");
  const apr = v.n("apr");
  const useMin = v.s("strategy") === "minimum";
  const monthly = v.n("monthly");
  const minPct = v.n("minPct");
  const minFloor = v.n("minFloor");
  need(balance > 0, "Enter a card balance above 0.");
  need(apr >= 0 && apr <= 60, "Enter an APR between 0% and 60%.");
  need(useMin ? minPct > 0 && minFloor > 0 : monthly > 0, "Monthly payment must be positive.");

  const res = creditCardPayoff(balance, apr, monthly, {
    useMinimum: useMin,
    minPct,
    minDollar: minFloor,
  });

  if (res.neverPaysOff) {
    const monthlyInterest = (balance * apr) / 1200;
    return {
      error: `Payment does not cover first month's interest (${money(monthlyInterest, cur)}). Increase your monthly payment above ${money(monthlyInterest, cur)}.`,
    };
  }

  return {
    primary: {
      label: "Payoff time",
      value: `${res.months} months (${num(res.months / 12, 1)} years)`,
      sub: `Total paid: ${money(res.totalPaid, cur)} · Total interest: ${money(res.totalInterest, cur)}`,
    },
    items: [
      { label: "Starting balance", value: money(balance, cur) },
      { label: "Total interest paid", value: money(res.totalInterest, cur) },
      { label: "Total amount paid", value: money(res.totalPaid, cur) },
      { label: "First month interest", value: money(res.rows[0]?.interest ?? 0, cur) },
    ],
    breakdown: [
      { label: "Principal", value: balance, tone: "bg-violet" },
      { label: "Interest", value: res.totalInterest, tone: "bg-coral" },
    ],
    table: {
      caption: "Month-by-month payoff schedule",
      columns: ["Month", "Payment", "Principal", "Interest", "Remaining"],
      rows: res.rows.map((r) => [r.month, money(r.payment, cur), money(r.principal, cur), money(r.interest, cur), money(r.balance, cur)]),
      csvName: "credit-card-payoff.csv",
    },
  };
}

export default function CreditCardPayoffCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} columns={2} />;
}
