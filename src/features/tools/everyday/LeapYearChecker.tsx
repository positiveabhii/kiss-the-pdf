"use client";

import type { CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { MultiCalc, type CalcMode } from "@/features/tools/utilities/MultiCalc";
import { isLeapYear, leapYearsInRange, nearestLeapYears } from "./date-extra";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

function checkYearCompute(v: CalcValues, t: Translate): CalcResult {
  const year = Math.floor(v.n("year"));
  if (!Number.isInteger(year) || year < 1 || year > 9999) return { error: msg("Enter a year between 1 and 9999.") };
  const leap = isLeapYear(year);
  const { prev, next } = nearestLeapYears(year);
  const div4 = year % 4 === 0;
  const div100 = year % 100 === 0;
  const div400 = year % 400 === 0;
  const reason = div400
    ? msg("Divisible by 400 — Gregorian leap year.")
    : div100
      ? msg("Divisible by 100 but not 400 — century exception (common year).")
      : div4
        ? msg("Divisible by 4 and not 100 — leap year.")
        : msg("Not divisible by 4 — common year.");

  return {
    primary: {
      label: t("Year {year}", { year: String(year) }),
      value: leap ? t("Leap year (366 days)") : t("Common year (365 days)"),
      sub: reason,
    },
    items: [
      { label: msg("Days in February"), value: leap ? t("29 days") : t("28 days") },
      { label: msg("Previous leap year"), value: String(prev) },
      { label: msg("Next leap year"), value: String(next) },
      { label: msg("Rule check"), value: `÷4: ${div4 ? t("yes") : t("no")} · ÷100: ${div100 ? t("yes") : t("no")} · ÷400: ${div400 ? t("yes") : t("no")}` },
    ],
  };
}

function listRangeCompute(v: CalcValues, t: Translate): CalcResult {
  const start = Math.floor(v.n("start"));
  const end = Math.floor(v.n("end"));
  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end > 9999) {
    return { error: msg("Enter start and end years between 1 and 9999.") };
  }
  const years = leapYearsInRange(start, end);
  return {
    primary: {
      label: t("Leap years from {start} to {end}", { start: String(Math.min(start, end)), end: String(Math.max(start, end)) }),
      value: t("{count} leap years", { count: years.length }),
      sub: years.length ? t("First: {first} · Last: {last}", { first: String(years[0]), last: String(years[years.length - 1]) }) : msg("None in this range"),
    },
    items: [
      { label: msg("Years list"), value: years.slice(0, 60).join(", ") + (years.length > 60 ? ` … ${t("(+{count} more)", { count: years.length - 60 })}` : "") || "—" },
    ],
    table: years.length
      ? {
          caption: msg("Leap years in range"),
          columns: ["#", msg("Leap year")],
          rows: years.slice(0, 500).map((y, i) => [i + 1, y]),
          csvName: "leap-years.csv",
        }
      : undefined,
  };
}

const MODES: (Omit<CalcMode, "compute"> & { compute: (v: CalcValues, t: Translate) => CalcResult })[] = [
  {
    id: "check",
    label: msg("Check a single year"),
    fields: [{ key: "year", label: msg("Year"), kind: "number", default: new Date().getFullYear(), min: 1, max: 9999, step: 1 }],
    compute: checkYearCompute,
  },
  {
    id: "range",
    label: msg("List leap years in range"),
    fields: [
      { key: "start", label: msg("Start year"), kind: "number", default: 2000, min: 1, max: 9999, step: 1 },
      { key: "end", label: msg("End year"), kind: "number", default: 2050, min: 1, max: 9999, step: 1 },
    ],
    compute: listRangeCompute,
  },
];

export default function LeapYearChecker({ mode }: { mode?: string }) {
  const t = useT();
  return <MultiCalc modes={MODES.map((m) => ({ ...m, compute: (v: CalcValues) => m.compute(v, t) }))} initial={mode} />;
}
