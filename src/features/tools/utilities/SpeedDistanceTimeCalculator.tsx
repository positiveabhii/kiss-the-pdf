"use client";

import type { CalcField, CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { DIST_TO_METERS, SPEED_TO_MPS } from "@/features/tools/business/finance/extra-formulas";
import { MultiCalc, type CalcMode } from "./MultiCalc";

const n = (v: number) => num(v, 4);

const DIST_UNIT: CalcField = {
  key: "dUnit",
  label: "Distance unit",
  kind: "select",
  default: "km",
  options: [
    { value: "km", label: "Kilometres (km)" },
    { value: "mi", label: "Miles (mi)" },
    { value: "m", label: "Metres (m)" },
    { value: "nmi", label: "Nautical miles (nmi)" },
  ],
};

const SPEED_UNIT: CalcField = {
  key: "sUnit",
  label: "Speed unit",
  kind: "select",
  default: "kmh",
  options: [
    { value: "kmh", label: "km/h" },
    { value: "mph", label: "mph" },
    { value: "mps", label: "m/s" },
    { value: "knots", label: "knots" },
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
  if (!(dist > 0)) return { error: "Distance must be positive." };
  if (!(totalSec > 0)) return { error: "Elapsed time must be greater than 0." };

  const meters = dist * DIST_TO_METERS[dUnit];
  const mps = meters / totalSec;
  const kmh = mps / SPEED_TO_MPS.kmh;
  const mph = mps / SPEED_TO_MPS.mph;
  const knots = mps / SPEED_TO_MPS.knots;

  return {
    primary: { label: "Average speed", value: `${n(kmh)} km/h`, sub: `${n(mph)} mph · ${n(mps)} m/s` },
    items: [
      { label: "Kilometres per hour", value: `${n(kmh)} km/h` },
      { label: "Miles per hour", value: `${n(mph)} mph` },
      { label: "Metres per second", value: `${n(mps)} m/s` },
      { label: "Knots", value: `${n(knots)} kt` },
      { label: "Running pace (per km)", value: `${fmtPace(totalSec / (meters / 1000))} /km` },
      { label: "Running pace (per mile)", value: `${fmtPace(totalSec / (meters / 1609.344))} /mi` },
    ],
  };
}

function distanceCompute(v: CalcValues): CalcResult {
  const spd = v.n("speed");
  const sUnit = v.s("sUnit");
  const totalSec = (v.n("hours") || 0) * 3600 + (v.n("minutes") || 0) * 60 + (v.n("seconds") || 0);
  if (!(spd > 0)) return { error: "Speed must be positive." };
  if (!(totalSec > 0)) return { error: "Time must be greater than 0." };

  const meters = spd * SPEED_TO_MPS[sUnit] * totalSec;
  return {
    primary: { label: "Distance covered", value: `${n(meters / 1000)} km`, sub: `${n(meters / 1609.344)} miles · ${n(meters)} m` },
    items: [
      { label: "Kilometres", value: `${n(meters / 1000)} km` },
      { label: "Miles", value: `${n(meters / 1609.344)} mi` },
      { label: "Metres", value: `${num(meters, 1)} m` },
      { label: "Nautical miles", value: `${n(meters / 1852)} nmi` },
    ],
  };
}

function timeCompute(v: CalcValues): CalcResult {
  const dist = v.n("dist");
  const dUnit = v.s("dUnit");
  const spd = v.n("speed");
  const sUnit = v.s("sUnit");
  if (!(dist > 0 && spd > 0)) return { error: "Distance and speed must both be positive." };
  const meters = dist * DIST_TO_METERS[dUnit];
  const mps = spd * SPEED_TO_MPS[sUnit];
  const totalSec = meters / mps;
  return {
    primary: { label: "Travel time", value: fmtDuration(totalSec), sub: `${n(totalSec / 3600)} hours (${n(totalSec / 60)} minutes)` },
    items: [
      { label: "Hours (decimal)", value: `${n(totalSec / 3600)} hr` },
      { label: "Minutes (decimal)", value: `${n(totalSec / 60)} min` },
      { label: "Total seconds", value: num(totalSec, 1) },
    ],
  };
}

const MODES: CalcMode[] = [
  {
    id: "speed",
    label: "Solve for Speed",
    fields: [
      { key: "dist", label: "Distance", kind: "number", default: 120, min: 0.0001 },
      DIST_UNIT,
      { key: "hours", label: "Hours", kind: "number", default: 1, min: 0, step: 1 },
      { key: "minutes", label: "Minutes", kind: "number", default: 30, min: 0, max: 59, step: 1 },
      { key: "seconds", label: "Seconds", kind: "number", default: 0, min: 0, max: 59, step: 1 },
    ],
    compute: speedCompute,
  },
  {
    id: "distance",
    label: "Solve for Distance",
    fields: [
      { key: "speed", label: "Speed", kind: "number", default: 80, min: 0.0001 },
      SPEED_UNIT,
      { key: "hours", label: "Hours", kind: "number", default: 2, min: 0, step: 1 },
      { key: "minutes", label: "Minutes", kind: "number", default: 15, min: 0, max: 59, step: 1 },
      { key: "seconds", label: "Seconds", kind: "number", default: 0, min: 0, max: 59, step: 1 },
    ],
    compute: distanceCompute,
  },
  {
    id: "time",
    label: "Solve for Time",
    fields: [
      { key: "dist", label: "Distance", kind: "number", default: 42.195, min: 0.0001 },
      DIST_UNIT,
      { key: "speed", label: "Speed", kind: "number", default: 12, min: 0.0001 },
      SPEED_UNIT,
    ],
    compute: timeCompute,
  },
];

export default function SpeedDistanceTimeCalculator({ mode }: { mode?: string }) {
  return <MultiCalc modes={MODES} initial={mode} columns={2} />;
}
