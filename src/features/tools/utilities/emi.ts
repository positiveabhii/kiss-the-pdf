/** Pure EMI math for the EMI calculator (no React dependency, so it can be unit-tested in Node). */

/** Maximum tenure for the given unit: 40 years, i.e. 480 months. */
export function tenureMax(unit: string): number {
  return unit === "months" ? 480 : 40;
}

/** Convert a tenure value to months for the given unit. */
export function tenureMonths(tenure: number, unit: string): number {
  return Math.round(unit === "years" ? tenure * 12 : tenure);
}

/** Monthly EMI for a reducing-balance loan: P·r·(1+r)^n / ((1+r)^n − 1). */
export function emi(principal: number, annualRatePct: number, months: number): number {
  const r = annualRatePct / 12 / 100;
  if (r === 0) return principal / months;
  const f = Math.pow(1 + r, months);
  return (principal * r * f) / (f - 1);
}
