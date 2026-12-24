"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { countWorkingDays, dateDiff, parseYMD, toUTCDate } from "./date-core";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import { makeTranslate } from "@/i18n/format";
import type { Translate } from "@/i18n/format";

const yearEnd = `${new Date().getFullYear()}-12-31`;

const FIELDS: CalcField[] = [
  { key: "start", label: msg("Start date"), kind: "date", default: "today" },
  { key: "end", label: msg("End date"), kind: "date", default: yearEnd },
  { key: "inclusive", label: msg("Include the end date (add 1 day)"), kind: "toggle", default: false },
];

const long = (d: Date) => new Intl.DateTimeFormat(undefined, { dateStyle: "full", timeZone: "UTC" }).format(d);
const plain = makeTranslate(undefined);
const years = (n: number, t: Translate) => (n === 1 ? t("1 year") : t("{count} years", { count: num(n, 0) }));
const months = (n: number, t: Translate) => (n === 1 ? t("1 month") : t("{count} months", { count: num(n, 0) }));
const weeks = (n: number, t: Translate) => (n === 1 ? t("1 week") : t("{count} weeks", { count: num(n, 0) }));
const days = (n: number, t: Translate) => (n === 1 ? t("1 day") : t("{count} days", { count: num(n, 0) }));

export function describeYMD(y: number, m: number, d: number, t: Translate = plain): string {
  const parts = [y && years(y, t), m && months(m, t), (d || (!y && !m)) && days(d, t)].filter(Boolean);
  return parts.length > 1 ? t("{list} and {last}", { list: parts.slice(0, -1).join(", "), last: String(parts[parts.length - 1]) }) : String(parts[0]);
}

function compute(v: CalcValues, t: Translate): CalcResult {
  const a = parseYMD(v.s("start"));
  const b = parseYMD(v.s("end"));
  if (!a || !b) return { error: msg("Pick both dates.") };
  const inclusive = v.b("inclusive");
  const r = dateDiff(a, b, inclusive);
  const work = countWorkingDays(a, b, { weekend: new Set([0, 6]), holidays: new Set() }, 0);
  const total = r.totalDays;
  return {
    primary: {
      label: r.sign < 0 ? msg("End date is before the start · difference") : msg("Difference"),
      value: describeYMD(r.years, r.months, r.days, t),
      sub: `${long(toUTCDate(a))} → ${long(toUTCDate(b))}${inclusive ? ` ${t("(end date included)")}` : ""}`,
    },
    items: [
      { label: msg("Total days"), value: num(total, 0) },
      { label: msg("Weeks and days"), value: `${weeks(r.weeks, t)}${r.weekDays ? `, ${days(r.weekDays, t)}` : ""}` },
      { label: msg("Total months"), value: `${num(r.totalMonths, 0)}${r.days ? ` + ${days(r.days, t)}` : ""}` },
      { label: msg("Weekdays (Mon–Fri)"), value: num(work.workingDays, 0), hint: msg("Both dates counted. Use the working days calculator for holidays.") },
      { label: msg("Hours"), value: num(total * 24, 0) },
      { label: msg("Minutes"), value: num(total * 1440, 0) },
      { label: msg("Seconds"), value: num(total * 86400, 0) },
      { label: msg("Years (decimal)"), value: num(total / 365.2425, 3) },
    ],
    notes: [
      msg("Counting starts the day after the start date, as most people count (1 Jan to 2 Jan is 1 day). Turn on “Include the end date” to count both days, e.g. for a booking or a leave period. Hours assume 24-hour days."),
    ],
  };
}

/** Days, weeks, months and years between two dates. */
export default function DateDifferenceCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} />;
}
