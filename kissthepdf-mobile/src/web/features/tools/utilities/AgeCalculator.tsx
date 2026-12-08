// Copied from kissthepdf-web/src/features/tools/utilities/AgeCalculator.tsx by scripts/sync-from-web.mjs (source sha256 47cd6ab7e947).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/kit/CalculatorTool";
import { longDate, num } from "@/kit/format";
import { diffYMD, nextBirthday, parseDay, totalDays, weekday } from "./age";

const FIELDS: CalcField[] = [
  { key: "dob", label: "Date of birth", kind: "date", default: "2000-01-01" },
  { key: "on", label: "Age on this date", kind: "date", default: "today", hint: "Defaults to today. Change it to find your age on any date." },
  {
    key: "leap",
    label: "Birthday in non-leap years (born 29 Feb)",
    kind: "segmented",
    default: "feb28",
    options: [
      { value: "feb28", label: "28 Feb" },
      { value: "mar1", label: "1 Mar" },
    ],
  },
];

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
const asDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};

function compute(v: CalcValues): CalcResult {
  const dob = v.s("dob");
  const on = v.s("on");
  if (!dob) return { error: "Pick your date of birth." };
  if (!on) return { error: "Pick the date to calculate your age on." };
  parseDay(dob);
  parseDay(on);
  if (on < dob) return { error: "The date of birth is after the 'age on' date." };
  const a = diffYMD(dob, on);
  const days = totalDays(dob, on);
  const nb = nextBirthday(dob, on, v.s("leap") as "feb28" | "mar1");
  const months = a.years * 12 + a.months;
  return {
    primary: {
      label: "Age",
      value: `${plural(a.years, "year")}, ${plural(a.months, "month")}, ${plural(a.days, "day")}`,
      sub: nb.daysAway === 0 ? `Happy birthday! You turn ${nb.turning} today.` : `Born on a ${weekday(dob)}, ${longDate(asDate(dob))}`,
    },
    items: [
      { label: "Next birthday", value: nb.daysAway === 0 ? "Today" : `In ${plural(nb.daysAway, "day")}`, hint: `${weekday(nb.date)}, ${longDate(asDate(nb.date))} · turning ${nb.turning}` },
      { label: "Day of the week born", value: weekday(dob) },
      { label: "Total months", value: `${num(months, 0)} months ${plural(a.days, "day")}` },
      { label: "Total weeks", value: `${num(Math.floor(days / 7), 0)} weeks ${plural(days % 7, "day")}` },
      { label: "Total days", value: num(days, 0) },
      { label: "Total hours (approx.)", value: num(days * 24, 0) },
    ],
    notes: ["Years and months are counted on the calendar, the way ages are usually stated (31 January to 29 February counts as one month). The totals count every calendar day between the two dates."],
  };
}

export default function AgeCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
