/**
 * Pure maths for the Utilities calculators: percentages, ratios, statistics,
 * primes and factorisation (BigInt), GCD/LCM with steps, factorials, powers
 * and roots, logarithms, modulo conventions, quadratic equations and exact
 * fractions. No DOM, no formatting beyond plain strings — tested in math.test.ts.
 */
import { msg } from "@/i18n/msg";
import { UserError } from "./user-error";

// BigInt literals (0n) need ES2020; the project targets ES2017, so constants are built once here.
const ZERO = BigInt(0);
const ONE = BigInt(1);
const TWO = BigInt(2);

/* ------------------------------------------------------------------ */
/* Number parsing                                                       */
/* ------------------------------------------------------------------ */

/** Splits "1, 2 3;4\n5" into numbers. Throws with the first bad token. */
export function parseNumberList(text: string): number[] {
  const tokens = text
    .split(/[\s,;|]+/)
    .map((t) => t.trim())
    .filter(Boolean);
  return tokens.map((t) => {
    const v = Number(t);
    if (!Number.isFinite(v)) throw new UserError(msg('"{input}" is not a number. Separate numbers with commas, spaces or new lines.'), { input: t });
    return v;
  });
}

/** Parses a whole number (optionally with commas/underscores/spaces as separators) as BigInt. */
export function parseBigInt(text: string): bigint {
  const t = text.trim().replace(/[,_\s]/g, "");
  if (!/^[-+]?\d+$/.test(t)) throw new Error(msg("Enter a whole number, for example 1234567."));
  return BigInt(t);
}

const babs = (x: bigint) => (x < ZERO ? -x : x);

/* ------------------------------------------------------------------ */
/* Percentages                                                          */
/* ------------------------------------------------------------------ */

export const percentOf = (p: number, y: number) => (p / 100) * y;
export const whatPercent = (x: number, y: number) => (x / y) * 100;
/** Percentage change from `from` to `to` (relative to `from`). */
export const percentChange = (from: number, to: number) => ((to - from) / Math.abs(from)) * 100;
/** Symmetric percentage difference: |a − b| / ((a + b) / 2). */
export const percentDifference = (a: number, b: number) => (Math.abs(a - b) / ((Math.abs(a) + Math.abs(b)) / 2)) * 100;

/* ------------------------------------------------------------------ */
/* GCD / LCM                                                            */
/* ------------------------------------------------------------------ */

