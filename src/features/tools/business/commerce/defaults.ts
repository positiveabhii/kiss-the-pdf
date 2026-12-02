import { defaultCurrency } from "@/features/tools/kit/format";

/**
 * Realistic example values: rupee amounts for visitors whose locale points to
 * INR, smaller round numbers for everyone else. Tools load in the browser only.
 */
export function byCurrency(inr: number, other: number): number {
  return defaultCurrency() === "INR" ? inr : other;
}
