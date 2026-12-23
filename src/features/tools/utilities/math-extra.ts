/**
 * Pure math & geometry algorithms for the Utilities math tools:
 * Z-scores & normal CDF, independent probability, permutations & combinations (BigInt),
 * matrices (add/sub/mul/transpose/determinant/inverse), 2x2/3x3 linear systems,
 * 2D/3D geometry, scientific notation, significant figures, rounding modes,
 * Fibonacci (BigInt), percent error, prime range sieve and simplified radicals.
 */
import { msg } from "@/i18n/msg";
import { UserError } from "./user-error";

const ZERO = BigInt(0);
const ONE = BigInt(1);

/* ------------------------------------------------------------------ */
/* Normal Distribution & Z-Score                                        */
/* ------------------------------------------------------------------ */

/** Standard normal PDF φ(z). */
export function normalPdf(z: number): number {
  return Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
}

/** Standard normal CDF Φ(z) using Abramowitz & Stegun 7.1.26 (error < 1.5e-7). */
export function normalCdf(z: number): number {
  if (!Number.isFinite(z)) return z > 0 ? 1 : 0;
  const sign = z < 0 ? -1 : 1;
  const x = Math.abs(z) / Math.SQRT2;
  const p = 0.3275911;
  const t = 1 / (1 + p * x);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
      t) *
      Math.exp(-x * x);
  return 0.5 * (1 + sign * y);
}

/** Inverse standard normal CDF Φ⁻¹(p) via Acklam's rational approximation. */
export function normalInv(p: number): number {
  if (!(p > 0 && p < 1)) throw new Error(msg("Probability p must be strictly between 0 and 1."));
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const pLow = 0.02425;
  const pHigh = 1 - pLow;

  if (p < pLow) {
    const q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  if (p <= pHigh) {
    const q = p - 0.5;
    const r = q * q;
    return ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }
  const q = Math.sqrt(-2 * Math.log(1 - p));
  return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
}

/* ------------------------------------------------------------------ */
/* Probability                                                          */
/* ------------------------------------------------------------------ */

export function independentEvents(pA: number, pB: number) {
  if (pA < 0 || pA > 1 || pB < 0 || pB > 1) throw new Error(msg("Probabilities must be between 0 and 1 (or 0% and 100%)."));
  const notA = 1 - pA;
  const notB = 1 - pB;
  const both = pA * pB;
  const either = pA + pB - both;
  const neither = notA * notB;
  const exactlyOne = pA * notB + notA * pB;
  return { notA, notB, both, either, neither, exactlyOne };
}

/* ------------------------------------------------------------------ */
/* Permutations & Combinations (BigInt)                                 */
/* ------------------------------------------------------------------ */

export function npr(n: number, r: number, withRepetition = false): bigint {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0) throw new Error(msg("n and r must be non-negative whole numbers."));
  if (n > 2000) throw new Error(msg("Keep n at 2,000 or less."));
  if (withRepetition) return BigInt(n) ** BigInt(r);
  if (r > n) return ZERO;
  let res = ONE;
  for (let i = 0; i < r; i++) res *= BigInt(n - i);
  return res;
}

export function ncr(n: number, r: number, withRepetition = false): bigint {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0) throw new Error(msg("n and r must be non-negative whole numbers."));
  if (withRepetition) {
    if (n === 0) return r === 0 ? ONE : ZERO;
    return ncr(n + r - 1, r, false);
  }
  if (n > 2000) throw new Error(msg("Keep n at 2,000 or less."));
  if (r > n) return ZERO;
  const k = Math.min(r, n - r);
  let res = ONE;
  for (let i = 1; i <= k; i++) res = (res * BigInt(n - k + i)) / BigInt(i);
  return res;
}

/* ------------------------------------------------------------------ */
/* Matrices & Linear Systems                                            */
/* ------------------------------------------------------------------ */

export type Matrix = number[][];

