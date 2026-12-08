// Copied from kissthepdf-web/src/features/tools/everyday/AddSubtractDays.tsx by scripts/sync-from-web.mjs (source sha256 7477a937693b).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/kit/CalculatorTool";
import { num } from "@/kit/format";
import { addBusinessDays, addDays, addMonths, dateDiff, dayOfYear, isoWeek, parseYMD, toUTCDate, ymdToString } from "./date-core";

const FIELDS: CalcField[] = [
  { key: "start", label: "Start date", kind: "date", default: "today" },
  {
    key: "op",
    label: "Operation",
    kind: "segmented",
    default: "add",
    options: [
      { value: "add", label: "Add" },
      { value: "sub", label: "Subtract" },
    ],
  },
  { key: "days", label: "Days", kind: "number", default: 30, min: 0, step: 1 },
  { key: "weeks", label: "Weeks", kind: "number", default: 0, min: 0, step: 1 },
  { key: "months", label: "Months", kind: "number", default: 0, min: 0, step: 1 },
  { key: "years", label: "Years", kind: "number", default: 0, min: 0, step: 1 },
  { key: "business", label: "Count days as business days (skip Sat & Sun)", kind: "toggle", default: false },
];

const full = (d: Date) => new Intl.DateTimeFormat(undefined, { dateStyle: "full", timeZone: "UTC" }).format(d);

function compute(v: CalcValues): CalcResult {
  const start = parseYMD(v.s("start"));
  if (!start) return { error: "Pick a start date." };
  const val = (k: string) => (Number.isFinite(v.n(k)) ? Math.trunc(v.n(k)) : 0);
  const sign = v.s("op") === "sub" ? -1 : 1;
  const [y, m, w, d] = [val("years"), val("months"), val("weeks"), val("days")];
  if ([y, m, w, d].some((x) => x < 0)) return { error: "Use positive numbers and pick Add or Subtract." };
  if (Math.abs(y) > 5000 || Math.abs(d) > 2_000_000) return { error: "That is too far to calculate. Use fewer than 5,000 years." };
  // Calendar units first (years and months), then weeks and days.
  let r = addMonths(start, sign * (y * 12 + m));
  r = addDays(r, sign * w * 7);
  const business = v.b("business");
  r = business ? addBusinessDays(r, sign * d, { weekend: new Set([0, 6]), holidays: new Set() }) : addDays(r, sign * d);
  const diff = dateDiff(start, r);
  const iw = isoWeek(r);
  const what = [y && `${y} year${y === 1 ? "" : "s"}`, m && `${m} month${m === 1 ? "" : "s"}`, w && `${w} week${w === 1 ? "" : "s"}`, d && `${d} ${business ? "business " : ""}day${d === 1 ? "" : "s"}`].filter(Boolean).join(", ") || "nothing";
  return {
    primary: { label: `${sign > 0 ? "Adding" : "Subtracting"} ${what}`, value: full(toUTCDate(r)), sub: `from ${full(toUTCDate(start))}` },
    items: [
      { label: "Date (ISO)", value: ymdToString(r) },
      { label: "Calendar days apart", value: `${diff.sign < 0 ? "−" : ""}${num(diff.totalDays, 0)}` },
      { label: "ISO week", value: `Week ${iw.week}, ${iw.year}` },
      { label: "Day of the year", value: `${dayOfYear(r)}` },
    ],
    notes: [
      business
        ? "Business days skip Saturdays and Sundays; the start date itself is not counted (Friday + 1 business day = Monday). For public holidays or other weekends, use the Working Days Calculator."
        : "Months are added on the calendar: 31 January + 1 month = 28 February (or 29 in a leap year), the last day that exists.",
    ],
  };
}

/** Add or subtract days, weeks, months, years or business days from a date. */
export default function AddSubtractDays() {
  return <CalculatorTool fields={FIELDS} compute={compute} columns={2} />;
}
