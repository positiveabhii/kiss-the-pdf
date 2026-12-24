"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { addBusinessDays, addDays, addMonths, dateDiff, dayOfYear, isoWeek, parseYMD, toUTCDate, ymdToString } from "./date-core";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const FIELDS: CalcField[] = [
  { key: "start", label: msg("Start date"), kind: "date", default: "today" },
  {
    key: "op",
    label: msg("Operation"),
    kind: "segmented",
    default: "add",
    options: [
      { value: "add", label: msg("Add") },
      { value: "sub", label: msg("Subtract") },
    ],
  },
  { key: "days", label: msg("Days"), kind: "number", default: 30, min: 0, step: 1 },
  { key: "weeks", label: msg("Weeks"), kind: "number", default: 0, min: 0, step: 1 },
  { key: "months", label: msg("Months"), kind: "number", default: 0, min: 0, step: 1 },
  { key: "years", label: msg("Years"), kind: "number", default: 0, min: 0, step: 1 },
  { key: "business", label: msg("Count days as business days (skip Sat & Sun)"), kind: "toggle", default: false },
];

const full = (d: Date) => new Intl.DateTimeFormat(undefined, { dateStyle: "full", timeZone: "UTC" }).format(d);

function compute(v: CalcValues, t: Translate): CalcResult {
  const start = parseYMD(v.s("start"));
  if (!start) return { error: msg("Pick a start date.") };
  const val = (k: string) => (Number.isFinite(v.n(k)) ? Math.trunc(v.n(k)) : 0);
  const sign = v.s("op") === "sub" ? -1 : 1;
  const [y, m, w, d] = [val("years"), val("months"), val("weeks"), val("days")];
  if ([y, m, w, d].some((x) => x < 0)) return { error: msg("Use positive numbers and pick Add or Subtract.") };
  if (Math.abs(y) > 5000 || Math.abs(d) > 2_000_000) return { error: msg("That is too far to calculate. Use fewer than 5,000 years.") };
  // Calendar units first (years and months), then weeks and days.
  let r = addMonths(start, sign * (y * 12 + m));
  r = addDays(r, sign * w * 7);
  const business = v.b("business");
  r = business ? addBusinessDays(r, sign * d, { weekend: new Set([0, 6]), holidays: new Set() }) : addDays(r, sign * d);
  const diff = dateDiff(start, r);
  const iw = isoWeek(r);
  const count = (n: number) => String(n);
  const what =
    [
      y && (y === 1 ? t("1 year") : t("{count} years", { count: count(y) })),
      m && (m === 1 ? t("1 month") : t("{count} months", { count: count(m) })),
      w && (w === 1 ? t("1 week") : t("{count} weeks", { count: count(w) })),
      d && (business ? (d === 1 ? t("1 business day") : t("{count} business days", { count: count(d) })) : d === 1 ? t("1 day") : t("{count} days", { count: count(d) })),
    ]
      .filter(Boolean)
      .join(", ") || t("nothing");
  return {
    primary: { label: sign > 0 ? t("Adding {what}", { what }) : t("Subtracting {what}", { what }), value: full(toUTCDate(r)), sub: t("from {date}", { date: full(toUTCDate(start)) }) },
    items: [
      { label: msg("Date (ISO)"), value: ymdToString(r) },
      { label: msg("Calendar days apart"), value: `${diff.sign < 0 ? "−" : ""}${num(diff.totalDays, 0)}` },
      { label: msg("ISO week"), value: t("Week {week}, {year}", { week: String(iw.week), year: String(iw.year) }) },
      { label: msg("Day of the year"), value: `${dayOfYear(r)}` },
    ],
    notes: [
      business
        ? msg("Business days skip Saturdays and Sundays; the start date itself is not counted (Friday + 1 business day = Monday). For public holidays or other weekends, use the Working Days Calculator.")
        : msg("Months are added on the calendar: 31 January + 1 month = 28 February (or 29 in a leap year), the last day that exists."),
    ],
  };
}

/** Add or subtract days, weeks, months, years or business days from a date. */
export default function AddSubtractDays() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} columns={2} />;
}
