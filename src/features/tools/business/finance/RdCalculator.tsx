"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { rdMaturity } from "./formulas";
import { currencyField, need } from "./shared";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const FIELDS: CalcField[] = [
  currencyField,
  { key: "monthly", label: msg("Monthly deposit"), kind: "number", default: 5000, min: 0, step: 500 },
  { key: "rate", label: msg("Interest rate (yearly)"), kind: "number", default: 7, min: 0, max: 20, step: 0.05, suffix: "% p.a." },
  { key: "months", label: msg("Tenure"), kind: "number", default: 60, min: 3, max: 120, step: 3, suffix: msg("months"), hint: msg("Most banks offer 6 to 120 months, in multiples of 3.") },
];

function compute(v: CalcValues, t: Translate) {
  const cur = v.s("currency");
  const r = v.n("monthly");
  const rate = v.n("rate");
  const months = Math.round(v.n("months"));
  need(r > 0, msg("Enter a monthly deposit above zero."));
  need(rate >= 0 && rate <= 50, msg("Enter an interest rate between 0% and 50%."));
  need(months >= 1 && months <= 600, msg("Enter a tenure between 1 and 600 months."));
  const maturity = rdMaturity(r, rate, months);
  const deposited = r * months;
  const rows: (string | number)[][] = [];
  for (let m = 12; m < months + 12; m += 12) {
    const k = Math.min(m, months);
    const val = rdMaturity(r, rate, k);
    rows.push([t("Month {month}", { month: k }), money(r * k, cur, 0), money(val - r * k, cur, 0), money(val, cur, 0)]);
  }
  return {
    primary: { label: msg("Maturity amount"), value: money(maturity, cur), sub: t("{count} deposits of {amount}", { count: months, amount: money(r, cur) }) },
    items: [
      { label: msg("Total deposited"), value: money(deposited, cur) },
      { label: msg("Interest earned"), value: money(maturity - deposited, cur) },
      { label: msg("Tenure"), value: t("{years} years", { years: num(months / 12, 2) }) },
      { label: msg("Interest share"), value: `${num(((maturity - deposited) / maturity) * 100, 1)}%` },
    ],
    breakdown: [
      { label: msg("Deposits"), value: deposited, tone: "bg-violet" },
      { label: msg("Interest"), value: maturity - deposited, tone: "bg-mint" },
    ],
    table: { caption: msg("If you closed it after…"), columns: [msg("After"), msg("Deposited"), msg("Interest"), msg("Value")], rows, csvName: "rd-growth.csv" },
    notes: [msg("Uses the Indian bank method: each monthly instalment earns interest compounded quarterly for as long as it stays deposited. RD interest is taxable.")],
  };
}

export default function RdCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} />;
}
