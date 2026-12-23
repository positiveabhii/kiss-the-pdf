"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { fuelLitres, KM_PER_MILE, LITRES_PER, type Efficiency } from "./practical";

const FIELDS: CalcField[] = [
  { key: "currency", label: msg("Currency"), kind: "currency" },
  { key: "distance", label: msg("Distance"), kind: "number", default: 350, min: 0, step: 1 },
  { key: "dunit", label: msg("Distance in"), kind: "segmented", default: "km", options: [{ value: "km", label: msg("Kilometres") }, { value: "mi", label: msg("Miles") }] },
  { key: "eff", label: msg("Fuel efficiency"), kind: "number", default: 15, min: 0, step: 0.1 },
  {
    key: "eunit",
    label: msg("Efficiency unit"),
    kind: "select",
    default: "kml",
    options: [
      { value: "kml", label: msg("km per litre (km/L)") },
      { value: "l100km", label: msg("litres per 100 km (L/100 km)") },
      { value: "mpg_us", label: msg("miles per US gallon (mpg)") },
      { value: "mpg_uk", label: msg("miles per UK gallon (mpg)") },
    ],
  },
  { key: "price", label: msg("Fuel price"), kind: "number", default: 103, min: 0, step: 0.01 },
  {
    key: "punit",
    label: msg("Price per"),
    kind: "segmented",
    default: "l",
    options: [
      { value: "l", label: msg("Litre") },
      { value: "gal_us", label: msg("US gallon") },
      { value: "gal_uk", label: msg("UK gallon") },
    ],
  },
  { key: "round", label: msg("Round trip (double the distance)"), kind: "toggle", default: false },
  { key: "people", label: msg("Split between"), kind: "number", default: 1, min: 1, step: 1, suffix: "people" },
];

function compute(v: CalcValues): CalcResult {
  const cur = v.s("currency");
  const miles = v.s("dunit") === "mi";
  const oneWay = v.n("distance");
  const distance = oneWay * (v.b("round") ? 2 : 1);
  const km = miles ? distance * KM_PER_MILE : distance;
  const eff = v.n("eff");
  const price = v.n("price");
  const people = Math.max(1, Math.floor(v.n("people") || 1));
  if (!(oneWay > 0)) return { error: msg("Enter the distance.") };
  if (!(eff > 0)) return { error: msg("Enter your vehicle's fuel efficiency.") };
  if (!(price >= 0)) return { error: msg("Enter the fuel price.") };
  const litres = fuelLitres(km, eff, v.s("eunit") as Efficiency);
  const perLitre = price / LITRES_PER[v.s("punit") as keyof typeof LITRES_PER];
  const cost = litres * perLitre;
  const unit = miles ? "mile" : "km";
  const fuelShown = v.s("punit") === "l" ? `${num(litres, 2)} L` : `${num(litres / LITRES_PER[v.s("punit") as keyof typeof LITRES_PER], 2)} gal (${num(litres, 1)} L)`;
  return {
    primary: { label: v.b("round") ? "Round-trip fuel cost" : "Fuel cost", value: money(cost, cur), sub: `${num(distance, 1)} ${miles ? "miles" : "km"} · ${fuelShown}` },
    items: [
      { label: msg("Fuel needed"), value: fuelShown },
      { label: `Cost per ${unit}`, value: money(cost / distance, cur) },
      ...(people > 1 ? [{ label: `Each of ${people} people pays`, value: money(cost / people, cur) }] : []),
      { label: `Cost per 100 ${miles ? "miles" : "km"}`, value: money((cost / distance) * 100, cur) },
      { label: msg("Efficiency in km/L"), value: num(km / litres, 2) },
      { label: msg("Efficiency in L/100 km"), value: num((litres / km) * 100, 2) },
    ],
    notes: ["Fuel used = distance ÷ efficiency (or distance × L/100 km ÷ 100); cost = fuel × price. Real consumption rises with traffic, air conditioning, load and speed, so add 10–15% for a cautious budget. US and UK gallons differ (3.785 L vs 4.546 L)."],
  };
}

export default function FuelCostCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} columns={2} />;
}
