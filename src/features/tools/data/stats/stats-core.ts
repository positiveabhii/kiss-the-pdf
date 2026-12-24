/**
 * Descriptive statistics with the same definitions as Excel / Google Sheets
 * (and NumPy's default for percentiles), so results can be checked against
 * a spreadsheet.
 */

import { msg } from "@/i18n/msg";

/**
 * Pulls every number out of pasted text: separated by commas, spaces, tabs,
 * newlines or semicolons. Thousands separators like 1,234 are only read as
 * one number when the list is clearly not comma-separated.
 */
export function parseNumbers(text: string): { values: number[]; ignored: string[] } {
  const t = text.trim();
  if (!t) return { values: [], ignored: [] };
  // If there are other separators (newline, tab, semicolon, space) and every comma sits inside a 1,234-style group, keep commas as thousands.
  const thousands = /[\n\t; ]/.test(t) && !/,\s/.test(t) && /\d,\d{3}(?!\d)/.test(t) && !/\d,(\d{1,2}|\d{4,})(?!\d)/.test(t);
  const tokens = thousands ? t.split(/[\s;]+/) : t.split(/[\s,;]+/);
  const values: number[] = [];
  const ignored: string[] = [];
  for (const raw of tokens) {
    if (!raw) continue;
    const tok = raw.replace(/^[([{]+|[)\]}]+$/g, "");
    const clean = thousands ? tok.replace(/,/g, "") : tok;
    const n = /^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?%?$/.test(clean) ? Number(clean.replace(/%$/, "")) : NaN;
    if (Number.isFinite(n)) values.push(n);
    else ignored.push(raw);
  }
  return { values, ignored };
}

export function sum(xs: number[]): number {
  // Kahan summation keeps long lists of decimals accurate.
  let s = 0;
  let c = 0;
  for (const x of xs) {
    const y = x - c;
    const t = s + y;
    c = t - s - y;
    s = t;
  }
  return s;
}

export function mean(xs: number[]): number {
  return xs.length ? sum(xs) / xs.length : NaN;
}

export function sorted(xs: number[]): number[] {
  return [...xs].sort((a, b) => a - b);
}

