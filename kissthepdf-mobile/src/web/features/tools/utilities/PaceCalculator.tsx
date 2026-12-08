// Copied from kissthepdf-web/src/features/tools/utilities/PaceCalculator.tsx by scripts/sync-from-web.mjs (source sha256 4ad883e374ca).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import type { CalcField, CalcResult, CalcValues } from "@/kit/CalculatorTool";
import { num } from "@/kit/format";
import { MultiCalc, type CalcMode } from "@/kit/MultiCalc";
import { clock, KM_PER_MILE, parseDuration, RACES, splits } from "./practical";

const UNIT: CalcField = { key: "unit", label: "Units", kind: "segmented", default: "km", options: [{ value: "km", label: "Kilometres" }, { value: "mi", label: "Miles" }] };
const RACE: CalcField = { key: "race", label: "Distance", kind: "select", default: "10", options: RACES.map((r) => ({ value: r.value, label: r.label })) };
const CUSTOM: CalcField = { key: "custom", label: "Custom distance (if chosen)", kind: "number", default: 8, min: 0, step: 0.1, hint: "In the units chosen above." };

/** Distance in the chosen unit (km or mi). */
function distanceOf(v: CalcValues): number {
  const race = v.s("race");
  const mi = v.s("unit") === "mi";
  if (race === "custom") return v.n("custom");
  const km = Number(race);
  return mi ? km / KM_PER_MILE : km;
}

function result(distance: number, seconds: number, mi: boolean): CalcResult {
  const u = mi ? "mi" : "km";
  const pace = seconds / distance;
  const speed = distance / (seconds / 3600);
  const other = mi ? pace / KM_PER_MILE : pace * KM_PER_MILE;
  const sp = splits(distance, seconds);
  return {
    primary: { label: "Pace", value: `${clock(pace)} /${u}`, sub: `${num(distance, 3)} ${u} in ${clock(seconds)}` },
    items: [
      { label: "Finish time", value: clock(seconds) },
      { label: `Pace per ${mi ? "km" : "mile"}`, value: `${clock(other)} /${mi ? "km" : "mi"}` },
      { label: "Speed", value: `${num(speed, 2)} ${mi ? "mph" : "km/h"}`, hint: mi ? `${num(speed * KM_PER_MILE, 2)} km/h` : `${num(speed / KM_PER_MILE, 2)} mph` },
      { label: "400 m lap", value: clock(((mi ? pace / KM_PER_MILE : pace) * 0.4), 1) },
    ],
    table: sp.length <= 120 ? { caption: `Splits per ${u}`, columns: [`Distance (${u})`, "Elapsed time"], rows: sp.map((s) => [num(s.at, 3), clock(s.time)]), csvName: "pace-splits.csv" } : undefined,
    notes: ["Even splits assume a steady pace. For races, many runners aim for even or slightly faster second-half splits."],
  };
}

function paceCompute(v: CalcValues): CalcResult {
  const d = distanceOf(v);
  const t = parseDuration(v.s("time"));
  if (!(d > 0)) return { error: "Enter a distance." };
  if (!(t > 0)) return { error: "Enter a time like 52:30 or 1:45:00 (h:mm:ss)." };
  return result(d, t, v.s("unit") === "mi");
}

function timeCompute(v: CalcValues): CalcResult {
  const d = distanceOf(v);
  const p = parseDuration(v.s("pace"));
  if (!(d > 0)) return { error: "Enter a distance." };
  if (!(p > 0)) return { error: "Enter a pace like 5:30 (min:sec per km or mile)." };
  const r = result(d, p * d, v.s("unit") === "mi");
  r.primary = { label: "Finish time", value: clock(p * d), sub: `${num(d, 3)} ${v.s("unit")} at ${clock(p)} /${v.s("unit")}` };
  return r;
}

function distanceCompute(v: CalcValues): CalcResult {
  const t = parseDuration(v.s("time"));
  const p = parseDuration(v.s("pace"));
  if (!(t > 0)) return { error: "Enter a time like 45:00." };
  if (!(p > 0)) return { error: "Enter a pace like 6:00." };
  const d = t / p;
  const r = result(d, t, v.s("unit") === "mi");
  r.primary = { label: "Distance", value: `${num(d, 2)} ${v.s("unit")}`, sub: `${clock(t)} at ${clock(p)} /${v.s("unit")}` };
  return r;
}

const TIME: CalcField = { key: "time", label: "Time (h:mm:ss)", kind: "text", default: "52:30", placeholder: "e.g. 25:00 or 1:52:00" };
const PACE: CalcField = { key: "pace", label: "Pace (min:sec per km or mile)", kind: "text", default: "5:15", placeholder: "e.g. 5:30" };

const MODES: CalcMode[] = [
  { id: "pace", label: "Find pace", fields: [UNIT, RACE, CUSTOM, TIME], compute: paceCompute },
  { id: "time", label: "Find finish time", fields: [UNIT, RACE, CUSTOM, PACE], compute: timeCompute },
  { id: "distance", label: "Find distance", fields: [UNIT, { ...TIME, default: "45:00" }, PACE], compute: distanceCompute },
];

export default function PaceCalculator() {
  return <MultiCalc modes={MODES} />;
}
