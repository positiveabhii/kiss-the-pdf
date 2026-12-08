// Copied from kissthepdf-web/src/features/tools/everyday/WeekNumberCalculator.tsx by scripts/sync-from-web.mjs (source sha256 b11508b16b00).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/kit/CalculatorTool";
import { addDays, isoWeek, isoWeeksInYear, isoWeekStart, parseYMD, toUTCDate, usWeek, ymdToString } from "./date-core";

const FIELDS: CalcField[] = [
  { key: "date", label: "Date", kind: "date", default: "today" },
  {
    key: "system",
    label: "Week numbering",
    kind: "segmented",
    default: "iso",
    options: [
      { value: "iso", label: "ISO 8601 (Europe, Asia)" },
      { value: "us", label: "US (Sunday start)" },
    ],
  },
];

const short = (s: string) => new Intl.DateTimeFormat(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(toUTCDate(parseYMD(s)!));

function compute(v: CalcValues): CalcResult {
  const d = parseYMD(v.s("date"));
  if (!d) return { error: "Pick a date." };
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
      label: isISO ? "ISO week number" : "US week number",
      value: `Week ${isISO ? iso.week : us.week}`,
      sub: `${short(ymdToString(start))} – ${short(ymdToString(end))}`,
    },
    items: [
      { label: "ISO week date", value: `${iso.year}-W${String(iso.week).padStart(2, "0")}-${iso.weekday}` },
      { label: "ISO week-numbering year", value: `${iso.year} (${weeks} weeks)` },
      { label: "US week (Sunday start)", value: `Week ${us.week} of ${us.year}` },
      { label: "ISO week (Monday start)", value: `Week ${iso.week} of ${iso.year}` },
    ],
    table: { caption: `All ISO weeks of ${iso.year}`, columns: ["Week", "Monday", "Sunday"], rows, csvName: `iso-weeks-${iso.year}.csv` },
    notes: [
      iso.year !== d.y
        ? `This date belongs to ISO year ${iso.year}: ISO weeks always run Monday to Sunday, so the days around New Year can belong to the neighbouring year's week 1 or week 52/53.`
        : "ISO 8601: weeks start on Monday and week 1 is the week with the year's first Thursday. The US system starts weeks on Sunday and week 1 is the week containing 1 January.",
    ],
  };
}

/** Week number for any date, ISO 8601 and US. */
export default function WeekNumberCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
