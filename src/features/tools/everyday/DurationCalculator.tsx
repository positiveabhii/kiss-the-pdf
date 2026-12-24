"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { dateDiff, parseYMD } from "./date-core";
import { splitSeconds } from "./time-core";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const FIELDS: CalcField[] = [
  { key: "sd", label: msg("Start date"), kind: "date", default: "today" },
  { key: "st", label: msg("Start time"), kind: "time", default: "09:00" },
  { key: "ed", label: msg("End date"), kind: "date", default: "today" },
  { key: "et", label: msg("End time"), kind: "time", default: "17:30" },
];

const years = (n: number, t: Translate) => (n === 1 ? t("1 year") : t("{count} years", { count: num(n, 0) }));
const months = (n: number, t: Translate) => (n === 1 ? t("1 month") : t("{count} months", { count: num(n, 0) }));
const days = (n: number, t: Translate) => (n === 1 ? t("1 day") : t("{count} days", { count: num(n, 0) }));
const hours = (n: number, t: Translate) => (n === 1 ? t("1 hour") : t("{count} hours", { count: num(n, 0) }));
const minutes = (n: number, t: Translate) => (n === 1 ? t("1 minute") : t("{count} minutes", { count: num(n, 0) }));
const seconds = (n: number, t: Translate) => (n === 1 ? t("1 second") : t("{count} seconds", { count: num(n, 0) }));

function localMs(dateStr: string, timeStr: string): number | null {
  const d = parseYMD(dateStr);
  const t = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(timeStr);
  if (!d || !t) return null;
  const x = new Date(2000, 0, 1);
  x.setFullYear(d.y, d.m - 1, d.d);
  x.setHours(Number(t[1]), Number(t[2]), Number(t[3] ?? 0), 0);
  return x.getTime();
}

function compute(v: CalcValues, t: Translate): CalcResult {
  const a = localMs(v.s("sd"), v.s("st"));
  const b = localMs(v.s("ed"), v.s("et"));
  if (a === null || b === null) return { error: msg("Fill in both dates and times.") };
  const secs = Math.round((b - a) / 1000);
  const s = splitSeconds(secs);
  const parts = [s.days && days(s.days, t), s.hours && hours(s.hours, t), s.minutes && minutes(s.minutes, t), s.seconds && seconds(s.seconds, t)].filter(Boolean);
  const wallHours = (Date.UTC(...ymdHm(v.s("ed"), v.s("et"))) - Date.UTC(...ymdHm(v.s("sd"), v.s("st")))) / 3_600_000;
  const dstShift = Math.round(wallHours * 60 - secs / 60);
  const cal = dateDiff(parseYMD(v.s("sd"))!, parseYMD(v.s("ed"))!);
  const notes: string[] = [];
  if (dstShift !== 0) {
    const shift = { count: Math.abs(dstShift) };
    notes.push(
      dstShift > 0
        ? t("A daylight-saving change in your time zone falls in this period, so the real elapsed time is {count} minutes shorter than the clock difference.", shift)
        : t("A daylight-saving change in your time zone falls in this period, so the real elapsed time is {count} minutes longer than the clock difference.", shift)
    );
  }
  notes.push(msg("Times are in your device's time zone. To compare times in different zones, use the Time Zone Converter."));
  return {
    primary: { label: secs < 0 ? msg("Duration (end is before start)") : msg("Duration"), value: parts.length ? parts.join(", ") : t("0 seconds"), sub: cal.years || cal.months ? t("{period} on the calendar", { period: `${years(cal.years, t)}, ${months(cal.months, t)}, ${days(cal.days, t)}` }) : undefined },
    items: [
      { label: msg("Total hours"), value: num(Math.abs(secs) / 3600, 2) },
      { label: msg("Total minutes"), value: num(Math.abs(secs) / 60, 0) },
      { label: msg("Total seconds"), value: num(Math.abs(secs), 0) },
      { label: msg("Total days"), value: num(Math.abs(secs) / 86400, 3) },
      { label: msg("Weeks"), value: num(Math.abs(secs) / 604800, 3) },
      { label: msg("Hours and minutes"), value: `${Math.floor(Math.abs(secs) / 3600)}h ${String(Math.floor((Math.abs(secs) % 3600) / 60)).padStart(2, "0")}m` },
    ],
    notes,
  };
}

function ymdHm(date: string, time: string): [number, number, number, number, number] {
  const d = parseYMD(date)!;
  const [h, m] = time.split(":").map(Number);
  return [d.y, d.m - 1, d.d, h, m];
}

/** Exact time between two date-times, in days, hours, minutes and seconds. */
export default function DurationCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} columns={2} />;
}
