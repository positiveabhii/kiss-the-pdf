"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { byCurrency } from "./defaults";
import { projectRevenue } from "./formulas";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const PERIOD_NAMES: Record<string, { one: string; perYear: number; totalOne: string; totalMany: string; nth: string }> = {
  month: { one: msg("Month"), perYear: 12, totalOne: msg("Total revenue over {count} month"), totalMany: msg("Total revenue over {count} months"), nth: msg("Revenue in month {number}") },
  quarter: { one: msg("Quarter"), perYear: 4, totalOne: msg("Total revenue over {count} quarter"), totalMany: msg("Total revenue over {count} quarters"), nth: msg("Revenue in quarter {number}") },
  year: { one: msg("Year"), perYear: 1, totalOne: msg("Total revenue over {count} year"), totalMany: msg("Total revenue over {count} years"), nth: msg("Revenue in year {number}") },
};

const FIELDS: CalcField[] = [
  { key: "currency", label: msg("Currency"), kind: "currency" },
  {
    key: "period",
    label: msg("Period"),
    kind: "segmented",
    default: "month",
    options: [
      { value: "month", label: msg("Monthly") },
      { value: "quarter", label: msg("Quarterly") },
      { value: "year", label: msg("Yearly") },
    ],
  },
  { key: "start", label: msg("Current revenue per period"), kind: "number", default: byCurrency(200000, 20000), min: 0, step: 1000 },
  { key: "growth", label: msg("Growth per period"), kind: "number", default: 5, min: -99, max: 1000, step: 0.5, suffix: "%", hint: msg("Use a negative number for decline.") },
  { key: "periods", label: msg("Number of periods"), kind: "number", default: 12, min: 1, max: 120, step: 1 },
];

function compute(v: CalcValues, t: Translate) {
  const cur = v.s("currency");
  const p = PERIOD_NAMES[v.s("period")] ?? PERIOD_NAMES.month;
  const start = v.n("start");
  const g = v.n("growth");
  const n = Math.round(v.n("periods"));
  if (!(start >= 0)) return { error: msg("Enter the current revenue (0 or more).") };
  if (!(g > -100) || g > 1000) return { error: msg("Enter a growth rate between −99% and 1000% per period.") };
  if (!(n >= 1 && n <= 120)) return { error: msg("Choose between 1 and 120 periods.") };

  const r = projectRevenue(start, g, n);
  const annualGrowth = (Math.pow(1 + g / 100, p.perYear) - 1) * 100;
  return {
    primary: { label: t(n === 1 ? p.totalOne : p.totalMany, { count: n }), value: money(r.total, cur, 0), sub: t("Period {number} revenue: {amount}", { number: n, amount: money(r.last, cur, 0) }) },
    items: [
      { label: t(p.nth, { number: n }), value: money(r.last, cur, 0) },
      { label: msg("Growth multiple"), value: start > 0 ? `× ${num(r.last / start, 2)}` : "—" },
      { label: msg("Equivalent yearly growth"), value: `${num(annualGrowth, 2)}%` },
      { label: msg("Annual run rate at the end"), value: money(r.last * p.perYear, cur, 0) },
    ],
    table: {
      caption: msg("Projection by period"),
      columns: [p.one, msg("Revenue"), msg("Change"), msg("Cumulative")],
      rows: r.rows.map((row, i) => [row.period, money(row.revenue, cur, 0), i === 0 ? "—" : money(row.revenue - r.rows[i - 1].revenue, cur, 0), money(row.cumulative, cur, 0)]),
      csvName: "revenue-projection.csv",
    },
    notes: [msg("A projection assumes the same growth every period. Real revenue is lumpier, so compare a cautious, an expected and an ambitious rate.")],
  };
}

export default function RevenueProjectionCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} />;
}
