"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money } from "@/features/tools/kit/format";
import { amortize } from "./formulas";
import { currencyField, need } from "./shared";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const fields = (t: Translate): CalcField[] => [
  currencyField,
  { key: "price", label: msg("Home price"), kind: "number", default: 400000, min: 0, step: 5000 },
  { key: "down", label: msg("Down payment"), kind: "number", default: 20, min: 0, max: 100, step: 1, suffix: "%" },
  { key: "rate", label: msg("Interest rate"), kind: "number", default: 6.5, min: 0, max: 30, step: 0.05, suffix: "% p.a." },
  { key: "years", label: msg("Loan term"), kind: "select", default: "30", options: ["10", "15", "20", "25", "30", "40"].map((y) => ({ value: y, label: t("{years} years", { years: y }) })) },
  { key: "tax", label: msg("Property tax"), kind: "number", default: 1.1, min: 0, max: 10, step: 0.05, suffix: msg("% of price / yr"), hint: msg("Optional. 0 to leave out.") },
  { key: "ins", label: msg("Home insurance"), kind: "number", default: 1500, min: 0, step: 100, suffix: "/ year", hint: msg("Optional.") },
  { key: "pmi", label: msg("PMI / mortgage insurance"), kind: "number", default: 0.5, min: 0, max: 5, step: 0.05, suffix: msg("% of loan / yr"), hint: msg("Charged only while you owe more than 80% of the price.") },
  { key: "hoa", label: msg("HOA / maintenance"), kind: "number", default: 0, min: 0, step: 10, suffix: "/ month", hint: msg("Optional.") },
];

function compute(v: CalcValues, t: Translate) {
  const cur = v.s("currency");
  const price = v.n("price");
  const downPct = v.n("down");
  const rate = v.n("rate");
  const years = Number(v.s("years"));
  const taxPct = v.n("tax") || 0;
  const ins = v.n("ins") || 0;
  const pmiPct = v.n("pmi") || 0;
  const hoa = v.n("hoa") || 0;
  need(price > 0, msg("Enter the home price."));
  need(downPct >= 0 && downPct < 100, msg("The down payment must be between 0% and 99%."));
  need(rate >= 0 && rate <= 50, msg("Enter an interest rate between 0% and 50%."));
  need(taxPct >= 0 && ins >= 0 && pmiPct >= 0 && hoa >= 0, msg("Costs can't be negative."));
  const down = (price * downPct) / 100;
  const loan = price - down;
  const a = amortize(loan, rate, years * 12);
  const tax = (price * taxPct) / 100 / 12;
  const insM = ins / 12;
  const pmiMonthly = (loan * pmiPct) / 100 / 12;
  // PMI stops once the balance reaches 80% of the original price.
  const pmiMonths = downPct >= 20 || pmiPct === 0 ? 0 : a.rows.findIndex((r) => r.balance <= price * 0.8) + 1;
  const pmiNow = pmiMonths > 0 ? pmiMonthly : 0;
  const monthly = a.payment + tax + insM + pmiNow + hoa;
  const rows: (string | number)[][] = [];
  for (let y = 0; y < years; y++) {
    const slice = a.rows.slice(y * 12, y * 12 + 12);
    if (!slice.length) break;
    rows.push([t("Year {year}", { year: y + 1 }), money(slice.reduce((s, r) => s + r.principal, 0), cur, 0), money(slice.reduce((s, r) => s + r.interest, 0), cur, 0), money(slice[slice.length - 1].balance, cur, 0)]);
  }
  const totalCost = a.totalPaid + down + (tax + insM + hoa) * years * 12 + pmiMonthly * pmiMonths;
  return {
    primary: { label: msg("Monthly payment"), value: money(monthly, cur), sub: t("Principal & interest {amount}", { amount: money(a.payment, cur) }) },
    items: [
      { label: msg("Loan amount"), value: money(loan, cur, 0), hint: t("{amount} down", { amount: money(down, cur, 0) }) },
      { label: msg("Total interest"), value: money(a.totalInterest, cur, 0) },
      { label: "PMI", value: pmiMonths > 0 ? t("{amount} / mo", { amount: money(pmiMonthly, cur) }) : t("None"), hint: pmiMonths > 0 ? t("For about {months} months, until you owe 80% of the price", { months: pmiMonths }) : downPct >= 20 ? msg("20% or more down") : undefined },
      { label: msg("Total cost over the term"), value: money(totalCost, cur, 0), hint: msg("Down payment, loan, taxes, insurance, PMI and HOA") },
    ],
    breakdown: [
      { label: msg("Principal & interest"), value: a.payment, display: money(a.payment, cur, 0), tone: "bg-violet" },
      { label: msg("Property tax"), value: tax, display: money(tax, cur, 0), tone: "bg-butter" },
      { label: msg("Insurance"), value: insM, display: money(insM, cur, 0), tone: "bg-sky" },
      { label: "PMI", value: pmiNow, display: money(pmiNow, cur, 0), tone: "bg-coral" },
      { label: "HOA", value: hoa, display: money(hoa, cur, 0), tone: "bg-mint" },
    ].filter((b) => b.value > 0),
    table: { caption: msg("Amortization (yearly)"), columns: [msg("Year"), msg("Principal"), msg("Interest"), msg("Balance")], rows, csvName: "mortgage-amortization.csv" },
  };
}

export default function MortgageCalculator() {
  const t = useT();
  return <CalculatorTool fields={fields(t)} compute={(v) => compute(v, t)} columns={2} />;
}