export function gcd(a: bigint, b: bigint): bigint {
  a = babs(a);
  b = babs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

export function lcm(a: bigint, b: bigint): bigint {
  if (a === ZERO || b === ZERO) return ZERO;
  return babs((a / gcd(a, b)) * b);
}

/** Euclid's algorithm written out: "252 = 2 × 105 + 42". */
export function euclidSteps(a: bigint, b: bigint): string[] {
  a = babs(a);
  b = babs(b);
  if (a < b) [a, b] = [b, a];
  const steps: string[] = [];
  while (b) {
    const q = a / b;
    const r = a % b;
    steps.push(`${a} = ${q} × ${b} + ${r}`);
    [a, b] = [b, r];
  }
  return steps;
}

export const gcdAll = (xs: bigint[]) => xs.reduce((g, x) => gcd(g, x), ZERO);
export const lcmAll = (xs: bigint[]) => xs.reduce((l, x) => lcm(l, x), ONE);

/* ------------------------------------------------------------------ */
/* Ratios                                                               */
/* ------------------------------------------------------------------ */

const decimals = (x: number) => {
  const s = String(x);
  if (s.includes("e-")) return Number(s.split("e-")[1]);
  return s.includes(".") ? s.split(".")[1].length : 0;
};

/** Simplifies a ratio of any length, including decimals: 1.5 : 2.25 → 2 : 3. */
export function simplifyRatio(parts: number[]): number[] {
  if (parts.some((p) => !Number.isFinite(p))) throw new Error(msg("Each part of the ratio must be a number."));
  if (parts.every((p) => p === 0)) throw new Error(msg("A ratio needs at least one part that is not zero."));
  const d = Math.min(12, Math.max(...parts.map(decimals)));
  const ints = parts.map((p) => BigInt(Math.round(p * 10 ** d)));
  const g = gcdAll(ints) || ONE;
  return ints.map((x) => Number(x / g));
}

/** Splits `total` in the given ratio: 1000 in 2:3 → [400, 600]. */
export function divideInRatio(total: number, parts: number[]): number[] {
  const sum = parts.reduce((s, p) => s + p, 0);
  if (sum === 0) throw new Error(msg("The ratio parts add up to zero."));
  return parts.map((p) => (total * p) / sum);
}

/* ------------------------------------------------------------------ */
/* Statistics                                                           */
/* ------------------------------------------------------------------ */

export type Stats = {
  count: number;
  sum: number;
  mean: number;
  median: number;
  modes: number[];
  modeCount: number;
  min: number;
  max: number;
  range: number;
  geometric: number;
  harmonic: number;
  popSd: number;
  sampleSd: number;
  popVar: number;
  sampleVar: number;
  sorted: number[];
};

export function stats(xs: number[]): Stats {
  if (!xs.length) throw new Error(msg("Enter at least one number."));
  const n = xs.length;
  const sorted = [...xs].sort((a, b) => a - b);
  const sum = xs.reduce((s, x) => s + x, 0);
  const mean = sum / n;
  const median = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
  const freq = new Map<number, number>();
  for (const x of xs) freq.set(x, (freq.get(x) ?? 0) + 1);
  const top = Math.max(...freq.values());
  const modes = top > 1 ? [...freq.entries()].filter(([, c]) => c === top).map(([v]) => v).sort((a, b) => a - b) : [];
  const ss = xs.reduce((s, x) => s + (x - mean) ** 2, 0);
  const allPos = xs.every((x) => x > 0);
  return {
    count: n,
    sum,
    mean,
    median,
    modes,
    modeCount: top,
    min: sorted[0],
    max: sorted[n - 1],
    range: sorted[n - 1] - sorted[0],
    geometric: allPos ? Math.exp(xs.reduce((s, x) => s + Math.log(x), 0) / n) : NaN,
    harmonic: allPos ? n / xs.reduce((s, x) => s + 1 / x, 0) : NaN,
    popVar: ss / n,
    sampleVar: n > 1 ? ss / (n - 1) : NaN,
    popSd: Math.sqrt(ss / n),
    sampleSd: n > 1 ? Math.sqrt(ss / (n - 1)) : NaN,
    sorted,
  };
}

export function weightedAverage(rows: { value: number; weight: number }[]): { avg: number; totalWeight: number; sumProducts: number } {
  const valid = rows.filter((r) => Number.isFinite(r.value) && Number.isFinite(r.weight));
  if (!valid.length) throw new Error(msg("Add at least one value with a weight."));
  if (valid.some((r) => r.weight < 0)) throw new Error(msg("Weights cannot be negative."));
  const totalWeight = valid.reduce((s, r) => s + r.weight, 0);
  if (totalWeight === 0) throw new Error(msg("The weights add up to zero. Give at least one value a weight above zero."));
  const sumProducts = valid.reduce((s, r) => s + r.value * r.weight, 0);
  return { avg: sumProducts / totalWeight, totalWeight, sumProducts };
}

/* ------------------------------------------------------------------ */
/* Primes                                                               */
/* ------------------------------------------------------------------ */

/** Largest number the prime tools accept (deterministic Miller–Rabin holds below 3.3 × 10^24). */
export const PRIME_LIMIT = BigInt(10) ** BigInt(24);

export function modPow(base: bigint, exp: bigint, mod: bigint): bigint {
  let r = ONE;
  base %= mod;
  while (exp > ZERO) {
    if (exp & ONE) r = (r * base) % mod;
    base = (base * base) % mod;
    exp >>= ONE;
  }
  return r;
}

const SMALL_PRIMES = [TWO, BigInt(3), BigInt(5), BigInt(7), BigInt(11), BigInt(13), BigInt(17), BigInt(19), BigInt(23), BigInt(29), BigInt(31), BigInt(37), BigInt(41)];

/** Deterministic for n < 3.3 × 10^24 (first 13 primes as Miller–Rabin bases). */
export function isPrime(n: bigint): boolean {
  if (n < TWO) return false;
  for (const p of SMALL_PRIMES) {
    if (n === p) return true;
    if (n % p === ZERO) return false;
  }
  let d = n - ONE;
  let s = 0;
  while ((d & ONE) === ZERO) {
    d >>= ONE;
    s++;
  }
  outer: for (const a of SMALL_PRIMES) {
    let x = modPow(a, d, n);
    if (x === ONE || x === n - ONE) continue;
    for (let i = 1; i < s; i++) {
      x = (x * x) % n;
      if (x === n - ONE) continue outer;
    }
    return false;
  }
  return true;
}

export function nextPrime(n: bigint): bigint {
  if (n < TWO) return TWO;
  let c = n + ONE;
  if (c > TWO && c % TWO === ZERO) c++;
  while (!isPrime(c)) c += TWO;
  return c;
}

export function prevPrime(n: bigint): bigint | null {
  if (n <= TWO) return null;
  if (n === BigInt(3)) return TWO;
  let c = n - ONE;
  if (c % TWO === ZERO) c--;
  while (c > TWO && !isPrime(c)) c -= TWO;
  return c;
}

function pollardBrent(n: bigint, budget: { left: number }): bigint | null {
  if (n % TWO === ZERO) return TWO;
  for (let c = ONE; c < BigInt(20); c++) {
    let y = TWO;
    let x = TWO;
    let g = ONE;
    let q = ONE;
    let ys = TWO;
    let r = 1;
    const m = 64;
    const f = (v: bigint) => (v * v + c) % n;
    while (g === ONE) {
      x = y;
      for (let i = 0; i < r; i++) y = f(y);
      let k = 0;
      while (k < r && g === ONE) {
        ys = y;
        const lim = Math.min(m, r - k);
        for (let i = 0; i < lim; i++) {
          y = f(y);
          q = (q * babs(x - y)) % n;
        }
        budget.left -= lim;
        if (budget.left <= 0) return null;
        g = gcd(q, n);
        k += m;
      }
      r *= 2;
    }
    if (g === n) {
      do {
        ys = f(ys);
        g = gcd(babs(x - ys), n);
      } while (g === ONE);
    }
    if (g !== n) return g;
  }
  return null;
}

export type Factorization = {
  /** Prime → exponent, ascending. */
  factors: [bigint, number][];
  /** A composite part that could not be split within the time budget (rare, very large inputs only). */
  unfactored: bigint | null;
};

/** Prime factorisation: trial division by small numbers, then Pollard–Brent rho. */
export function factorize(n: bigint, budget = 300000): Factorization {
  if (n < ZERO) n = -n;
  const out = new Map<bigint, number>();
  const add = (p: bigint) => out.set(p, (out.get(p) ?? 0) + 1);
  let unfactored: bigint | null = null;
  if (n < TWO) return { factors: [], unfactored: null };

  for (const p of [TWO, BigInt(3), BigInt(5)]) {
    while (n % p === ZERO) {
      add(p);
      n /= p;
    }
  }
  // 6k ± 1 trial division up to 10^5.
  const [FOUR, SIX, TRIAL_MAX] = [BigInt(4), BigInt(6), BigInt(100000)];
  for (let k = BigInt(7); k <= TRIAL_MAX && k * k <= n; k += SIX) {
    for (const p of [k, k + FOUR]) {
      while (n % p === ZERO) {
        add(p);
        n /= p;
      }
    }
  }
  const b = { left: budget };
  const stack = n > ONE ? [n] : [];
  while (stack.length) {
    const m = stack.pop() as bigint;
    if (m === ONE) continue;
    if (isPrime(m)) {
      add(m);
      continue;
    }
    const d = pollardBrent(m, b);
    if (d === null) {
      unfactored = unfactored ? unfactored * m : m;
      continue;
    }
    stack.push(d, m / d);
  }
  return { factors: [...out.entries()].sort((x, y) => (x[0] < y[0] ? -1 : 1)), unfactored };
}

/** Number of divisors and sum of divisors from a factorisation. */
export function divisorInfo(f: Factorization): { count: bigint; sum: bigint } | null {
  if (f.unfactored) return null;
  let count = ONE;
  let sum = ONE;
  for (const [p, e] of f.factors) {
    count *= BigInt(e + 1);
    sum *= (p ** BigInt(e + 1) - ONE) / (p - ONE);
  }
  return { count, sum };
}

export const SUPERSCRIPT = (n: number | bigint) =>
  String(n)
    .split("")
    .map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹⁻"["0123456789-".indexOf(c)] ?? c)
    .join("");

export function factorString(f: Factorization): string {
  const parts = f.factors.map(([p, e]) => (e > 1 ? `${p}${SUPERSCRIPT(e)}` : String(p)));
  if (f.unfactored) parts.push(`${f.unfactored} (composite)`);
  return parts.join(" × ");
}

/* ------------------------------------------------------------------ */
/* Factorial                                                            */
/* ------------------------------------------------------------------ */

export const FACTORIAL_LIMIT = 25000;

function product(lo: bigint, hi: bigint): bigint {
  if (lo > hi) return ONE;
  if (hi - lo < BigInt(16)) {
    let r = ONE;
    for (let i = lo; i <= hi; i++) r *= i;
    return r;
  }
  const mid = (lo + hi) / TWO;
  return product(lo, mid) * product(mid + ONE, hi);
}

export function factorial(n: number): bigint {
  if (!Number.isInteger(n) || n < 0) throw new Error(msg("Factorial is defined for whole numbers 0 and above."));
  if (n > FACTORIAL_LIMIT) throw new UserError(msg("Enter a number up to {max}."), { max: FACTORIAL_LIMIT.toLocaleString("en-US") });
  return product(ONE, BigInt(n));
}

/** Trailing zeros of n! by Legendre's formula: ⌊n/5⌋ + ⌊n/25⌋ + … */
export function factorialTrailingZeros(n: number): number {
  let z = 0;
  for (let p = 5; p <= n; p *= 5) z += Math.floor(n / p);
  return z;
}

/** "4.0238726 × 10^2567" from a big integer's digits. */
export function scientific(big: bigint | string, sig = 8): string {
  const s = String(big).replace("-", "");
  const neg = String(big).startsWith("-");
  if (s.length <= sig + 2) return (neg ? "−" : "") + s;
  const mant = `${s[0]}.${s.slice(1, sig)}`.replace(/0+$/, "").replace(/\.$/, "");
  return `${neg ? "−" : ""}${mant} × 10^${s.length - 1}`;
}

/* ------------------------------------------------------------------ */
/* Powers, roots, logarithms                                            */
/* ------------------------------------------------------------------ */

export type PowerResult = { value: number; exact?: bigint; note?: string };

/** x^y; exact BigInt when both are integers and the result has ≤ 5000 digits. */
export function power(x: number, y: number): PowerResult {
  if (x === 0 && y < 0) throw new Error(msg("0 raised to a negative power is undefined (division by zero)."));
  if (x < 0 && !Number.isInteger(y)) {
    throw new Error(msg("A negative base with a fractional exponent has no real result. Use a whole-number exponent, or an odd root in the Root tab."));
  }
  const value = Math.pow(x, y);
  if (Number.isInteger(x) && Number.isInteger(y) && y >= 0 && Number.isSafeInteger(x)) {
    const digits = x === 0 ? 1 : y * Math.log10(Math.abs(x) || 1);
    if (digits <= 5000) return { value, exact: BigInt(x) ** BigInt(y) };
    return { value, note: msg("The exact result has more than 5,000 digits, so only the approximation is shown.") };
  }
  return { value };
}

/** Real nth root. Odd roots of negatives are negative; even roots of negatives have no real value. */
export function nthRoot(x: number, n: number): number {
  if (n === 0) throw new Error(msg("The 0th root is undefined."));
  if (x < 0) {
    if (!Number.isInteger(n) || n % 2 === 0) throw new Error(Number.isInteger(n) && n % 2 === 0 ? msg("A negative number has no real even root. The result is a complex number.") : msg("A negative number has no real fractional root. The result is a complex number."));
    return -Math.pow(-x, 1 / n);
  }
  const r = Math.pow(x, 1 / n);
  // Snap to an integer when the root is exact (e.g. cube root of 27 → 3, not 3.0000000000000004).
  const k = Math.round(r);
  if (Number.isInteger(n) && Math.abs(r - k) < 1e-9 * Math.max(1, k) && Math.pow(k, n) === x) return k;
  return r;
}

export function logBase(x: number, base: number): number {
  if (!(x > 0)) throw new Error(msg("Logarithms are only defined for numbers greater than 0."));
  if (!(base > 0) || base === 1) throw new Error(msg("The base must be greater than 0 and not equal to 1."));
  if (base === 10) return Math.log10(x);
  if (base === 2) return Math.log2(x);
  if (base === Math.E) return Math.log(x);
  const r = Math.log(x) / Math.log(base);
  const k = Math.round(r);
  return Math.abs(r - k) < 1e-12 && Math.pow(base, k) === x ? k : r;
}

/* ------------------------------------------------------------------ */
/* Modulo                                                               */
/* ------------------------------------------------------------------ */

export type ModResult = { truncated: string; floored: string; euclidean: string; quotientT: string; quotientF: string };

/** a mod n under the three common conventions. Works on BigInt for whole numbers, floats otherwise. */
export function modulo(aText: string, nText: string): ModResult {
  const intRe = /^[-+]?\d+$/;
  const a0 = aText.trim().replace(/[,_\s]/g, "");
  const n0 = nText.trim().replace(/[,_\s]/g, "");
  if (intRe.test(a0) && intRe.test(n0)) {
    const a = BigInt(a0);
    const n = BigInt(n0);
    if (n === ZERO) throw new Error(msg("Division by zero: the divisor (n) cannot be 0."));
    const qt = a / n; // BigInt division truncates toward zero
    const rt = a - n * qt;
    const qf = rt !== ZERO && (rt < ZERO) !== (n < ZERO) ? qt - ONE : qt;
    const rf = a - n * qf;
    const re = rt < ZERO ? rt + babs(n) : rt;
    return { truncated: String(rt), floored: String(rf), euclidean: String(re), quotientT: String(qt), quotientF: String(qf) };
  }
  const a = Number(a0);
  const n = Number(n0);
  if (!Number.isFinite(a) || !Number.isFinite(n)) throw new Error(msg("Enter two numbers, for example 17 and 5."));
  if (n === 0) throw new Error(msg("Division by zero: the divisor (n) cannot be 0."));
  const clean = (v: number) => String(Number(v.toPrecision(12)));
  const rt = a % n;
  const qt = Math.trunc(a / n);
  const qf = Math.floor(a / n);
  const rf = a - n * qf;
  const re = rt < 0 ? rt + Math.abs(n) : rt;
  return { truncated: clean(rt), floored: clean(rf), euclidean: clean(re), quotientT: String(qt), quotientF: String(qf) };
}

/* ------------------------------------------------------------------ */
/* Quadratic equations                                                  */
/* ------------------------------------------------------------------ */

export type Quadratic = {
  discriminant: number;
  kind: "two-real" | "one-real" | "complex";
  roots: string[];
  rootValues: { re: number; im: number }[];
  exact?: string;
  vertex: [number, number];
  steps: string[];
};

/** √n = k√m with m square-free (n ≥ 0, safe integer). */
export function simplifySqrt(n: number): [number, number] {
  let k = 1;
  let m = n;
  for (let f = 2; f * f <= m; f++) {
    while (m % (f * f) === 0) {
      k *= f;
      m /= f * f;
    }
  }
  return [k, m];
}

const fmt = (v: number) => String(Number(v.toPrecision(10)));
const igcd = (a: number, b: number): number => {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
};

export function solveQuadratic(a: number, b: number, c: number): Quadratic {
  if (![a, b, c].every(Number.isFinite)) throw new Error(msg("Enter numbers for a, b and c."));
  if (a === 0) throw new Error(msg("a cannot be 0 — that is a linear equation (bx + c = 0), not a quadratic."));
  const D = b * b - 4 * a * c;
  const vx = -b / (2 * a);
  const vertex: [number, number] = [vx, a * vx * vx + b * vx + c];
  const steps = [
    `Discriminant D = b² − 4ac = (${fmt(b)})² − 4 × ${fmt(a)} × ${fmt(c)} = ${fmt(D)}`,
    D > 0 ? msg("D > 0, so there are two distinct real roots.") : D === 0 ? msg("D = 0, so there is one repeated real root.") : msg("D < 0, so the roots are a complex conjugate pair."),
    `x = (−b ± √D) / 2a = (${fmt(-b)} ± √${fmt(D)}) / ${fmt(2 * a)}`,
  ];
  let roots: string[];
  let rootValues: { re: number; im: number }[];
  let kind: Quadratic["kind"];
  if (D > 0) {
    const s = Math.sqrt(D);
    // Numerically stable form avoids cancellation when b² ≫ 4ac.
    const q = -0.5 * (b + Math.sign(b || 1) * s);
    const r1 = q / a;
    const r2 = q !== 0 ? c / q : -r1;
    const [x1, x2] = [r1, r2].sort((m, n) => n - m);
    roots = [fmt(x1), fmt(x2)];
    rootValues = [
      { re: x1, im: 0 },
      { re: x2, im: 0 },
    ];
    kind = "two-real";
  } else if (D === 0) {
    roots = [fmt(vx)];
    rootValues = [{ re: vx, im: 0 }];
    kind = "one-real";
  } else {
    const im = Math.sqrt(-D) / Math.abs(2 * a);
    roots = [`${fmt(vx)} + ${fmt(im)}i`, `${fmt(vx)} − ${fmt(im)}i`];
    rootValues = [
      { re: vx, im },
      { re: vx, im: -im },
    ];
    kind = "complex";
  }

  // Exact radical form for integer coefficients.
  let exact: string | undefined;
  if ([a, b, c].every(Number.isInteger) && Math.abs(D) < 1e15 && D !== 0) {
    const [k, m] = simplifySqrt(Math.abs(D));
    const den = 2 * a;
    if (m === 1 && D > 0) {
      // Rational roots: show them as reduced fractions.
      const r = [frac(BigInt(-b + k), BigInt(den)), frac(BigInt(-b - k), BigInt(den))].sort((p, q) => (p.n * q.d > q.n * p.d ? -1 : 1));
      exact = r.every((f) => f.d === ONE) ? undefined : `x = ${fracString(r[0])} or x = ${fracString(r[1])}`;
    } else {
      const g = igcd(igcd(b, k), den) || 1;
      const sign = den / g < 0 ? -1 : 1;
      const B = (-b / g) * sign;
      const K = k / g;
      const Q = (den / g) * sign;
      const rad = `${K === 1 ? "" : K}√${m}${D < 0 ? "·i" : ""}`.replace("√1·i", "i");
      const num = B === 0 ? `±${rad}` : `${B} ± ${rad}`;
      exact = Q === 1 ? `x = ${num}` : `x = (${num}) / ${Q}`;
    }
  }
  return { discriminant: D, kind, roots, rootValues, exact, vertex, steps };
}

/* ------------------------------------------------------------------ */
/* Exact fractions                                                      */
/* ------------------------------------------------------------------ */

export type Frac = { n: bigint; d: bigint };

export function frac(n: bigint, d: bigint = ONE): Frac {
  if (d === ZERO) throw new Error(msg("A fraction cannot have 0 as its denominator."));
  if (d < ZERO) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d) || ONE;
  return { n: n / g, d: d / g };
}

