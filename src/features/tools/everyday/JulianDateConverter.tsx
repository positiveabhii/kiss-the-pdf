"use client";

import type { CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { MultiCalc, type CalcMode } from "@/features/tools/utilities/MultiCalc";
import { dateToJulian, julianToDate } from "./date-extra";

function toJulianCompute(v: CalcValues): CalcResult {
  const raw = v.s("date");
  const r = dateToJulian(raw);
  return {
    primary: {
      label: "Astronomical Julian Date (JD)",
      value: r.jd.toFixed(5),
      sub: `JDN: ${r.jdn} · MJD: ${r.mjd.toFixed(5)} · Ordinal: ${r.ordinal}`,
    },
    items: [
      { label: "Julian Day Number (noon JDN)", value: String(r.jdn) },
      { label: "Modified Julian Date (MJD)", value: r.mjd.toFixed(5) },
      { label: "ISO Ordinal date (YYYY-DDD)", value: r.ordinal },
      { label: "NASA Truncated JD (TJD)", value: (r.jd - 2440000.5).toFixed(5) },
    ],
    notes: ["Astronomical Julian Days start at 12:00 UTC (noon), whereas Modified Julian Date (MJD = JD − 2400000.5) starts at 00:00 UTC."],
  };
}

function fromJulianCompute(v: CalcValues): CalcResult {
  const jd = v.n("jd");
  const r = julianToDate(jd);
  return {
    primary: {
      label: `Calendar date for JD ${jd}`,
      value: r.isoDate,
      sub: `${r.weekday} · ${r.isoDateTime}`,
    },
    items: [
      { label: "Full UTC timestamp", value: r.isoDateTime },
      { label: "Weekday", value: r.weekday },
      { label: "Modified Julian Date (MJD)", value: r.mjd.toFixed(5) },
    ],
  };
}

const MODES: CalcMode[] = [
  {
    id: "to-jd",
    label: "Calendar Date → Julian",
    fields: [
      {
        key: "date",
        label: "UTC Date / Time (YYYY-MM-DD or YYYY-MM-DD HH:MM:SS)",
        kind: "text",
        default: "2026-12-11 12:00:00",
      },
    ],
    compute: toJulianCompute,
  },
  {
    id: "from-jd",
    label: "Julian Date → Calendar",
    fields: [{ key: "jd", label: "Julian Date (JD)", kind: "number", default: 2461386, step: 0.5 }],
    compute: fromJulianCompute,
  },
];

export default function JulianDateConverter({ mode }: { mode?: string }) {
  return <MultiCalc modes={MODES} initial={mode} />;
}