export function parseMatrix(text: string): Matrix {
  const rows = text
    .trim()
    .split(/\r?\n|;/)
    .map((r) => r.trim())
    .filter(Boolean)
    .map((r) =>
      r
        .split(/[\s,]+/)
        .filter(Boolean)
        .map((c) => {
          const v = Number(c);
          if (!Number.isFinite(v)) throw new UserError(msg('"{input}" is not a valid number.'), { input: c });
          return v;
        })
    );
  if (!rows.length) throw new Error(msg("Enter at least one row of numbers."));
  const cols = rows[0].length;
  if (!cols || rows.some((r) => r.length !== cols)) throw new Error(msg("Every row in a matrix must have the same number of columns."));
  if (rows.length > 8 || cols > 8) throw new Error(msg("Matrices up to 8×8 are supported."));
  return rows;
}

export function matrixTranspose(m: Matrix): Matrix {
  const rows = m.length;
  const cols = m[0].length;
  return Array.from({ length: cols }, (_, c) => Array.from({ length: rows }, (_, r) => m[r][c]));
}

export function matrixAdd(a: Matrix, b: Matrix, sign: 1 | -1 = 1): Matrix {
  if (a.length !== b.length || a[0].length !== b[0].length) {
    throw new UserError(msg("Matrices must be the same size ({a} vs {b})."), { a: `${a.length}×${a[0].length}`, b: `${b.length}×${b[0].length}` });
  }
  return a.map((row, r) => row.map((v, c) => v + sign * b[r][c]));
}

export function matrixMultiply(a: Matrix, b: Matrix): Matrix {
  if (a[0].length !== b.length) {
    throw new UserError(msg("Columns of A ({columns}) must match rows of B ({rows})."), { columns: a[0].length, rows: b.length });
  }
  return a.map((row) =>
    Array.from({ length: b[0].length }, (_, c) => row.reduce((sum, v, k) => sum + v * b[k][c], 0))
  );
}

/** Gauss-Jordan elimination returning determinant and (when invertible) inverse. */
export function matrixEliminate(m: Matrix): { determinant: number; inverse: Matrix | null } {
  const n = m.length;
  if (m[0].length !== n) throw new UserError(msg("Matrix must be square (got {size})."), { size: `${n}×${m[0].length}` });
  const aug = m.map((row, r) => [
    ...row.map((v) => v),
    ...Array.from({ length: n }, (_, c) => (r === c ? 1 : 0)),
  ]);
  let det = 1;
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(aug[r][col]) > Math.abs(aug[pivot][col])) pivot = r;
    }
    if (Math.abs(aug[pivot][col]) < 1e-12) {
      return { determinant: 0, inverse: null };
    }
    if (pivot !== col) {
      [aug[col], aug[pivot]] = [aug[pivot], aug[col]];
      det = -det;
    }
    const pv = aug[col][col];
    det *= pv;
    for (let c = 0; c < 2 * n; c++) aug[col][c] /= pv;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = aug[r][col];
      if (factor === 0) continue;
      for (let c = 0; c < 2 * n; c++) aug[r][c] -= factor * aug[col][c];
    }
  }
  const inverse = aug.map((row) => row.slice(n).map((v) => (Math.abs(v) < 1e-12 ? 0 : v)));
  return { determinant: Math.abs(det) < 1e-12 ? 0 : det, inverse };
}

export function solveLinear2x2(a1: number, b1: number, c1: number, a2: number, b2: number, c2: number) {
  const d = a1 * b2 - a2 * b1;
  const dx = c1 * b2 - c2 * b1;
  const dy = a1 * c2 - a2 * c1;
  if (Math.abs(d) < 1e-12) {
    if (Math.abs(dx) < 1e-12 && Math.abs(dy) < 1e-12) return { status: "infinite" as const, d, dx, dy };
    return { status: "none" as const, d, dx, dy };
  }
  return { status: "unique" as const, x: dx / d, y: dy / d, d, dx, dy };
}

export function solveLinear3x3(rows: [number, number, number, number][]) {
  const coeffs = rows.map((r) => r.slice(0, 3));
  const { determinant, inverse } = matrixEliminate(coeffs);
  if (!inverse) return { status: "singular" as const, determinant };
  const rhs = rows.map((r) => r[3]);
  const [x, y, z] = [0, 1, 2].map((i) => inverse[i][0] * rhs[0] + inverse[i][1] * rhs[1] + inverse[i][2] * rhs[2]);
  return { status: "unique" as const, determinant, x, y, z };
}