export const fAdd = (a: Frac, b: Frac) => frac(a.n * b.d + b.n * a.d, a.d * b.d);
export const fSub = (a: Frac, b: Frac) => frac(a.n * b.d - b.n * a.d, a.d * b.d);
export const fMul = (a: Frac, b: Frac) => frac(a.n * b.n, a.d * b.d);
export function fDiv(a: Frac, b: Frac): Frac {
  if (b.n === ZERO) throw new Error(msg("You cannot divide by zero."));
  return frac(a.n * b.d, a.d * b.n);
}

/**
 * Parses "3/4", "-1 1/2", "1_1/2", "7", "0.125", "-2.5" and repeating
 * decimals written with brackets: "0.(3)" = 1/3, "0.1(6)" = 1/6.
 */
export function parseFrac(text: string): Frac {
  const t = text.trim().replace(/\s+/g, " ").replace(/,/g, "");
  if (!t) throw new Error(msg("Enter a fraction such as 3/4, a mixed number such as 1 1/2, or a decimal."));
  let m = t.match(/^([-+]?)(\d+)[ _](\d+)\/(\d+)$/);
  if (m) {
    const whole = BigInt(m[2]);
    const f = frac(whole * BigInt(m[4]) + BigInt(m[3]), BigInt(m[4]));
    return m[1] === "-" ? frac(-f.n, f.d) : f;
  }
  m = t.match(/^([-+]?\d+)\s*\/\s*([-+]?\d+)$/);
  if (m) return frac(BigInt(m[1]), BigInt(m[2]));
  m = t.match(/^([-+]?)(\d*)\.?(\d*)\((\d+)\)$/);
  if (m) {
    const [, sign, intPart, nonRep, rep] = m;
    const k = nonRep.length;
    const all = BigInt((intPart || "0") + nonRep + rep);
    const head = BigInt((intPart || "0") + nonRep);
    const f = frac(all - head, BigInt(10) ** BigInt(k) * (BigInt(10) ** BigInt(rep.length) - ONE));
    return sign === "-" ? frac(-f.n, f.d) : f;
  }
  m = t.match(/^([-+]?)(\d*)(?:\.(\d+))?$/);
  if (m && (m[2] || m[3])) {
    const dec = m[3] ?? "";
    const f = frac(BigInt((m[2] || "0") + dec), BigInt(10) ** BigInt(dec.length));
    return m[1] === "-" ? frac(-f.n, f.d) : f;
  }
  throw new UserError(msg('"{input}" is not a fraction. Use forms like 3/4, 1 1/2, 0.75 or 0.(3).'), { input: text.trim() });
}

