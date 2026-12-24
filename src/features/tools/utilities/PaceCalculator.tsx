"use client";

import type { CalcField, CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { MultiCalc, type CalcMode } from "./MultiCalc";
import { clock, KM_PER_MILE, parseDuration, RACES, splits } from "./practical";
import type { Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

const UNIT: CalcField = { key: "unit", label: msg("Units"), kind: "segmented", default: "km", options: [{ value: "km", label: msg("Kilometres") }, { value: "mi", label: msg("Miles") }] };
const RACE: CalcField = { key: "race", label: msg("Distance"), kind: "select", default: "10", options: RACES.map((r) => ({ value: r.value, label: r.label })) };
const CUSTOM: CalcField = { key: "custom", label: msg("Custom distance (if chosen)"), kind: "number", default: 8, min: 0, step: 0.1, hint: msg("In the units chosen above.") };

/** Distance in the chosen unit (km or mi). */
function distanceOf(v: CalcValues): number {
  const race = v.s("race");
  const mi = v.s("unit") === "mi";
  if (race === "custom") return v.n("custom");
  const km = Number(race);
  return mi ? km / KM_PER_MILE : km;
}

function result(distance: number, seconds: number, mi: boolean, t: Translate): CalcResult {
  const u = mi ? "mi" : "km";
  const pace = seconds / distance;
  const speed = distance / (seconds / 3600);
  const other = mi ? pace / KM_PER_MILE : pace * KM_PER_MILE;
  const sp = splits(distance, seconds);
  return {
    primary: { label: msg("Pace"), value: `${clock(pace)} /${u}`, sub: t("{distance} in {time}", { distance: `${num(distance, 3)} ${u}`, time: clock(seconds) }) },
    items: [
      { label: msg("Finish time"), value: clock(seconds) },
      { label: mi ? msg("Pace per km") : msg("Pace per mile"), value: `${clock(other)} /${mi ? "km" : "mi"}` },
      { label: msg("Speed"), value: `${num(speed, 2)} ${mi ? "mph" : "km/h"}`, hint: mi ? `${num(speed * KM_PER_MILE, 2)} km/h` : `${num(speed / KM_PER_MILE, 2)} mph` },
      { label: msg("400 m lap"), value: clock(((mi ? pace / KM_PER_MILE : pace) * 0.4), 1) },
    ],
    table: sp.length <= 120 ? { caption: t("Splits per {unit}", { unit: u }), columns: [t("Distance ({unit})", { unit: u }), msg("Elapsed time")], rows: sp.map((s) => [num(s.at, 3), clock(s.time)]), csvName: "pace-splits.csv" } : undefined,
    notes: [msg("Even splits assume a steady pace. For races, many runners aim for even or slightly faster second-half splits.")],
  };
}

function paceCompute(v: CalcValues, t: Translate): CalcResult {
  const d = distanceOf(v);
  const time = parseDuration(v.s("time"));
  if (!(d > 0)) return { error: msg("Enter a distance.") };
  if (!(time > 0)) return { error: msg("Enter a time like 52:30 or 1:45:00 (h:mm:ss).") };
  return result(d, time, v.s("unit") === "mi", t);
}

function timeCompute(v: CalcValues, t: Translate): CalcResult {
  const d = distanceOf(v);
  const p = parseDuration(v.s("pace"));
  if (!(d > 0)) return { error: msg("Enter a distance.") };
  if (!(p > 0)) return { error: msg("Enter a pace like 5:30 (min:sec per km or mile).") };
  const r = result(d, p * d, v.s("unit") === "mi", t);
  r.primary = { label: msg("Finish time"), value: clock(p * d), sub: t("{distance} at {pace}", { distance: `${num(d, 3)} ${v.s("unit")}`, pace: `${clock(p)} /${v.s("unit")}` }) };
  return r;
}

function distanceCompute(v: CalcValues, t: Translate): CalcResult {
  const time = parseDuration(v.s("time"));
  const p = parseDuration(v.s("pace"));
  if (!(time > 0)) return { error: msg("Enter a time like 45:00.") };
  if (!(p > 0)) return { error: msg("Enter a pace like 6:00.") };
  const d = time / p;
  const r = result(d, time, v.s("unit") === "mi", t);
  r.primary = { label: msg("Distance"), value: `${num(d, 2)} ${v.s("unit")}`, sub: t("{time} at {pace}", { time: clock(time), pace: `${clock(p)} /${v.s("unit")}` }) };
  return r;
}

const TIME: CalcField = { key: "time", label: msg("Time (h:mm:ss)"), kind: "text", default: "52:30", placeholder: msg("e.g. 25:00 or 1:52:00") };
const PACE: CalcField = { key: "pace", label: msg("Pace (min:sec per km or mile)"), kind: "text", default: "5:15", placeholder: "e.g. 5:30" };

const MODES: CalcMode[] = [
  { id: "pace", label: msg("Find pace"), fields: [UNIT, RACE, CUSTOM, TIME], compute: paceCompute },
  { id: "time", label: msg("Find finish time"), fields: [UNIT, RACE, CUSTOM, PACE], compute: timeCompute },
  { id: "distance", label: msg("Find distance"), fields: [UNIT, { ...TIME, default: "45:00" }, PACE], compute: distanceCompute },
];

export default function PaceCalculator() {
  return <MultiCalc modes={MODES} />;
}
