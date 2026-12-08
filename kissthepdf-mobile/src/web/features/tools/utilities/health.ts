// Copied from kissthepdf-web/src/features/tools/utilities/health.ts by scripts/sync-from-web.mjs (source sha256 70965eef0b14).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Health calculators: BMI, BMR/TDEE (Mifflin–St Jeor), US Navy body fat,
 * ideal weight formulas and daily water. All inputs in metric (kg, cm);
 * components convert imperial input first. These are population estimates,
 * not medical advice.
 */

export const LB_KG = 0.45359237;
export const IN_CM = 2.54;

export const lbToKg = (lb: number) => lb * LB_KG;
export const kgToLb = (kg: number) => kg / LB_KG;
export const ftInToCm = (ft: number, inches: number) => (ft * 12 + inches) * IN_CM;
export const cmToFtIn = (cm: number): [number, number] => {
  const total = cm / IN_CM;
  let ft = Math.floor(total / 12);
  let inch = Math.round((total - ft * 12) * 10) / 10;
  if (inch >= 12) {
    ft += 1;
    inch -= 12;
  }
  return [ft, inch];
};

export type Sex = "male" | "female";

/* ---------------------------- BMI ---------------------------- */

export const bmi = (kg: number, cm: number) => kg / (cm / 100) ** 2;

export type BmiBand = { label: string; min: number; max: number };

/** WHO adult classification. */
export const WHO_BANDS: BmiBand[] = [
  { label: "Severely underweight", min: 0, max: 16 },
  { label: "Underweight", min: 16, max: 18.5 },
  { label: "Healthy weight", min: 18.5, max: 25 },
  { label: "Overweight", min: 25, max: 30 },
  { label: "Obesity class I", min: 30, max: 35 },
  { label: "Obesity class II", min: 35, max: 40 },
  { label: "Obesity class III", min: 40, max: Infinity },
];

/**
 * Lower cut-offs for South Asian and other Asian adults (WHO expert
 * consultation 2004; India's 2009 consensus guideline uses 23 and 25).
 */
export const ASIAN_BANDS: BmiBand[] = [
  { label: "Underweight", min: 0, max: 18.5 },
  { label: "Healthy weight", min: 18.5, max: 23 },
  { label: "Overweight", min: 23, max: 25 },
  { label: "Obesity", min: 25, max: Infinity },
];

export const bmiBand = (value: number, bands: BmiBand[]) => bands.find((b) => value >= b.min && value < b.max) ?? bands[bands.length - 1];

/** Weight range (kg) for a BMI range at a given height. */
export const weightForBmi = (b: number, cm: number) => b * (cm / 100) ** 2;

/* ---------------------------- Energy ---------------------------- */

/** Mifflin–St Jeor (1990): 10·kg + 6.25·cm − 5·age + 5 (men) or − 161 (women). */
export function bmrMifflin(sex: Sex, kg: number, cm: number, age: number): number {
  return 10 * kg + 6.25 * cm - 5 * age + (sex === "male" ? 5 : -161);
}

/** Katch–McArdle, for when body-fat percentage is known: 370 + 21.6 · lean mass (kg). */
export const bmrKatch = (kg: number, bodyFatPct: number) => 370 + 21.6 * kg * (1 - bodyFatPct / 100);

export const ACTIVITY = [
  { value: "1.2", label: "Sedentary (little or no exercise)" },
  { value: "1.375", label: "Light (exercise 1–3 days/week)" },
  { value: "1.55", label: "Moderate (exercise 3–5 days/week)" },
  { value: "1.725", label: "Active (hard exercise 6–7 days/week)" },
  { value: "1.9", label: "Very active (physical job or twice-daily training)" },
];

/* ---------------------------- Body fat ---------------------------- */

/**
 * US Navy circumference method (Hodgdon & Beckett), centimetre form:
 * men   495 / (1.0324 − 0.19077·log10(waist − neck) + 0.15456·log10(height)) − 450
 * women 495 / (1.29579 − 0.35004·log10(waist + hip − neck) + 0.22100·log10(height)) − 450
 */
export function navyBodyFat(sex: Sex, heightCm: number, neckCm: number, waistCm: number, hipCm = 0): number {
  if (sex === "male") {
    if (waistCm <= neckCm) throw new Error("Waist must be larger than neck for this formula.");
    return 495 / (1.0324 - 0.19077 * Math.log10(waistCm - neckCm) + 0.15456 * Math.log10(heightCm)) - 450;
  }
  if (!(hipCm > 0)) throw new Error("Enter your hip measurement (needed for women).");
  if (waistCm + hipCm <= neckCm) throw new Error("Waist plus hip must be larger than neck.");
  return 495 / (1.29579 - 0.35004 * Math.log10(waistCm + hipCm - neckCm) + 0.221 * Math.log10(heightCm)) - 450;
}

/** American Council on Exercise categories. */
export function bodyFatCategory(sex: Sex, pct: number): string {
  const t = sex === "male" ? [2, 6, 14, 18, 25] : [10, 14, 21, 25, 32];
  if (pct < t[0]) return "Below essential fat";
  if (pct < t[1]) return "Essential fat";
  if (pct < t[2]) return "Athletes";
  if (pct < t[3]) return "Fitness";
  if (pct < t[4]) return "Average";
  return "Obese";
}

/* ---------------------------- Ideal weight ---------------------------- */

/** Classic formulas: base kg at 5 ft plus kg per inch over 5 ft. */
export const IDEAL_FORMULAS: { id: string; name: string; year: number; male: [number, number]; female: [number, number] }[] = [
  { id: "robinson", name: "Robinson", year: 1983, male: [52, 1.9], female: [49, 1.7] },
  { id: "miller", name: "Miller", year: 1983, male: [56.2, 1.41], female: [53.1, 1.36] },
  { id: "devine", name: "Devine", year: 1974, male: [50, 2.3], female: [45.5, 2.3] },
  { id: "hamwi", name: "Hamwi", year: 1964, male: [48, 2.7], female: [45.5, 2.2] },
];

export function idealWeight(formula: (typeof IDEAL_FORMULAS)[number], sex: Sex, cm: number): number {
  const [base, perInch] = formula[sex];
  return base + perInch * (cm / IN_CM - 60);
}

/* ---------------------------- Water ---------------------------- */

/**
 * A practical daily drinking-water estimate: 35 ml per kg of body weight,
 * plus 0.5 L per hour of exercise, plus 0.5 L in hot weather, plus 0.7 L
 * when breastfeeding or 0.3 L when pregnant. A starting point only.
 */
export function waterLitres(kg: number, exerciseMinutes: number, hot: boolean, status: "none" | "pregnant" | "breastfeeding" = "none"): number {
  let ml = kg * 35 + (exerciseMinutes / 60) * 500 + (hot ? 500 : 0);
  if (status === "pregnant") ml += 300;
  if (status === "breastfeeding") ml += 700;
  return ml / 1000;
}
