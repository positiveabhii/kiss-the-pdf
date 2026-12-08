// Copied from kissthepdf-web/src/features/tools/data/stats/stats-core.test.ts by scripts/sync-from-web.mjs (source sha256 b1387ab3b344).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { deviationSteps, histogram, kurtosis, median, modes, parseNumbers, percentile, percentileRank, quartiles, skewness, sorted, stdev, summarize, variance } from "./stats-core";

describe("parseNumbers", () => {
  it("splits on commas, spaces, newlines and semicolons", () => {
    expect(parseNumbers("1, 2 3\n4;5\t6").values).toEqual([1, 2, 3, 4, 5, 6]);
  });
  it("keeps thousands separators in a newline list", () => {
    expect(parseNumbers("1,234\n2,500.5\n-3").values).toEqual([1234, 2500.5, -3]);
  });
  it("treats commas as separators in a comma list", () => {
    expect(parseNumbers("1,2,3,4").values).toEqual([1, 2, 3, 4]);
  });
  it("reports tokens that are not numbers", () => {
    const r = parseNumbers("4 apples 5 1e3 -.5");
    expect(r.values).toEqual([4, 5, 1000, -0.5]);
    expect(r.ignored).toEqual(["apples"]);
  });
});

// Microsoft's documented examples.
describe("Excel parity", () => {
  const stdevData = [1345, 1301, 1368, 1322, 1310, 1370, 1318, 1350, 1303, 1299];
  it("STDEV.S and STDEV.P", () => {
    expect(stdev(stdevData, "sample")).toBeCloseTo(27.46391572, 7);
    expect(stdev(stdevData, "population")).toBeCloseTo(26.05455814, 7);
    expect(variance(stdevData, "sample")).toBeCloseTo(754.2666667, 6);
    expect(variance(stdevData, "population")).toBeCloseTo(678.84, 6);
  });
  it("SKEW and KURT", () => {
    const d = [3, 4, 5, 2, 3, 4, 5, 6, 4, 7];
    expect(skewness(d)).toBeCloseTo(0.359543, 6);
    expect(kurtosis(d)).toBeCloseTo(-0.151799637, 8);
  });
  it("PERCENTILE.INC and PERCENTILE.EXC", () => {
    expect(percentile(sorted([1, 3, 2, 4]), 0.3, "inclusive")).toBeCloseTo(1.9, 10);
    expect(percentile([1, 2, 3, 6, 6, 6, 7, 8, 9], 0.25, "exclusive")).toBeCloseTo(2.5, 10);
    expect(Number.isNaN(percentile([1, 2, 3], 0.1, "exclusive"))).toBe(true);
  });
  it("QUARTILE.INC and QUARTILE.EXC", () => {
    expect(quartiles([1, 2, 4, 7, 8, 9, 10, 12], "inclusive").q1).toBeCloseTo(3.5, 10);
    const exc = quartiles([6, 7, 15, 36, 39, 40, 41, 42, 43, 47, 49], "exclusive");
    expect(exc.q1).toBe(15);
    expect(exc.q3).toBe(43);
  });
});

describe("quartile methods on 1..10", () => {
  const d = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  it("differ as documented", () => {
    expect(quartiles(d, "inclusive")).toEqual({ q1: 3.25, q2: 5.5, q3: 7.75 });
    expect(quartiles(d, "exclusive")).toEqual({ q1: 2.75, q2: 5.5, q3: 8.25 });
    expect(quartiles(d, "tukey")).toEqual({ q1: 3, q2: 5.5, q3: 8 });
    expect(quartiles([1, 2, 3, 4, 5, 6, 7], "tukey")).toEqual({ q1: 2, q2: 4, q3: 6 });
  });
});

describe("summary", () => {
  it("matches the classic 2,4,4,4,5,5,7,9 example", () => {
    const s = summarize([2, 4, 4, 4, 5, 5, 7, 9]);
    expect(s.mean).toBe(5);
    expect(s.sdPopulation).toBe(2);
    expect(s.sdSample).toBeCloseTo(2.138089935, 8);
    expect(s.median).toBe(4.5);
    expect(s.modes).toEqual([4]);
    expect(s.modeCount).toBe(3);
    expect(s.range).toBe(7);
    expect(s.sum).toBe(40);
  });
  it("finds outliers with 1.5×IQR fences", () => {
    const s = summarize([10, 12, 12, 13, 12, 11, 14, 13, 15, 10, 10, 10, 100]);
    expect(s.outliers).toEqual([100]);
  });
  it("has no mode when every value is unique, several when tied", () => {
    expect(modes([1, 2, 3]).values).toEqual([]);
    expect(modes([1, 1, 2, 2, 3]).values).toEqual([1, 2]);
  });
  it("handles empty and single inputs", () => {
    expect(Number.isNaN(median([]))).toBe(true);
    const one = summarize([7]);
    expect(one.mean).toBe(7);
    expect(Number.isNaN(one.sdSample)).toBe(true);
    expect(one.sdPopulation).toBe(0);
  });
  it("geometric and harmonic means", () => {
    const s = summarize([1, 2, 4]);
    expect(s.geometricMean).toBeCloseTo(2, 12);
    expect(s.harmonicMean).toBeCloseTo(12 / 7, 12);
  });
});

describe("percentile rank and nearest rank", () => {
  it("counts equal values as half", () => {
    const r = percentileRank([1, 2, 3, 4, 5, 5, 6, 7, 8, 9], 5);
    expect(r.below).toBe(4);
    expect(r.equal).toBe(2);
    expect(r.rank).toBe(50);
  });
  it("nearest rank returns data values", () => {
    const d = [15, 20, 35, 40, 50];
    expect(percentile(d, 0.05, "nearest")).toBe(15);
    expect(percentile(d, 0.3, "nearest")).toBe(20);
    expect(percentile(d, 0.4, "nearest")).toBe(20);
    expect(percentile(d, 0.5, "nearest")).toBe(35);
    expect(percentile(d, 1, "nearest")).toBe(50);
  });
});

describe("histogram & steps", () => {
  it("puts every value in a bin", () => {
    const h = histogram([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5);
    expect(h.map((b) => b.count)).toEqual([2, 2, 2, 2, 2]);
    expect(histogram([3, 3, 3])).toEqual([{ from: 3, to: 3, count: 3 }]);
  });
  it("lists deviations", () => {
    const s = deviationSteps([2, 4, 6]);
    expect(s.mean).toBe(4);
    expect(s.rows.map((r) => r.dev)).toEqual([-2, 0, 2]);
    expect(s.sumSq).toBe(8);
  });
});
