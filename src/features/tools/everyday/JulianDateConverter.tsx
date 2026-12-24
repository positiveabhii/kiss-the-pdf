"use client";

import type { CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { MultiCalc, type CalcMode } from "@/features/tools/utilities/MultiCalc";
import { dateToJulian, julianToDate } from "./date-extra";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

function toJulianCompute(v: CalcValues): CalcResult {
  const raw = v.s("date");
  const r = dateToJulian(raw);
  return {
    primary: {
      label: msg("Astronomical Julian Date (JD)"),
      value: r.jd.toFixed(5),
      sub: `JDN: ${r.jdn} · MJD: ${r.mjd.toFixed(5)} · Ordinal: ${r.ordinal}`,
    },
    items: [
      { label: msg("Julian Day Number (noon JDN)"), value: String(r.jdn) },
      { label: msg("Modified Julian Date (MJD)"), value: r.mjd.toFixed(5) },
      { label: msg("ISO Ordinal date (YYYY-DDD)"), value: r.ordinal },
      { label: msg("NASA Truncated JD (TJD)"), value: (r.jd - 2440000.5).toFixed(5) },
    ],
    notes: [msg("Astronomical Julian Days start at 12:00 UTC (noon), whereas Modified Julian Date (MJD = JD − 2400000.5) starts at 00:00 UTC.")],
  };
}

function fromJulianCompute(v: CalcValues, t: Translate): CalcResult {
  const jd = v.n("jd");
  const r = julianToDate(jd);
  return {
    primary: {
      label: t("Calendar date for JD {jd}", { jd: String(jd) }),
      value: r.isoDate,
      sub: `${r.weekday} · ${r.isoDateTime}`,
    },
    items: [
      { label: msg("Full UTC timestamp"), value: r.isoDateTime },
      { label: msg("Weekday"), value: r.weekday },
      { label: msg("Modified Julian Date (MJD)"), value: r.mjd.toFixed(5) },
    ],
  };
}

const MODES: (Omit<CalcMode, "compute"> & { compute: (v: CalcValues, t: Translate) => CalcResult })[] = [
  {
    id: "to-jd",
    label: msg("Calendar Date → Julian"),
    fields: [
      {
        key: "date",
        label: msg("UTC Date / Time (YYYY-MM-DD or YYYY-MM-DD HH:MM:SS)"),
        kind: "text",
        default: "2026-12-11 12:00:00",
      },
    ],
    compute: toJulianCompute,
  },
  {
    id: "from-jd",
    label: msg("Julian Date → Calendar"),
    fields: [{ key: "jd", label: msg("Julian Date (JD)"), kind: "number", default: 2461386, step: 0.5 }],
    compute: fromJulianCompute,
  },
];

export default function JulianDateConverter({ mode }: { mode?: string }) {
  const t = useT();
  return <MultiCalc modes={MODES.map((m) => ({ ...m, compute: (v: CalcValues) => m.compute(v, t) }))} initial={mode} />;
}
