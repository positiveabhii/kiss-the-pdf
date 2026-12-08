// Copied from kissthepdf-web/src/features/tools/utilities/grades.ts by scripts/sync-from-web.mjs (source sha256 cd988247bd8c).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Grades: CGPA ⇄ percentage, credit-weighted GPA, and "what do I need on
 * the final".
 */

/** CGPA → percentage with a multiplier (CBSE: × 9.5). */
export function cgpaToPercent(cgpa: number, multiplier: number, scale: number): number {
  if (!(cgpa >= 0) || cgpa > scale) throw new Error(`Enter a CGPA between 0 and ${scale}.`);
  return cgpa * multiplier;
}

export function percentToCgpa(percent: number, multiplier: number, scale: number): number {
  if (!(percent >= 0) || percent > 100) throw new Error("Enter a percentage between 0 and 100.");
  return Math.min(scale, percent / multiplier);
}

/** Common conversion rules. Universities publish their own; check yours. */
export const CGPA_PRESETS = [
  { value: "cbse", label: "CBSE (10-point): × 9.5", multiplier: 9.5, scale: 10 },
  { value: "x10", label: "Simple 10-point: × 10", multiplier: 10, scale: 10 },
  { value: "vtu", label: "VTU and some universities: (CGPA − 0.75) × 10", multiplier: NaN, scale: 10 },
  { value: "gpa4", label: "4-point GPA: × 25 (linear)", multiplier: 25, scale: 4 },
  { value: "custom", label: "Custom multiplier", multiplier: NaN, scale: 10 },
];

export const vtuPercent = (cgpa: number) => (cgpa - 0.75) * 10;

/** Letter grades on a 4.0 scale (the most common US mapping). */
export const US_GRADES: { value: string; label: string; points: number }[] = [
  { value: "A+", label: "A+ (4.0)", points: 4 },
  { value: "A", label: "A (4.0)", points: 4 },
  { value: "A-", label: "A− (3.7)", points: 3.7 },
  { value: "B+", label: "B+ (3.3)", points: 3.3 },
  { value: "B", label: "B (3.0)", points: 3 },
  { value: "B-", label: "B− (2.7)", points: 2.7 },
  { value: "C+", label: "C+ (2.3)", points: 2.3 },
  { value: "C", label: "C (2.0)", points: 2 },
  { value: "C-", label: "C− (1.7)", points: 1.7 },
  { value: "D+", label: "D+ (1.3)", points: 1.3 },
  { value: "D", label: "D (1.0)", points: 1 },
  { value: "D-", label: "D− (0.7)", points: 0.7 },
  { value: "F", label: "F (0.0)", points: 0 },
];

/** UGC choice-based credit system letter grades (10-point). */
export const UGC_GRADES: { value: string; label: string; points: number }[] = [
  { value: "O", label: "O – Outstanding (10)", points: 10 },
  { value: "A+", label: "A+ – Excellent (9)", points: 9 },
  { value: "A", label: "A – Very good (8)", points: 8 },
  { value: "B+", label: "B+ – Good (7)", points: 7 },
  { value: "B", label: "B – Above average (6)", points: 6 },
  { value: "C", label: "C – Average (5)", points: 5 },
  { value: "P", label: "P – Pass (4)", points: 4 },
  { value: "F", label: "F – Fail (0)", points: 0 },
];

export type Course = { credits: number; points: number };

export function gpa(courses: Course[]): { gpa: number; credits: number; qualityPoints: number } {
  const valid = courses.filter((c) => Number.isFinite(c.credits) && c.credits > 0 && Number.isFinite(c.points));
  const credits = valid.reduce((s, c) => s + c.credits, 0);
  if (!credits) throw new Error("Add at least one course with credits above zero.");
  const qualityPoints = valid.reduce((s, c) => s + c.credits * c.points, 0);
  return { gpa: qualityPoints / credits, credits, qualityPoints };
}

/** Combine a previous CGPA with this term's courses. */
export function cumulative(prevCgpa: number, prevCredits: number, term: { qualityPoints: number; credits: number }): number {
  const credits = prevCredits + term.credits;
  return (prevCgpa * prevCredits + term.qualityPoints) / credits;
}

/** Score needed on the final: (target − current × (1 − w)) / w. */
export function neededOnFinal(currentPct: number, targetPct: number, finalWeightPct: number): number {
  const w = finalWeightPct / 100;
  if (!(w > 0) || w > 1) throw new Error("The final's weight must be between 0% and 100%.");
  return (targetPct - currentPct * (1 - w)) / w;
}

/** A common US letter scale (plus/minus at 7/3 boundaries). */
export function letterGrade(pct: number): string {
  const cut: [number, string][] = [
    [97, "A+"],
    [93, "A"],
    [90, "A−"],
    [87, "B+"],
    [83, "B"],
    [80, "B−"],
    [77, "C+"],
    [73, "C"],
    [70, "C−"],
    [67, "D+"],
    [63, "D"],
    [60, "D−"],
  ];
  return cut.find(([c]) => pct >= c)?.[1] ?? "F";
}
