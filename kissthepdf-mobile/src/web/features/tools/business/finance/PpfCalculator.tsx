// Copied from kissthepdf-web/src/features/tools/business/finance/PpfCalculator.tsx by scripts/sync-from-web.mjs (source sha256 18d0a247f5e1).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/kit/CalculatorTool";
import { money, num } from "@/kit/format";
import { ppfSchedule } from "./formulas";
import { need } from "./shared";

const FIELDS: CalcField[] = [
  { key: "yearly", label: "Yearly deposit", kind: "number", default: 150000, min: 500, max: 150000, step: 500, prefix: "₹", hint: "₹500 to ₹1,50,000 a financial year." },
  { key: "rate", label: "Interest rate", kind: "number", default: 7.1, min: 0, max: 15, step: 0.1, suffix: "% p.a.", hint: "Set by the government every quarter. Check the current rate before you rely on the result." },
  {
    key: "years",
    label: "Term",
    kind: "select",
    default: "15",
    options: [
      { value: "15", label: "15 years (maturity)" },
      { value: "20", label: "20 years (one 5-year extension)" },
      { value: "25", label: "25 years (two extensions)" },
      { value: "30", label: "30 years (three extensions)" },
    ],
  },
];

function compute(v: CalcValues) {
  const yearly = v.n("yearly");
  const rate = v.n("rate");
  const years = Number(v.s("years"));
  need(yearly >= 500, "The minimum PPF deposit is ₹500 a year.");
  need(yearly <= 150000, "The maximum PPF deposit is ₹1,50,000 a year (excess earns no interest).");
  need(rate >= 0 && rate <= 20, "Enter an interest rate between 0% and 20%.");
  const r = ppfSchedule(yearly, rate, years);
  const interest = r.final - r.invested;
  return {
    primary: { label: "Maturity value", value: money(r.final, "INR", 0), sub: `After ${years} years at ${num(rate, 2)}%` },
    items: [
      { label: "Total invested", value: money(r.invested, "INR", 0) },
      { label: "Total interest (tax-free)", value: money(interest, "INR", 0) },
      { label: "Growth", value: `${num(r.final / r.invested, 2)}×` },
      { label: "Interest share", value: `${num((interest / r.final) * 100, 1)}%` },
    ],
    breakdown: [
      { label: "Invested", value: r.invested, tone: "bg-violet" },
      { label: "Interest", value: interest, tone: "bg-mint" },
    ],
    table: { caption: "Year-by-year balance", columns: ["Year", "Deposit", "Interest", "Balance"], rows: r.rows.map((x) => [`Year ${x.year}`, money(x.deposit, "INR", 0), money(x.interest, "INR", 0), money(x.balance, "INR", 0)]), csvName: "ppf-schedule.csv" },
    notes: ["Assumes you deposit before 5 April each year so the whole amount earns interest for the year, and that the rate stays the same. Deposits qualify for Section 80C under the old tax regime; interest and maturity are tax-free."],
  };
}

export default function PpfCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
