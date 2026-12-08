// Copied from kissthepdf-web/src/features/tools/business/commerce/defaults.ts by scripts/sync-from-web.mjs (source sha256 e553dd6d9123).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { defaultCurrency } from "@/kit/format";

/**
 * Realistic example values: rupee amounts for visitors whose locale points to
 * INR, smaller round numbers for everyone else. Tools load in the browser only.
 */
export function byCurrency(inr: number, other: number): number {
  return defaultCurrency() === "INR" ? inr : other;
}
