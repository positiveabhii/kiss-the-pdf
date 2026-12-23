"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { dateDiff, dayOfYear, daysInMonth, isLeapYear, isoWeek, parseYMD, quarter, toUTCDate, weekday, type YMD } from "./date-core";
import { msg } from "@/i18n/msg";

const FIELDS: CalcField[] = [{ key: "date", label: msg("Date"), kind: "date", default: "today", hint: msg("Any date from year 1 to 9999 (Gregorian calendar).") }];

const fmt = (d: YMD, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(undefined, { ...o, timeZone: "UTC" }).format(toUTCDate(d));

function compute(v: CalcValues): CalcResult {
  const d = parseYMD(v.s("date"));
  if (!d) return { error: msg("Pick a date.") };
  const wd = weekday(d);
  const nth = Math.ceil(d.d / 7);
  const lastOfKind = d.d + 7 > daysInMonth(d.y, d.m);
  const name = fmt(d, { weekday: "long" });
  const now = new Date();
  const today = { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
  const diff = dateDiff(today, d);
  const rel = diff.totalDays === 0 ? "today" : `${num(diff.totalDays, 0)} day${diff.totalDays === 1 ? "" : "s"} ${diff.sign < 0 ? "ago" : "from today"}`;
  // Same date (day and month) in nearby years.
  const years = [-2, -1, 1, 2, 3].map((k) => d.y + k).filter((y) => y >= 1 && y <= 9999 && d.d <= daysInMonth(y, d.m));
  return {
    primary: { label: msg("Day of the week"), value: name, sub: `${fmt(d, { dateStyle: "full" })} · ${rel}` },
    items: [
      { label: msg("Occurrence in month"), value: `${["1st", "2nd", "3rd", "4th", "5th"][nth - 1]} ${name}${lastOfKind ? " (last)" : ""}` },
      { label: msg("Day of the year"), value: `${dayOfYear(d)} of ${isLeapYear(d.y) ? 366 : 365}` },
      { label: msg("ISO week"), value: `Week ${isoWeek(d).week} of ${isoWeek(d).year}` },
      { label: msg("Quarter"), value: `Q${quarter(d)} ${d.y}` },
      { label: msg("Weekday number"), value: `${wd === 0 ? 7 : wd} (ISO, Monday = 1)` },
      { label: msg("Leap year"), value: isLeapYear(d.y) ? "Yes" : "No" },
    ],
    table: { caption: msg("Same date in other years"), columns: ["Year", "Day of the week"], rows: years.map((y) => [String(y), fmt({ y, m: d.m, d: d.d }, { weekday: "long" })]) },
  };
}

/** What day of the week any date falls on. */
export default function DayOfWeekCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