export function median(xs: number[]): number {
  if (!xs.length) return NaN;
  const s = sorted(xs);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** All most-frequent values (empty when every value occurs once). */
export function modes(xs: number[]): { values: number[]; count: number } {
  const freq = new Map<number, number>();
  for (const x of xs) freq.set(x, (freq.get(x) ?? 0) + 1);
  let max = 0;
  for (const f of freq.values()) max = Math.max(max, f);
  if (max <= 1) return { values: [], count: 1 };
  return { values: [...freq].filter(([, f]) => f === max).map(([v]) => v).sort((a, b) => a - b), count: max };
}

/** Sum of squared deviations from the mean. */
export function sumSquares(xs: number[], m = mean(xs)): number {
  return sum(xs.map((x) => (x - m) ** 2));
}

/** Variance: sample (n − 1, Excel VAR.S) or population (n, Excel VAR.P). */
export function variance(xs: number[], kind: "sample" | "population"): number {
  const n = xs.length;
  const d = kind === "sample" ? n - 1 : n;
  return d > 0 ? sumSquares(xs) / d : NaN;
}

export function stdev(xs: number[], kind: "sample" | "population"): number {
  return Math.sqrt(variance(xs, kind));
}

/** Mean absolute deviation (MAD) around the sample mean: (1/n) Σ |xᵢ − x̄|. */
export function meanAbsoluteDeviation(xs: number[]): number {
  if (!xs.length) return NaN;
  const m = mean(xs);
  return sum(xs.map((x) => Math.abs(x - m))) / xs.length;
}

/** Adjusted Fisher–Pearson skewness, same as Excel SKEW (needs n ≥ 3). */
export function skewness(xs: number[]): number {
  const n = xs.length;
  if (n < 3) return NaN;
  const m = mean(xs);
  const s = stdev(xs, "sample");
  if (!s) return NaN;
  return (n / ((n - 1) * (n - 2))) * sum(xs.map((x) => ((x - m) / s) ** 3));
}

/** Excess kurtosis, same as Excel KURT (needs n ≥ 4). */
export function kurtosis(xs: number[]): number {
  const n = xs.length;
  if (n < 4) return NaN;
  const m = mean(xs);
  const s = stdev(xs, "sample");
  if (!s) return NaN;
  const k = sum(xs.map((x) => ((x - m) / s) ** 4));
  return ((n * (n + 1)) / ((n - 1) * (n - 2) * (n - 3))) * k - (3 * (n - 1) ** 2) / ((n - 2) * (n - 3));
}

// ------------------------------------------------------------------ percentiles

export type PercentileMethod = "inclusive" | "exclusive" | "nearest";

export const PERCENTILE_METHODS: { value: PercentileMethod; label: string; detail: string }[] = [
  { value: "inclusive", label: msg("Inclusive"), detail: msg("Excel PERCENTILE.INC / QUARTILE.INC, Google Sheets PERCENTILE, NumPy default: rank = p(n − 1) + 1, interpolated.") },
  { value: "exclusive", label: msg("Exclusive"), detail: msg("Excel PERCENTILE.EXC / QUARTILE.EXC, Minitab and SPSS: rank = p(n + 1), interpolated; undefined for p below 1/(n + 1) or above n/(n + 1).") },
  { value: "nearest", label: msg("Nearest rank"), detail: msg("The smallest value with at least p% of the data at or below it: rank = ⌈p·n⌉. Always returns an actual data value.") },
];

/**
 * Value at fraction p (0–1) of the sorted data. Returns NaN where the
 * method is undefined (exclusive at extreme p, or empty data).
 */
export function percentile(sortedXs: number[], p: number, method: PercentileMethod = "inclusive"): number {
  const n = sortedXs.length;
  if (!n || !(p >= 0 && p <= 1)) return NaN;
  if (method === "nearest") {
    if (p === 0) return sortedXs[0];
    return sortedXs[Math.min(n, Math.ceil(p * n)) - 1];
  }
  const h = method === "inclusive" ? (n - 1) * p + 1 : (n + 1) * p;
  if (method === "exclusive" && (h < 1 || h > n)) return NaN;
  const lo = Math.floor(h);
  const frac = h - lo;
  if (lo >= n) return sortedXs[n - 1];
  return sortedXs[lo - 1] + frac * (sortedXs[lo] - sortedXs[lo - 1]);
}

export type QuartileMethod = "inclusive" | "exclusive" | "tukey";

export const QUARTILE_METHODS: { value: QuartileMethod; label: string; detail: string }[] = [
  { value: "inclusive", label: msg("Inclusive (Excel QUARTILE.INC)"), detail: msg("Linear interpolation at rank p(n − 1) + 1. Same as Google Sheets QUARTILE and NumPy's default.") },
  { value: "exclusive", label: msg("Exclusive (Excel QUARTILE.EXC)"), detail: msg("Linear interpolation at rank p(n + 1). Same as Minitab and SPSS.") },
  { value: "tukey", label: msg("Median of halves (Tukey, TI calculators)"), detail: msg("Q1 and Q3 are the medians of the lower and upper halves, leaving out the middle value when n is odd. Common in school textbooks.") },
];

export function quartiles(xs: number[], method: QuartileMethod): { q1: number; q2: number; q3: number } {
  const s = sorted(xs);
  const n = s.length;
  if (!n) return { q1: NaN, q2: NaN, q3: NaN };
  if (method === "tukey") {
    const half = n >> 1;
    const lower = s.slice(0, half);
    const upper = s.slice(n % 2 ? half + 1 : half);
    return { q1: n === 1 ? s[0] : median(lower), q2: median(s), q3: n === 1 ? s[0] : median(upper) };
  }
  return { q1: percentile(s, 0.25, method), q2: percentile(s, 0.5, method), q3: percentile(s, 0.75, method) };
}

/**
 * Percentile rank of a value: the share of the data below it, counting
 * equal values as half: (below + 0.5 × equal) / n × 100.
 */
export function percentileRank(xs: number[], value: number): { rank: number; below: number; equal: number; strictlyBelowPct: number } {
  let below = 0;
  let equal = 0;
  for (const x of xs) {
    if (x < value) below++;
    else if (x === value) equal++;
  }
  const n = xs.length;
  return { rank: n ? ((below + 0.5 * equal) / n) * 100 : NaN, below, equal, strictlyBelowPct: n ? (below / n) * 100 : NaN };
}

// ------------------------------------------------------------------ summary

export type Summary = {
  n: number;
  sum: number;
  mean: number;
  median: number;
  modes: number[];
  modeCount: number;
  min: number;
  max: number;
  range: number;
  varianceSample: number;
  variancePopulation: number;
  sdSample: number;
  sdPopulation: number;
  mad: number;
  standardError: number;
  cv: number;
  q1: number;
  q3: number;
  iqr: number;
  lowerFence: number;
  upperFence: number;
  outliers: number[];
  skewness: number;
  kurtosis: number;
  geometricMean: number;
  harmonicMean: number;
};

export function summarize(xs: number[], method: QuartileMethod = "inclusive"): Summary {
  const s = sorted(xs);
  const n = s.length;
  const m = mean(s);
  const { q1, q3 } = quartiles(s, method);
  const iqr = q3 - q1;
  const lowerFence = q1 - 1.5 * iqr;
  const upperFence = q3 + 1.5 * iqr;
  const md = modes(s);
  const sdS = stdev(s, "sample");
  const allPositive = n > 0 && s[0] > 0;
  return {
    n,
    sum: sum(s),
    mean: m,
    median: median(s),
    modes: md.values,
    modeCount: md.count,
    min: n ? s[0] : NaN,
    max: n ? s[n - 1] : NaN,
    range: n ? s[n - 1] - s[0] : NaN,
    varianceSample: variance(s, "sample"),
    variancePopulation: variance(s, "population"),
    sdSample: sdS,
    sdPopulation: stdev(s, "population"),
    mad: meanAbsoluteDeviation(s),
    standardError: n > 1 ? sdS / Math.sqrt(n) : NaN,
    cv: m !== 0 && n > 1 ? sdS / Math.abs(m) : NaN,
    q1,
    q3,
    iqr,
    lowerFence,
    upperFence,
    outliers: s.filter((x) => x < lowerFence || x > upperFence),
    skewness: skewness(s),
    kurtosis: kurtosis(s),
    geometricMean: allPositive ? Math.exp(mean(s.map(Math.log))) : NaN,
    harmonicMean: allPositive ? n / sum(s.map((x) => 1 / x)) : NaN,
  };
}

/** Equal-width histogram bins (Sturges' rule unless `bins` is given). */
export function histogram(xs: number[], bins?: number): { from: number; to: number; count: number }[] {
  const n = xs.length;
  if (!n) return [];
  let min = Infinity;
  let max = -Infinity;
  for (const x of xs) {
    if (x < min) min = x;
    if (x > max) max = x;
  }
  const k = Math.max(1, Math.min(40, bins ?? Math.ceil(Math.log2(n) + 1)));
  if (min === max) return [{ from: min, to: max, count: n }];
  const w = (max - min) / k;
  const out = Array.from({ length: k }, (_, i) => ({ from: min + i * w, to: i === k - 1 ? max : min + (i + 1) * w, count: 0 }));
  for (const x of xs) out[Math.min(k - 1, Math.floor((x - min) / w))].count++;
  return out;
}

/** Rows of the standard-deviation working: x, x − mean, (x − mean)². */
export function deviationSteps(xs: number[]): { mean: number; rows: { x: number; dev: number; sq: number }[]; sumSq: number } {
  const m = mean(xs);
  const rows = xs.map((x) => ({ x, dev: x - m, sq: (x - m) ** 2 }));
  return { mean: m, rows, sumSq: sum(rows.map((r) => r.sq)) };
}
