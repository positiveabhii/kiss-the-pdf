import type { CalcField, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { ftInToCm, lbToKg } from "./health";
import { msg } from "@/i18n/msg";

/** Shared metric / imperial input fields for the health calculators. */
export const METRIC_BODY: CalcField[] = [
  { key: "kg", label: msg("Weight"), kind: "number", default: 70, min: 1, step: 0.1, suffix: "kg" },
  { key: "cm", label: msg("Height"), kind: "number", default: 170, min: 50, step: 0.5, suffix: "cm" },
];

export const IMPERIAL_BODY: CalcField[] = [
  { key: "lb", label: msg("Weight"), kind: "number", default: 154, min: 1, step: 0.5, suffix: "lb" },
  { key: "ft", label: msg("Height (feet)"), kind: "number", default: 5, min: 1, max: 8, step: 1, suffix: "ft" },
  { key: "in", label: msg("Height (inches)"), kind: "number", default: 7, min: 0, max: 11.9, step: 0.5, suffix: "in" },
];

export const SEX_FIELD: CalcField = {
  key: "sex",
  label: msg("Sex"),
  kind: "segmented",
  default: "male",
  options: [
    { value: "male", label: msg("Male") },
    { value: "female", label: msg("Female") },
  ],
};

/** Reads weight (kg) and height (cm) from either field set. */
export function readBody(v: CalcValues, imperial: boolean): { kg: number; cm: number } {
  if (imperial) {
    const ft = v.n("ft");
    const inch = Number.isFinite(v.n("in")) ? v.n("in") : 0;
    return { kg: lbToKg(v.n("lb")), cm: ftInToCm(ft, inch) };
  }
  return { kg: v.n("kg"), cm: v.n("cm") };
}

export function bodyError(kg: number, cm: number, needWeight = true): string | null {
  if (needWeight && !(kg > 0)) return msg("Enter your weight.");
  if (!(cm > 0)) return msg("Enter your height.");
  if (cm < 50 || cm > 272) return msg("Enter a height between 50 cm (1 ft 8 in) and 272 cm (8 ft 11 in).");
  if (needWeight && (kg < 2 || kg > 650)) return msg("Enter a weight between 2 kg and 650 kg.");
  return null;
}