export const fracString = (f: Frac) => (f.d === ONE ? String(f.n) : `${f.n}/${f.d}`);

/** "7/4" → "1 3/4"; whole numbers and proper fractions unchanged. */
export function mixedString(f: Frac): string {
  if (f.d === ONE || babs(f.n) < f.d) return fracString(f);
  const sign = f.n < ZERO ? "-" : "";
  const n = babs(f.n);
  return `${sign}${n / f.d} ${n % f.d}/${f.d}`;
}

/** Exact decimal expansion with the repeating block in brackets: 1/6 → "0.1(6)". */
export function fracToDecimal(f: Frac, maxDigits = 60): { text: string; repeating: boolean; truncated: boolean } {
  const neg = f.n < ZERO;
  const n = babs(f.n);
  const int = n / f.d;
  let r = n % f.d;
  if (r === ZERO) return { text: `${neg ? "-" : ""}${int}`, repeating: false, truncated: false };
  const seen = new Map<bigint, number>();
  let digits = "";
  while (r !== ZERO && !seen.has(r) && digits.length < maxDigits) {
    seen.set(r, digits.length);
    r *= BigInt(10);
    digits += String(r / f.d);
    r %= f.d;
  }
  const sign = neg ? "-" : "";
  if (r === ZERO) return { text: `${sign}${int}.${digits}`, repeating: false, truncated: false };
  if (seen.has(r)) {
    const at = seen.get(r) as number;
    return { text: `${sign}${int}.${digits.slice(0, at)}(${digits.slice(at)})`, repeating: true, truncated: false };
  }
  return { text: `${sign}${int}.${digits}…`, repeating: true, truncated: true };
}

