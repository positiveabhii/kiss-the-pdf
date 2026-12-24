"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { diffUtcDays } from "@/features/tools/business/finance/extra-formulas";
import { countWorkingDays, parseYMD } from "./date-core";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const nextNewYear = `${new Date().getUTCFullYear() + 1}-01-01`;

const FIELDS: CalcField[] = [
  { key: "target", label: msg("Target date"), kind: "date", default: nextNewYear },
  { key: "from", label: msg("Count from (reference date)"), kind: "date", default: "today" },
];

function compute(v: CalcValues, t: Translate): CalcResult {
  const from = v.s("from");
  const target = v.s("target");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(target)) {
    return { error: msg("Pick both a target date and a reference date.") };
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
      label: diff > 0 ? t("Days until {date}", { date: target }) : diff < 0 ? t("Days since {date}", { date: target }) : msg("Same calendar day"),
      value: t("{count} days", { count: absDays.toLocaleString("en-US") }),
      sub: `${targetWeekday} · ${t("{weeks} weeks, {days} days", { weeks: String(weeks), days: String(remDays) })}`,
    },
    items: [
      { label: msg("Total weeks"), value: t("{weeks} wk {days} d", { weeks: String(weeks), days: String(remDays) }) },
      { label: msg("Weekdays (Mon–Fri)"), value: workDays !== null ? String(workDays) : t("Range > 25,000 days") },
      { label: msg("Hours"), value: (absDays * 24).toLocaleString("en-US") },
      { label: msg("Minutes"), value: (absDays * 1440).toLocaleString("en-US") },
      { label: msg("Seconds"), value: (absDays * 86400).toLocaleString("en-US") },
    ],
  };
}

export default function DaysUntilCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} />;
}