/* ------------------------------------------------------------------ */
/* Geometry (2D & 3D)                                                   */
/* ------------------------------------------------------------------ */

export function circleFromRadius(r: number) {
  if (!(r > 0)) throw new Error(msg("Radius must be greater than 0."));
  return { radius: r, diameter: 2 * r, circumference: 2 * Math.PI * r, area: Math.PI * r * r };
}

export function triangleFromSides(a: number, b: number, c: number) {
  if (!(a > 0 && b > 0 && c > 0)) throw new Error(msg("All three side lengths must be greater than 0."));
  if (a + b <= c || a + c <= b || b + c <= a) throw new Error(msg("Those sides do not form a triangle (any two sides must sum to more than the third)."));
  const perimeter = a + b + c;
  const s = perimeter / 2;
  const area = Math.sqrt(s * (s - a) * (s - b) * (s - c));
  const toDeg = 180 / Math.PI;
  const clamp = (x: number) => Math.max(-1, Math.min(1, x));
  const A = Math.acos(clamp((b * b + c * c - a * a) / (2 * b * c))) * toDeg;
  const B = Math.acos(clamp((a * a + c * c - b * b) / (2 * a * c))) * toDeg;
  const C = 180 - A - B;
  const eps = 1e-6;
  const sideKind =
    Math.abs(a - b) < eps && Math.abs(b - c) < eps
      ? msg("Equilateral")
      : Math.abs(a - b) < eps || Math.abs(b - c) < eps || Math.abs(a - c) < eps
        ? msg("Isosceles")
        : msg("Scalene");
  const maxAng = Math.max(A, B, C);
  const angleKind = Math.abs(maxAng - 90) < 1e-4 ? msg("Right") : maxAng > 90 ? msg("Obtuse") : msg("Acute");
  return { area, perimeter, semiperimeter: s, angles: [A, B, C] as [number, number, number], sideKind, angleKind };
}

export function rectangleMetrics(w: number, h: number) {
  if (!(w > 0 && h > 0)) throw new Error(msg("Width and height must be greater than 0."));
  return { area: w * h, perimeter: 2 * (w + h), diagonal: Math.hypot(w, h) };
}

export function pythagoreanSolve(known: "c" | "a", side1: number, side2: number) {
  if (!(side1 > 0 && side2 > 0)) throw new Error(msg("Side lengths must be greater than 0."));
  if (known === "c") {
    const c = Math.hypot(side1, side2);
    const angleA = (Math.atan2(side1, side2) * 180) / Math.PI;
    return { a: side1, b: side2, c, area: 0.5 * side1 * side2, perimeter: side1 + side2 + c, angleA, angleB: 90 - angleA };
  }
  if (side2 <= side1) throw new Error(msg("The hypotenuse (c) must be longer than the known leg (a)."));
  const b = Math.sqrt(side2 * side2 - side1 * side1);
  const angleA = (Math.asin(side1 / side2) * 180) / Math.PI;
  return { a: side1, b, c: side2, area: 0.5 * side1 * b, perimeter: side1 + b + side2, angleA, angleB: 90 - angleA };
}

export type Shape3D = "cube" | "box" | "sphere" | "cylinder" | "cone" | "pyramid";