/** Best rational approximation with denominator ≤ maxDen (continued fractions), e.g. π → 355/113. */
export function approximate(x: number, maxDen: number): Frac {
  if (!Number.isFinite(x)) throw new Error(msg("Enter a number."));
  const sign = x < 0 ? -ONE : ONE;
  let v = Math.abs(x);
  let [h0, h1, k0, k1] = [ZERO, ONE, ONE, ZERO];
  for (let i = 0; i < 64; i++) {
    const a = Math.floor(v);
    const A = BigInt(a);
    const h2 = A * h1 + h0;
    const k2 = A * k1 + k0;
    if (k2 > BigInt(maxDen)) {
      // Semi-convergent check: the best of the last convergent and the largest allowed intermediate.
      const t = (BigInt(maxDen) - k0) / k1;
      const hs = t * h1 + h0;
      const ks = t * k1 + k0;
      const e1 = Math.abs(Number(h1) / Number(k1) - Math.abs(x));
      const e2 = ks > ZERO ? Math.abs(Number(hs) / Number(ks) - Math.abs(x)) : Infinity;
      return e2 < e1 ? frac(sign * hs, ks) : frac(sign * h1, k1);
    }
    [h0, h1, k0, k1] = [h1, h2, k1, k2];
    const rem = v - a;
    if (rem < 1e-12) break;
    v = 1 / rem;
  }
  return frac(sign * h1, k1);
}
