// Copied from kissthepdf-web/src/features/tools/utilities/body.ts by scripts/sync-from-web.mjs (source sha256 79a581a7860b).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import type { CalcField, CalcValues } from "@/kit/CalculatorTool";
import { ftInToCm, lbToKg } from "./health";

/** Shared metric / imperial input fields for the health calculators. */
export const METRIC_BODY: CalcField[] = [
  { key: "kg", label: "Weight", kind: "number", default: 70, min: 1, step: 0.1, suffix: "kg" },
  { key: "cm", label: "Height", kind: "number", default: 170, min: 50, step: 0.5, suffix: "cm" },
];

export const IMPERIAL_BODY: CalcField[] = [
  { key: "lb", label: "Weight", kind: "number", default: 154, min: 1, step: 0.5, suffix: "lb" },
  { key: "ft", label: "Height (feet)", kind: "number", default: 5, min: 1, max: 8, step: 1, suffix: "ft" },
  { key: "in", label: "Height (inches)", kind: "number", default: 7, min: 0, max: 11.9, step: 0.5, suffix: "in" },
];

export const SEX_FIELD: CalcField = {
  key: "sex",
  label: "Sex",
  kind: "segmented",
  default: "male",
  options: [
    { value: "male", label: "Male" },
    { value: "female", label: "Female" },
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
  if (needWeight && !(kg > 0)) return "Enter your weight.";
  if (!(cm > 0)) return "Enter your height.";
  if (cm < 50 || cm > 272) return "Enter a height between 50 cm (1 ft 8 in) and 272 cm (8 ft 11 in).";
  if (needWeight && (kg < 2 || kg > 650)) return "Enter a weight between 2 kg and 650 kg.";
  return null;
}
