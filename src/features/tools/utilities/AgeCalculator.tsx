"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { longDate, num } from "@/features/tools/kit/format";
import { diffYMD, nextBirthday, parseDay, totalDays, weekday } from "./age";
import type { Translate } from "@/i18n/format";
import { useCompute } from "./use-compute";
import { msg } from "@/i18n/msg";

const FIELDS: CalcField[] = [
  { key: "dob", label: msg("Date of birth"), kind: "date", default: "2000-01-01" },
  { key: "on", label: msg("Age on this date"), kind: "date", default: "today", hint: msg("Defaults to today. Change it to find your age on any date.") },
  {
    key: "leap",
    label: msg("Birthday in non-leap years (born 29 Feb)"),
    kind: "segmented",
    default: "feb28",
    options: [
      { value: "feb28", label: msg("28 Feb") },
      { value: "mar1", label: msg("1 Mar") },
    ],
  },
];

const asDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};

function compute(v: CalcValues, t: Translate): CalcResult {
  const dob = v.s("dob");
  const on = v.s("on");
  if (!dob) return { error: msg("Pick your date of birth.") };
  if (!on) return { error: msg("Pick the date to calculate your age on.") };
  parseDay(dob);
  parseDay(on);
  if (on < dob) return { error: msg("The date of birth is after the 'age on' date.") };
  const a = diffYMD(dob, on);
  const days = totalDays(dob, on);
  const nb = nextBirthday(dob, on, v.s("leap") as "feb28" | "mar1");
  const months = a.years * 12 + a.months;
  const years = (n: number) => (n === 1 ? t("1 year") : t("{count} years", { count: String(n) }));
  const monthsText = (n: number) => (n === 1 ? t("1 month") : t("{count} months", { count: String(n) }));
  const daysText = (n: number) => (n === 1 ? t("1 day") : t("{count} days", { count: String(n) }));
  return {
    primary: {
      label: msg("Age"),
      value: `${years(a.years)}, ${monthsText(a.months)}, ${daysText(a.days)}`,
      sub: nb.daysAway === 0 ? t("Happy birthday! You turn {age} today.", { age: String(nb.turning) }) : t("Born on a {weekday}, {date}", { weekday: t(weekday(dob)), date: longDate(asDate(dob)) }),
    },
    items: [
      { label: msg("Next birthday"), value: nb.daysAway === 0 ? t("Today") : nb.daysAway === 1 ? t("In 1 day") : t("In {count} days", { count: String(nb.daysAway) }), hint: t("{date} · turning {age}", { date: `${t(weekday(nb.date))}, ${longDate(asDate(nb.date))}`, age: String(nb.turning) }) },
      { label: msg("Day of the week born"), value: t(weekday(dob)) },
      { label: msg("Total months"), value: `${t("{count} months", { count: num(months, 0) })} ${daysText(a.days)}` },
      { label: msg("Total weeks"), value: `${t("{count} weeks", { count: num(Math.floor(days / 7), 0) })} ${daysText(days % 7)}` },
      { label: msg("Total days"), value: num(days, 0) },
      { label: msg("Total hours (approx.)"), value: num(days * 24, 0) },
    ],
    notes: [msg("Years and months are counted on the calendar, the way ages are usually stated (31 January to 29 February counts as one month). The totals count every calendar day between the two dates.")],
  };
}

export default function AgeCalculator() {
  const translated = useCompute(compute);
  return <CalculatorTool fields={FIELDS} compute={translated} />;
}
