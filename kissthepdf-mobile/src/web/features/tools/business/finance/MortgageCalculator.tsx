// Copied from kissthepdf-web/src/features/tools/business/finance/MortgageCalculator.tsx by scripts/sync-from-web.mjs (source sha256 1be9f8c8a421).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/kit/CalculatorTool";
import { money } from "@/kit/format";
import { amortize } from "./formulas";
import { currencyField, need } from "./shared";

const FIELDS: CalcField[] = [
  currencyField,
  { key: "price", label: "Home price", kind: "number", default: 400000, min: 0, step: 5000 },
  { key: "down", label: "Down payment", kind: "number", default: 20, min: 0, max: 100, step: 1, suffix: "%" },
  { key: "rate", label: "Interest rate", kind: "number", default: 6.5, min: 0, max: 30, step: 0.05, suffix: "% p.a." },
  { key: "years", label: "Loan term", kind: "select", default: "30", options: ["10", "15", "20", "25", "30", "40"].map((y) => ({ value: y, label: `${y} years` })) },
  { key: "tax", label: "Property tax", kind: "number", default: 1.1, min: 0, max: 10, step: 0.05, suffix: "% of price / yr", hint: "Optional. 0 to leave out." },
  { key: "ins", label: "Home insurance", kind: "number", default: 1500, min: 0, step: 100, suffix: "/ year", hint: "Optional." },
  { key: "pmi", label: "PMI / mortgage insurance", kind: "number", default: 0.5, min: 0, max: 5, step: 0.05, suffix: "% of loan / yr", hint: "Charged only while you owe more than 80% of the price." },
  { key: "hoa", label: "HOA / maintenance", kind: "number", default: 0, min: 0, step: 10, suffix: "/ month", hint: "Optional." },
];

function compute(v: CalcValues) {
  const cur = v.s("currency");
  const price = v.n("price");
  const downPct = v.n("down");
  const rate = v.n("rate");
  const years = Number(v.s("years"));
  const taxPct = v.n("tax") || 0;
  const ins = v.n("ins") || 0;
  const pmiPct = v.n("pmi") || 0;
  const hoa = v.n("hoa") || 0;
  need(price > 0, "Enter the home price.");
  need(downPct >= 0 && downPct < 100, "The down payment must be between 0% and 99%.");
  need(rate >= 0 && rate <= 50, "Enter an interest rate between 0% and 50%.");
  need(taxPct >= 0 && ins >= 0 && pmiPct >= 0 && hoa >= 0, "Costs can't be negative.");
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
    rows.push([`Year ${y + 1}`, money(slice.reduce((s, r) => s + r.principal, 0), cur, 0), money(slice.reduce((s, r) => s + r.interest, 0), cur, 0), money(slice[slice.length - 1].balance, cur, 0)]);
  }
  const totalCost = a.totalPaid + down + (tax + insM + hoa) * years * 12 + pmiMonthly * pmiMonths;
  return {
    primary: { label: "Monthly payment", value: money(monthly, cur), sub: `Principal & interest ${money(a.payment, cur)}` },
    items: [
      { label: "Loan amount", value: money(loan, cur, 0), hint: `${money(down, cur, 0)} down` },
      { label: "Total interest", value: money(a.totalInterest, cur, 0) },
      { label: "PMI", value: pmiMonths > 0 ? `${money(pmiMonthly, cur)} / mo` : "None", hint: pmiMonths > 0 ? `For about ${pmiMonths} months, until you owe 80% of the price` : downPct >= 20 ? "20% or more down" : undefined },
      { label: "Total cost over the term", value: money(totalCost, cur, 0), hint: "Down payment, loan, taxes, insurance, PMI and HOA" },
    ],
    breakdown: [
      { label: "Principal & interest", value: a.payment, display: money(a.payment, cur, 0), tone: "bg-violet" },
      { label: "Property tax", value: tax, display: money(tax, cur, 0), tone: "bg-butter" },
      { label: "Insurance", value: insM, display: money(insM, cur, 0), tone: "bg-sky" },
      { label: "PMI", value: pmiNow, display: money(pmiNow, cur, 0), tone: "bg-coral" },
      { label: "HOA", value: hoa, display: money(hoa, cur, 0), tone: "bg-mint" },
    ].filter((b) => b.value > 0),
    table: { caption: "Amortization (yearly)", columns: ["Year", "Principal", "Interest", "Balance"], rows, csvName: "mortgage-amortization.csv" },
  };
}

export default function MortgageCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} columns={2} />;
}