export function solidMetrics(shape: Shape3D, dims: { a: number; b?: number; c?: number }) {
  const { a, b = 0, c = 0 } = dims;
  if (!(a > 0)) throw new Error(msg("Dimensions must be greater than 0."));
  switch (shape) {
    case "cube":
      return { volume: a ** 3, surfaceArea: 6 * a * a, lateralArea: 4 * a * a };
    case "box": {
      if (!(b > 0 && c > 0)) throw new Error(msg("Width, height and depth must be greater than 0."));
      return { volume: a * b * c, surfaceArea: 2 * (a * b + b * c + a * c), lateralArea: 2 * c * (a + b) };
    }
    case "sphere":
      return { volume: (4 / 3) * Math.PI * a ** 3, surfaceArea: 4 * Math.PI * a * a, lateralArea: 4 * Math.PI * a * a };
    case "cylinder": {
      if (!(b > 0)) throw new Error(msg("Radius and height must be greater than 0."));
      return { volume: Math.PI * a * a * b, surfaceArea: 2 * Math.PI * a * (a + b), lateralArea: 2 * Math.PI * a * b };
    }
    case "cone": {
      if (!(b > 0)) throw new Error(msg("Radius and height must be greater than 0."));
      const slant = Math.hypot(a, b);
      return { volume: (Math.PI * a * a * b) / 3, surfaceArea: Math.PI * a * (a + slant), lateralArea: Math.PI * a * slant };
    }
    case "pyramid": {
      if (!(b > 0)) throw new Error(msg("Base side and height must be greater than 0."));
      const slant = Math.hypot(a / 2, b);
      const lateralArea = 2 * a * slant;
      return { volume: (a * a * b) / 3, surfaceArea: a * a + lateralArea, lateralArea };
    }
  }
}

/* ------------------------------------------------------------------ */
/* Scientific Notation, Sig Figs, Rounding, Fibonacci, Error, Radicals  */
/* ------------------------------------------------------------------ */

export function toScientificNotation(x: number) {
  if (!Number.isFinite(x)) throw new Error(msg("Enter a finite number."));
  if (x === 0) return { mantissa: 0, exponent: 0, eNotation: "0e+0", scientific: "0 × 10⁰", engineering: "0 × 10⁰" };
  const exp = Math.floor(Math.log10(Math.abs(x)));
  const mantissa = x / 10 ** exp;
  const engExp = Math.floor(exp / 3) * 3;
  const engMantissa = x / 10 ** engExp;
  const clean = (v: number) => Number(v.toPrecision(12));
  return {
    mantissa: clean(mantissa),
    exponent: exp,
    eNotation: `${clean(mantissa)}e${exp >= 0 ? "+" : ""}${exp}`,
    scientific: `${clean(mantissa)} × 10^${exp}`,
    engineering: `${clean(engMantissa)} × 10^${engExp}`,
  };
}

export function countSignificantFigures(raw: string): { count: number; normalized: string } {
  const s = raw.trim().replace(/,/g, "");
  if (!/^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?$/.test(s)) {
    throw new Error(msg("Enter a valid number such as 0.00450, 1200 or 3.40e5."));
  }
  const [coeff] = s.replace(/^[-+]/, "").split(/[eE]/);
  const hasDot = coeff.includes(".");
  const digitsOnly = coeff.replace(".", "");
  const strippedLeading = digitsOnly.replace(/^0+/, "");
  if (!strippedLeading) return { count: 1, normalized: s };
  const counted = hasDot ? strippedLeading : strippedLeading.replace(/0+$/, "");
  return { count: Math.max(1, counted.length), normalized: s };
}

export function roundToSigFigs(x: number, sig: number): string {
  if (!Number.isFinite(x)) throw new Error(msg("Enter a finite number."));
  if (!Number.isInteger(sig) || sig < 1 || sig > 15) throw new Error(msg("Significant figures must be between 1 and 15."));
  if (x === 0) return sig === 1 ? "0" : `0.${"0".repeat(sig - 1)}`;
  return Number(x.toPrecision(sig)).toPrecision(sig).replace(/e\+?/, "e");
}

export type RoundMode = "half-up" | "half-even" | "half-down" | "ceil" | "floor" | "trunc";

