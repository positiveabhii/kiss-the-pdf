"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { ppfSchedule } from "./formulas";
import { need } from "./shared";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const FIELDS: CalcField[] = [
  { key: "yearly", label: msg("Yearly deposit"), kind: "number", default: 150000, min: 500, max: 150000, step: 500, prefix: "₹", hint: msg("₹500 to ₹1,50,000 a financial year.") },
  { key: "rate", label: msg("Interest rate"), kind: "number", default: 7.1, min: 0, max: 15, step: 0.1, suffix: "% p.a.", hint: msg("Set by the government every quarter. Check the current rate before you rely on the result.") },
  {
    key: "years",
    label: msg("Term"),
    kind: "select",
    default: "15",
    options: [
      { value: "15", label: msg("15 years (maturity)") },
      { value: "20", label: msg("20 years (one 5-year extension)") },
      { value: "25", label: msg("25 years (two extensions)") },
      { value: "30", label: msg("30 years (three extensions)") },
    ],
  },
];

function compute(v: CalcValues, t: Translate) {
  const yearly = v.n("yearly");
  const rate = v.n("rate");
  const years = Number(v.s("years"));
  need(yearly >= 500, msg("The minimum PPF deposit is ₹500 a year."));
  need(yearly <= 150000, msg("The maximum PPF deposit is ₹1,50,000 a year (excess earns no interest)."));
  need(rate >= 0 && rate <= 20, msg("Enter an interest rate between 0% and 20%."));
  const r = ppfSchedule(yearly, rate, years);
  const interest = r.final - r.invested;
  return {
    primary: { label: msg("Maturity value"), value: money(r.final, "INR", 0), sub: t("After {years} years at {rate}%", { years, rate: num(rate, 2) }) },
    items: [
      { label: msg("Total invested"), value: money(r.invested, "INR", 0) },
      { label: msg("Total interest (tax-free)"), value: money(interest, "INR", 0) },
      { label: msg("Growth"), value: `${num(r.final / r.invested, 2)}×` },
      { label: msg("Interest share"), value: `${num((interest / r.final) * 100, 1)}%` },
    ],
    breakdown: [
      { label: msg("Invested"), value: r.invested, tone: "bg-violet" },
      { label: msg("Interest"), value: interest, tone: "bg-mint" },
    ],
    table: { caption: msg("Year-by-year balance"), columns: [msg("Year"), msg("Deposit"), msg("Interest"), msg("Balance")], rows: r.rows.map((x) => [t("Year {year}", { year: x.year }), money(x.deposit, "INR", 0), money(x.interest, "INR", 0), money(x.balance, "INR", 0)]), csvName: "ppf-schedule.csv" },
    notes: [msg("Assumes you deposit before 5 April each year so the whole amount earns interest for the year, and that the rate stays the same. Deposits qualify for Section 80C under the old tax regime; interest and maturity are tax-free.")],
  };
}

export default function PpfCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} />;
}
