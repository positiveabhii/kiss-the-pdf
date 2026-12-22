import { inferColumnType, isDateLike, isMissing, toNumber, type ColumnType, type Table } from "./csv-core";

/** What the CSV analyzer shows for one column. */
export type Bin = { x0: number; x1: number; count: number };

export type NumericProfile = {
  min: number;
  max: number;
  sum: number;
  mean: number;
  median: number;
  /** Sample standard deviation (n − 1). */
  sd: number;
  q1: number;
  q3: number;
  iqr: number;
  /** Values outside Q1 − 1.5·IQR … Q3 + 1.5·IQR. */
  outliers: number;
  lowFence: number;
  highFence: number;
  zeros: number;
  negatives: number;
  bins: Bin[];
};

export type ColumnProfile = {
  col: number;
  name: string;
  type: ColumnType;
  /** Rows in the table. */
  count: number;
  missing: number;
  unique: number;
  /** Most frequent non-missing values. */
  top: { value: string; count: number }[];
  numeric?: NumericProfile;
  text?: { minLength: number; maxLength: number; avgLength: number };
  date?: { earliest: string; latest: string };
  /** Non-missing values that don't fit the column type (e.g. "n/a!" in a number column). */
  mismatches: number;
};

/** Linear-interpolation quantile (Excel QUARTILE.INC / NumPy default) of sorted values. */
export function quantile(sorted: ArrayLike<number>, p: number): number {
  const n = sorted.length;
  if (!n) return NaN;
  const h = (n - 1) * p;
  const lo = Math.floor(h);
  const hi = Math.ceil(h);
  return sorted[lo] + (h - lo) * (sorted[hi] - sorted[lo]);
}

/** Equal-width bins (Sturges' rule, 5–30 bins; one bin per value for small integer ranges). */
export function histogram(sorted: ArrayLike<number>, maxBins = 30): Bin[] {
  const n = sorted.length;
  if (!n) return [];
  const min = sorted[0];
  const max = sorted[n - 1];
  if (min === max) return [{ x0: min, x1: max, count: n }];
  let bins = Math.min(maxBins, Math.max(5, Math.ceil(Math.log2(n)) + 1));
  let isInt = true;
  for (let i = 0; i < n && isInt; i += Math.max(1, Math.floor(n / 500))) isInt = Number.isInteger(sorted[i]);
  if (isInt && max - min + 1 <= maxBins) bins = max - min + 1;
  const width = isInt && max - min + 1 <= maxBins ? 1 : (max - min) / bins;
  const out: Bin[] = Array.from({ length: bins }, (_, i) => ({ x0: min + i * width, x1: min + (i + 1) * width, count: 0 }));
  for (let i = 0; i < n; i++) {
    const k = Math.min(bins - 1, Math.floor((sorted[i] - min) / width));
    out[k].count++;
  }
  return out;
}

export function numericProfile(values: number[]): NumericProfile | undefined {
  const n = values.length;
  if (!n) return undefined;
  const s = Float64Array.from(values).sort();
  let sum = 0;
  let zeros = 0;
  let negatives = 0;
  for (const v of s) {
    sum += v;
    if (v === 0) zeros++;
    if (v < 0) negatives++;
  }
  const mean = sum / n;
  let ss = 0;
  for (const v of s) ss += (v - mean) ** 2;
  const q1 = quantile(s, 0.25);
  const q3 = quantile(s, 0.75);
  const iqr = q3 - q1;
  const lowFence = q1 - 1.5 * iqr;
  const highFence = q3 + 1.5 * iqr;
  let outliers = 0;
  for (const v of s) if (v < lowFence || v > highFence) outliers++;
  return {
    min: s[0],
    max: s[n - 1],
    sum,
    mean,
    median: quantile(s, 0.5),
    sd: n > 1 ? Math.sqrt(ss / (n - 1)) : 0,
    q1,
    q3,
    iqr,
    outliers,
    lowFence,
    highFence,
    zeros,
    negatives,
    bins: histogram(s),
  };
}

export function profileColumn(table: Table, col: number): ColumnProfile {
  const vals = table.rows.map((r) => r[col] ?? "");
  const type = inferColumnType(vals, 20000);
  const counts = new Map<string, number>();
  let missing = 0;
  const nums: number[] = [];
  let mismatches = 0;
  let minL = Infinity;
  let maxL = 0;
  let totL = 0;
  let earliest = "";
  let latest = "";
  let earliestT = Infinity;
  let latestT = -Infinity;
  const numericType = type === "integer" || type === "number";
  for (const v of vals) {
    if (isMissing(v)) {
      missing++;
      continue;
    }
    counts.set(v, (counts.get(v) ?? 0) + 1);
    const len = [...v].length;
    minL = Math.min(minL, len);
    maxL = Math.max(maxL, len);
    totL += len;
    if (numericType) {
      const x = toNumber(v);
      if (Number.isNaN(x)) mismatches++;
      else nums.push(x);
    } else if (type === "date") {
      const t = Date.parse(v.trim().replace(" ", "T"));
      if (!isDateLike(v)) mismatches++;
      else if (!Number.isNaN(t)) {
        if (t < earliestT) [earliestT, earliest] = [t, v];
        if (t > latestT) [latestT, latest] = [t, v];
      }
    }
  }
  const filled = vals.length - missing;
  const top = [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
    .slice(0, 8)
    .map(([value, count]) => ({ value, count }));
  return {
    col,
    name: table.headers[col],
    type,
    count: vals.length,
    missing,
    unique: counts.size,
    top,
    numeric: numericType ? numericProfile(nums) : undefined,
    text: filled ? { minLength: minL, maxLength: maxL, avgLength: totL / filled } : undefined,
    date: type === "date" && earliest ? { earliest, latest } : undefined,
    mismatches,
  };
}

/** Pearson correlation of two numeric columns over rows where both have numbers. */
export function correlation(table: Table, a: number, b: number): { r: number; n: number } {
  let n = 0;
  let meanX = 0;
  let meanY = 0;
  let sxx = 0;
  let syy = 0;
  let sxy = 0;
  for (const row of table.rows) {
    const x = toNumber(row[a] ?? "");
    const y = toNumber(row[b] ?? "");
    if (Number.isNaN(x) || Number.isNaN(y)) continue;
    // Welford's update avoids subtracting nearly equal sums for large offsets.
    const dx = x - meanX;
    const dy = y - meanY;
    n++;
    meanX += dx / n;
    meanY += dy / n;
    const weight = (n - 1) / n;
    sxx += dx * dx * weight;
    syy += dy * dy * weight;
    sxy += dx * dy * weight;
  }
  const den = Math.sqrt(sxx * syy);
  return { r: n > 2 && den > 0 ? sxy / den : NaN, n };
}
