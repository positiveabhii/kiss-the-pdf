"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { addDays, isoWeek, isoWeeksInYear, isoWeekStart, parseYMD, toUTCDate, usWeek, ymdToString } from "./date-core";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const FIELDS: CalcField[] = [
  { key: "date", label: msg("Date"), kind: "date", default: "today" },
  {
    key: "system",
    label: msg("Week numbering"),
    kind: "segmented",
    default: "iso",
    options: [
      { value: "iso", label: msg("ISO 8601 (Europe, Asia)") },
      { value: "us", label: msg("US (Sunday start)") },
    ],
  },
];

const short = (s: string) => new Intl.DateTimeFormat(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(toUTCDate(parseYMD(s)!));

function compute(v: CalcValues, t: Translate): CalcResult {
  const d = parseYMD(v.s("date"));
  if (!d) return { error: msg("Pick a date.") };
  const iso = isoWeek(d);
  const us = usWeek(d);
  const isISO = v.s("system") === "iso";
  const monday = isoWeekStart(iso.year, iso.week);
  const usStart = addDays(d, -((toUTCDate(d).getUTCDay() + 7) % 7));
  const start = isISO ? monday : usStart;
  const end = addDays(start, 6);
  const weeks = isoWeeksInYear(iso.year);
  const rows: string[][] = [];
  for (let w = 1; w <= weeks; w++) {
    const s = isoWeekStart(iso.year, w);
    rows.push([`W${String(w).padStart(2, "0")}`, short(ymdToString(s)), short(ymdToString(addDays(s, 6)))]);
  }
  return {
    primary: {
      label: isISO ? msg("ISO week number") : msg("US week number"),
      value: t("Week {week}", { week: String(isISO ? iso.week : us.week) }),
      sub: `${short(ymdToString(start))} – ${short(ymdToString(end))}`,
    },
    items: [
      { label: msg("ISO week date"), value: `${iso.year}-W${String(iso.week).padStart(2, "0")}-${iso.weekday}` },
      { label: msg("ISO week-numbering year"), value: t("{year} ({weeks} weeks)", { year: String(iso.year), weeks: String(weeks) }) },
      { label: msg("US week (Sunday start)"), value: t("Week {week} of {year}", { week: String(us.week), year: String(us.year) }) },
      { label: msg("ISO week (Monday start)"), value: t("Week {week} of {year}", { week: String(iso.week), year: String(iso.year) }) },
    ],
    table: { caption: t("All ISO weeks of {year}", { year: String(iso.year) }), columns: [msg("Week"), msg("Monday"), msg("Sunday")], rows, csvName: `iso-weeks-${iso.year}.csv` },
    notes: [
      iso.year !== d.y
        ? t("This date belongs to ISO year {year}: ISO weeks always run Monday to Sunday, so the days around New Year can belong to the neighbouring year's week 1 or week 52/53.", { year: String(iso.year) })
        : msg("ISO 8601: weeks start on Monday and week 1 is the week with the year's first Thursday. The US system starts weeks on Sunday and week 1 is the week containing 1 January."),
    ],
  };
}

/** Week number for any date, ISO 8601 and US. */
export default function WeekNumberCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} />;
}