export function roundWithMode(value: number, decimals: number, mode: RoundMode): number {
  if (!Number.isFinite(value)) throw new Error(msg("Enter a finite number."));
  if (!Number.isInteger(decimals) || decimals < -6 || decimals > 12) throw new Error(msg("Decimal places must be between -6 and 12."));
  const factor = 10 ** decimals;
  const scaled = value * factor;
  const sign = scaled < 0 ? -1 : 1;
  const abs = Math.abs(scaled);
  const floorAbs = Math.floor(abs);
  const frac = abs - floorAbs;
  const eps = 1e-12;
  let r: number;
  switch (mode) {
    case "ceil":
      r = Math.ceil(scaled);
      break;
    case "floor":
      r = Math.floor(scaled);
      break;
    case "trunc":
      r = Math.trunc(scaled);
      break;
    case "half-up":
      r = sign * (frac >= 0.5 - eps ? floorAbs + 1 : floorAbs);
      break;
    case "half-down":
      r = sign * (frac > 0.5 + eps ? floorAbs + 1 : floorAbs);
      break;
    case "half-even": {
      if (Math.abs(frac - 0.5) < eps) {
        r = sign * (floorAbs % 2 === 0 ? floorAbs : floorAbs + 1);
      } else {
        r = sign * Math.round(abs);
      }
      break;
    }
  }
  const out = r / factor;
  return out === 0 ? 0 : out;
}

export function fibonacciSequence(count: number): bigint[] {
  if (!Number.isInteger(count) || count < 1 || count > 1000) throw new Error(msg("Count must be between 1 and 1,000."));
  const seq: bigint[] = [ZERO];
  if (count === 1) return seq;
  seq.push(ONE);
  for (let i = 2; i < count; i++) seq.push(seq[i - 1] + seq[i - 2]);
  return seq;
}

export function percentError(measured: number, trueVal: number) {
  if (!Number.isFinite(measured) || !Number.isFinite(trueVal)) throw new Error(msg("Enter both numbers."));
  if (trueVal === 0) throw new Error(msg("True value cannot be 0."));
  const absError = Math.abs(measured - trueVal);
  const signedError = measured - trueVal;
  const pctError = (absError / Math.abs(trueVal)) * 100;
  const signedPctError = (signedError / trueVal) * 100;
  return { absError, signedError, pctError, signedPctError };
}

export function primeSieveRange(start: number, end: number): number[] {
  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end < start) {
    throw new Error(msg("Enter valid whole numbers with End >= Start."));
  }
  if (end > 10_000_000 || end - start > 500_000) {
    throw new Error(msg("Keep End <= 10,000,000 and the span <= 500,000."));
  }
  if (end < 2) return [];
  const limit = Math.floor(Math.sqrt(end));
  const small = new Uint8Array(limit + 1);
  const basePrimes: number[] = [];
  for (let i = 2; i <= limit; i++) {
    if (!small[i]) {
      basePrimes.push(i);
      for (let j = i * i; j <= limit; j += i) small[j] = 1;
    }
  }
  const lo = Math.max(2, start);
  const seg = new Uint8Array(end - lo + 1);
  for (const p of basePrimes) {
    const first = Math.max(p * p, Math.ceil(lo / p) * p);
    for (let j = first; j <= end; j += p) seg[j - lo] = 1;
  }
  const out: number[] = [];
  for (let i = 0; i < seg.length; i++) if (!seg[i]) out.push(lo + i);
  return out;
}

export function simplifyNthRoot(radicand: number, index: number): { outside: number; inside: number; value: number } {
  if (!Number.isFinite(radicand) || !Number.isInteger(index) || index < 2 || index > 20) {
    throw new Error(msg("Root index must be a whole number from 2 to 20."));
  }
  if (radicand < 0 && index % 2 === 0) throw new Error(msg("Even roots of negative numbers are not real numbers."));
  const value = radicand < 0 ? -Math.pow(-radicand, 1 / index) : Math.pow(radicand, 1 / index);
  if (!Number.isInteger(radicand) || Math.abs(radicand) > 1_000_000_000) {
    return { outside: 1, inside: radicand, value };
  }
  const sign = radicand < 0 ? -1 : 1;
  let rem = Math.abs(radicand);
  let outside = 1;
  for (let d = 2; Math.pow(d, index) <= rem; d++) {
    const pow = Math.pow(d, index);
    while (rem % pow === 0) {
      outside *= d;
      rem /= pow;
    }
  }
  return { outside: sign * outside, inside: rem, value };
}
