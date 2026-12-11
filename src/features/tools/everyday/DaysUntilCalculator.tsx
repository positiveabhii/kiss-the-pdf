"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { diffUtcDays } from "@/features/tools/business/finance/extra-formulas";
import { countWorkingDays, parseYMD } from "./date-core";

const nextNewYear = `${new Date().getUTCFullYear() + 1}-01-01`;

const FIELDS: CalcField[] = [
  { key: "target", label: "Target date", kind: "date", default: nextNewYear },
  { key: "from", label: "Count from (reference date)", kind: "date", default: "today" },
];

function compute(v: CalcValues): CalcResult {
  const from = v.s("from");
  const target = v.s("target");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(target)) {
    return { error: "Pick both a target date and a reference date." };
  }
  const diff = diffUtcDays(from, target);
  const absDays = Math.abs(diff);
  const weeks = Math.floor(absDays / 7);
  const remDays = absDays % 7;

  const a = parseYMD(from);
  const b = parseYMD(target);
  const workDays =
    a && b && absDays <= 25000
      ? countWorkingDays(a, b, { weekend: new Set([0, 6]), holidays: new Set() }, 5000).workingDays
      : null;

  const targetWeekday = new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(...(target.split("-").map((x, i) => (i === 1 ? Number(x) - 1 : Number(x))) as [number, number, number])))
  );

  return {
    primary: {
      label: diff > 0 ? `Days until ${target}` : diff < 0 ? `Days since ${target}` : "Same calendar day",
      value: `${absDays.toLocaleString("en-US")} days`,
      sub: `${targetWeekday} · ${weeks} weeks, ${remDays} days`,
    },
    items: [
      { label: "Total weeks", value: `${weeks} wk ${remDays} d` },
      { label: "Weekdays (Mon–Fri)", value: workDays !== null ? String(workDays) : "Range > 25,000 days" },
      { label: "Hours", value: (absDays * 24).toLocaleString("en-US") },
      { label: "Minutes", value: (absDays * 1440).toLocaleString("en-US") },
      { label: "Seconds", value: (absDays * 86400).toLocaleString("en-US") },
    ],
  };
}

export default function DaysUntilCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
