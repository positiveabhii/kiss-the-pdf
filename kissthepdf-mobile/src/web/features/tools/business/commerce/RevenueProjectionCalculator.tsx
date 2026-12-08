// Copied from kissthepdf-web/src/features/tools/business/commerce/RevenueProjectionCalculator.tsx by scripts/sync-from-web.mjs (source sha256 fc28a4118b09).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/kit/CalculatorTool";
import { money, num } from "@/kit/format";
import { byCurrency } from "./defaults";
import { projectRevenue } from "./formulas";

const PERIOD_NAMES: Record<string, { one: string; perYear: number }> = {
  month: { one: "Month", perYear: 12 },
  quarter: { one: "Quarter", perYear: 4 },
  year: { one: "Year", perYear: 1 },
};

const FIELDS: CalcField[] = [
  { key: "currency", label: "Currency", kind: "currency" },
  {
    key: "period",
    label: "Period",
    kind: "segmented",
    default: "month",
    options: [
      { value: "month", label: "Monthly" },
      { value: "quarter", label: "Quarterly" },
      { value: "year", label: "Yearly" },
    ],
  },
  { key: "start", label: "Current revenue per period", kind: "number", default: byCurrency(200000, 20000), min: 0, step: 1000 },
  { key: "growth", label: "Growth per period", kind: "number", default: 5, min: -99, max: 1000, step: 0.5, suffix: "%", hint: "Use a negative number for decline." },
  { key: "periods", label: "Number of periods", kind: "number", default: 12, min: 1, max: 120, step: 1 },
];

function compute(v: CalcValues) {
  const cur = v.s("currency");
  const p = PERIOD_NAMES[v.s("period")] ?? PERIOD_NAMES.month;
  const start = v.n("start");
  const g = v.n("growth");
  const n = Math.round(v.n("periods"));
  if (!(start >= 0)) return { error: "Enter the current revenue (0 or more)." };
  if (!(g > -100) || g > 1000) return { error: "Enter a growth rate between −99% and 1000% per period." };
  if (!(n >= 1 && n <= 120)) return { error: "Choose between 1 and 120 periods." };

  const r = projectRevenue(start, g, n);
  const annualGrowth = (Math.pow(1 + g / 100, p.perYear) - 1) * 100;
  return {
    primary: { label: `Total revenue over ${n} ${p.one.toLowerCase()}${n === 1 ? "" : "s"}`, value: money(r.total, cur, 0), sub: `Period ${n} revenue: ${money(r.last, cur, 0)}` },
    items: [
      { label: `Revenue in ${p.one.toLowerCase()} ${n}`, value: money(r.last, cur, 0) },
      { label: "Growth multiple", value: start > 0 ? `× ${num(r.last / start, 2)}` : "—" },
      { label: "Equivalent yearly growth", value: `${num(annualGrowth, 2)}%` },
      { label: "Annual run rate at the end", value: money(r.last * p.perYear, cur, 0) },
    ],
    table: {
      caption: "Projection by period",
      columns: [p.one, "Revenue", "Change", "Cumulative"],
      rows: r.rows.map((row, i) => [row.period, money(row.revenue, cur, 0), i === 0 ? "—" : money(row.revenue - r.rows[i - 1].revenue, cur, 0), money(row.cumulative, cur, 0)]),
      csvName: "revenue-projection.csv",
    },
    notes: ["A projection assumes the same growth every period. Real revenue is lumpier, so compare a cautious, an expected and an ambitious rate."],
  };
}

export default function RevenueProjectionCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
