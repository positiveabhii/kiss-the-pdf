"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { dateDiff, dayOfYear, daysInMonth, isLeapYear, isoWeek, parseYMD, quarter, toUTCDate, weekday, type YMD } from "./date-core";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const FIELDS: CalcField[] = [{ key: "date", label: msg("Date"), kind: "date", default: "today", hint: msg("Any date from year 1 to 9999 (Gregorian calendar).") }];

const fmt = (d: YMD, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(undefined, { ...o, timeZone: "UTC" }).format(toUTCDate(d));

function compute(v: CalcValues, t: Translate): CalcResult {
  const d = parseYMD(v.s("date"));
  if (!d) return { error: msg("Pick a date.") };
  const wd = weekday(d);
  const nth = Math.ceil(d.d / 7);
  const lastOfKind = d.d + 7 > daysInMonth(d.y, d.m);
  const name = fmt(d, { weekday: "long" });
  const now = new Date();
  const today = { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
  const diff = dateDiff(today, d);
  const count = num(diff.totalDays, 0);
  const rel =
    diff.totalDays === 0
      ? t("today")
      : diff.sign < 0
        ? diff.totalDays === 1
          ? t("1 day ago")
          : t("{count} days ago", { count })
        : diff.totalDays === 1
          ? t("1 day from today")
          : t("{count} days from today", { count });
  // Same date (day and month) in nearby years.
  const years = [-2, -1, 1, 2, 3].map((k) => d.y + k).filter((y) => y >= 1 && y <= 9999 && d.d <= daysInMonth(y, d.m));
  return {
    primary: { label: msg("Day of the week"), value: name, sub: `${fmt(d, { dateStyle: "full" })} · ${rel}` },
    items: [
      { label: msg("Occurrence in month"), value: `${t([msg("1st"), msg("2nd"), msg("3rd"), msg("4th"), msg("5th")][nth - 1])} ${name}${lastOfKind ? ` ${t("(last)")}` : ""}` },
      { label: msg("Day of the year"), value: t("{day} of {total}", { day: String(dayOfYear(d)), total: String(isLeapYear(d.y) ? 366 : 365) }) },
      { label: msg("ISO week"), value: t("Week {week} of {year}", { week: String(isoWeek(d).week), year: String(isoWeek(d).year) }) },
      { label: msg("Quarter"), value: `Q${quarter(d)} ${d.y}` },
      { label: msg("Weekday number"), value: t("{day} (ISO, Monday = 1)", { day: String(wd === 0 ? 7 : wd) }) },
      { label: msg("Leap year"), value: isLeapYear(d.y) ? t("Yes") : t("No") },
    ],
    table: { caption: msg("Same date in other years"), columns: [msg("Year"), msg("Day of the week")], rows: years.map((y) => [String(y), fmt({ y, m: d.m, d: d.d }, { weekday: "long" })]) },
  };
}

/** What day of the week any date falls on. */
export default function DayOfWeekCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} />;
}
