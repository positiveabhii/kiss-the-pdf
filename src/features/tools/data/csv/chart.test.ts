import { describe, expect, it } from "vitest";
import { parseCsv } from "./csv-core";
import { buildModel, niceTicks, renderSvg, short, type ChartSpec } from "./chart";

const t = (() => {
  const p = parseCsv("country,month,sales,units\nIN,2026-02,10,1\nUK,2026-01,5,2\nIN,2026-01,20,3\nUS,2026-03,,4\nUK,2026-02,7,x");
  return { headers: p.headers, rows: p.rows };
})();
const base: ChartSpec = { type: "bar", x: 0, ys: [2], agg: "sum", sort: "original", top: 0, bins: 10 };

describe("buildModel", () => {
  it("groups and aggregates by category", () => {
    const m = buildModel(t, base);
    expect(m).toMatchObject({ kind: "series", categories: ["IN", "UK", "US"] });
    if (m.kind !== "series") throw new Error();
    expect(m.series[0].name).toBe("Sum of sales");
    expect(m.series[0].values).toEqual([30, 12, 0]);
    const avg = buildModel(t, { ...base, agg: "avg" });
    if (avg.kind !== "series") throw new Error();
    expect(avg.series[0].values[0]).toBe(15);
    expect(avg.series[0].values[2]).toBeNaN();
    const count = buildModel(t, { ...base, agg: "count" });
    if (count.kind !== "series") throw new Error();
    expect(count.series[0].values).toEqual([2, 2, 1]);
  });
  it("sorts by value, keeps top N, folds the rest into Other for pies", () => {
    const m = buildModel(t, { ...base, sort: "value-asc", top: 2 });
    if (m.kind !== "series") throw new Error();
    expect(m.categories).toEqual(["US", "UK"]);
    const p = buildModel(t, { ...base, type: "pie", sort: "value-desc", top: 1 });
    if (p.kind !== "series") throw new Error();
    expect(p.categories).toEqual(["IN", "Other (2)"]);
    expect(p.series[0].values).toEqual([30, 12]);
  });
  it("puts dates in time order for line charts", () => {
    const m = buildModel(t, { ...base, type: "line", x: 1 });
    if (m.kind !== "series") throw new Error();
    expect(m.categories).toEqual(["2026-01", "2026-02", "2026-03"]);
    expect(m.series[0].values).toEqual([25, 17, 0]);
  });
  it("builds scatter points and histograms, counting skipped cells", () => {
    const s = buildModel(t, { ...base, type: "scatter", x: 2, ys: [3] });
    expect(s).toMatchObject({ kind: "scatter", skipped: 2 });
    const h = buildModel(t, { ...base, type: "histogram", ys: [3] });
    if (h.kind !== "hist") throw new Error();
    expect(h.bins.reduce((a, b) => a + b.count, 0)).toBe(4);
    expect(h.skipped).toBe(1);
  });
});

describe("axis helpers", () => {
  it("makes nice ticks", () => {
    expect(niceTicks(0, 30)).toEqual([0, 10, 20, 30]);
    expect(niceTicks(0, 7)).toEqual([0, 2, 4, 6, 8]);
    expect(niceTicks(-3, 12)).toEqual([-5, 0, 5, 10, 15]);
    expect(niceTicks(5, 5)).toEqual([2, 3, 4, 5, 6, 7, 8]);
  });
  it("shortens numbers", () => {
    expect(short(1234)).toBe("1234");
    expect(short(12500)).toBe("12.5k");
    expect(short(3_400_000)).toBe("3.4M");
    expect(short(0.12345)).toBe("0.123");
  });
});

describe("renderSvg", () => {
  it("renders standalone, escaped SVG for every type", () => {
    for (const type of ["bar", "line", "area", "pie", "scatter", "histogram"] as const) {
      const svg = renderSvg(buildModel(t, { ...base, type, ys: type === "scatter" ? [3] : [2], x: type === "scatter" ? 2 : 0 }), type, { width: 640, height: 360, title: "Sales <2026>" });
      expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')).toBe(true);
      expect(svg).toContain("Sales &lt;2026&gt;");
      expect(svg).not.toContain("NaN");
    }
  });
});
