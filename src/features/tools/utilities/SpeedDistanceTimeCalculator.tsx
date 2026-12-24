"use client";

import type { CalcField, CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { DIST_TO_METERS, SPEED_TO_MPS } from "@/features/tools/business/finance/extra-formulas";
import { MultiCalc, type CalcMode } from "./MultiCalc";
import type { Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

const n = (v: number) => num(v, 4);

const DIST_UNIT: CalcField = {
  key: "dUnit",
  label: msg("Distance unit"),
  kind: "select",
  default: "km",
  options: [
    { value: "km", label: msg("Kilometres (km)") },
    { value: "mi", label: msg("Miles (mi)") },
    { value: "m", label: msg("Metres (m)") },
    { value: "nmi", label: msg("Nautical miles (nmi)") },
  ],
};

const SPEED_UNIT: CalcField = {
  key: "sUnit",
  label: msg("Speed unit"),
  kind: "select",
  default: "kmh",
  options: [
    { value: "kmh", label: "km/h" },
    { value: "mph", label: "mph" },
    { value: "mps", label: "m/s" },
    { value: "knots", label: msg("knots") },
  ],
};

function fmtDuration(totalSec: number): string {
  const s = Math.round(totalSec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  return `${h}h ${m}m ${rem}s`;
}

function fmtPace(secPerUnit: number): string {
  if (!Number.isFinite(secPerUnit) || secPerUnit <= 0) return "—";
  const m = Math.floor(secPerUnit / 60);
  const s = Math.round(secPerUnit % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function speedCompute(v: CalcValues): CalcResult {
  const dist = v.n("dist");
  const dUnit = v.s("dUnit");
  const hrs = v.n("hours") || 0;
  const mins = v.n("minutes") || 0;
  const secs = v.n("seconds") || 0;
  const totalSec = hrs * 3600 + mins * 60 + secs;
  if (!(dist > 0)) return { error: msg("Distance must be positive.") };
  if (!(totalSec > 0)) return { error: msg("Elapsed time must be greater than 0.") };

  const meters = dist * DIST_TO_METERS[dUnit];
  const mps = meters / totalSec;
  const kmh = mps / SPEED_TO_MPS.kmh;
  const mph = mps / SPEED_TO_MPS.mph;
  const knots = mps / SPEED_TO_MPS.knots;

  return {
    primary: { label: msg("Average speed"), value: `${n(kmh)} km/h`, sub: `${n(mph)} mph · ${n(mps)} m/s` },
    items: [
      { label: msg("Kilometres per hour"), value: `${n(kmh)} km/h` },
      { label: msg("Miles per hour"), value: `${n(mph)} mph` },
      { label: msg("Metres per second"), value: `${n(mps)} m/s` },
      { label: msg("Knots"), value: `${n(knots)} kt` },
      { label: msg("Running pace (per km)"), value: `${fmtPace(totalSec / (meters / 1000))} /km` },
      { label: msg("Running pace (per mile)"), value: `${fmtPace(totalSec / (meters / 1609.344))} /mi` },
    ],
  };
}

function distanceCompute(v: CalcValues, t: Translate): CalcResult {
  const spd = v.n("speed");
  const sUnit = v.s("sUnit");
  const totalSec = (v.n("hours") || 0) * 3600 + (v.n("minutes") || 0) * 60 + (v.n("seconds") || 0);
  if (!(spd > 0)) return { error: msg("Speed must be positive.") };
  if (!(totalSec > 0)) return { error: msg("Time must be greater than 0.") };

  const meters = spd * SPEED_TO_MPS[sUnit] * totalSec;
  return {
    primary: { label: msg("Distance covered"), value: `${n(meters / 1000)} km`, sub: `${t("{count} miles", { count: n(meters / 1609.344) })} · ${n(meters)} m` },
    items: [
      { label: msg("Kilometres"), value: `${n(meters / 1000)} km` },
      { label: msg("Miles"), value: `${n(meters / 1609.344)} mi` },
      { label: msg("Metres"), value: `${num(meters, 1)} m` },
      { label: msg("Nautical miles"), value: `${n(meters / 1852)} nmi` },
    ],
  };
}

function timeCompute(v: CalcValues, t: Translate): CalcResult {
  const dist = v.n("dist");
  const dUnit = v.s("dUnit");
  const spd = v.n("speed");
  const sUnit = v.s("sUnit");
  if (!(dist > 0 && spd > 0)) return { error: msg("Distance and speed must both be positive.") };
  const meters = dist * DIST_TO_METERS[dUnit];
  const mps = spd * SPEED_TO_MPS[sUnit];
  const totalSec = meters / mps;
  return {
    primary: { label: msg("Travel time"), value: fmtDuration(totalSec), sub: t("{hours} hours ({minutes} minutes)", { hours: n(totalSec / 3600), minutes: n(totalSec / 60) }) },
    items: [
      { label: msg("Hours (decimal)"), value: `${n(totalSec / 3600)} hr` },
      { label: msg("Minutes (decimal)"), value: `${n(totalSec / 60)} min` },
      { label: msg("Total seconds"), value: num(totalSec, 1) },
    ],
  };
}

const MODES: CalcMode[] = [
  {
    id: "speed",
    label: msg("Solve for Speed"),
    fields: [
      { key: "dist", label: msg("Distance"), kind: "number", default: 120, min: 0.0001 },
      DIST_UNIT,
      { key: "hours", label: msg("Hours"), kind: "number", default: 1, min: 0, step: 1 },
      { key: "minutes", label: msg("Minutes"), kind: "number", default: 30, min: 0, max: 59, step: 1 },
      { key: "seconds", label: msg("Seconds"), kind: "number", default: 0, min: 0, max: 59, step: 1 },
    ],
    compute: speedCompute,
  },
  {
    id: "distance",
    label: msg("Solve for Distance"),
    fields: [
      { key: "speed", label: msg("Speed"), kind: "number", default: 80, min: 0.0001 },
      SPEED_UNIT,
      { key: "hours", label: msg("Hours"), kind: "number", default: 2, min: 0, step: 1 },
      { key: "minutes", label: msg("Minutes"), kind: "number", default: 15, min: 0, max: 59, step: 1 },
      { key: "seconds", label: msg("Seconds"), kind: "number", default: 0, min: 0, max: 59, step: 1 },
    ],
    compute: distanceCompute,
  },
  {
    id: "time",
    label: msg("Solve for Time"),
    fields: [
      { key: "dist", label: msg("Distance"), kind: "number", default: 42.195, min: 0.0001 },
      DIST_UNIT,
      { key: "speed", label: msg("Speed"), kind: "number", default: 12, min: 0.0001 },
      SPEED_UNIT,
    ],
    compute: timeCompute,
  },
];

export default function SpeedDistanceTimeCalculator({ mode }: { mode?: string }) {
  return <MultiCalc modes={MODES} initial={mode} columns={2} />;
}
