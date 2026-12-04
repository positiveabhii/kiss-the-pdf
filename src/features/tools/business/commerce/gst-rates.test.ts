import { describe, expect, it } from "vitest";

import { addTax, GST_SLABS as FROM_FORMULAS, gstSplit } from "./formulas";
import { GST_DEFAULT_RATE, GST_LEGACY_SLABS, GST_RATE_SOURCE, GST_RATES_CHECKED, GST_SLAB_USE, GST_SLABS, gstRatesAsOf, isLegacyGstRate } from "./gst-rates";

describe("Indian GST rates (GST 2.0, from 22 Sep 2025)", () => {
  it("offers the current slabs: 5%, 18% and 40% plus the special 0, 0.25, 1.5 and 3% rates", () => {
    expect([...GST_SLABS]).toEqual([0, 0.25, 1.5, 3, 5, 18, 40]);
    expect(FROM_FORMULAS).toBe(GST_SLABS);
  });

  it("no longer offers 12% or 28% as current rates, only as legacy ones", () => {
    expect(GST_SLABS).not.toContain(12);
    expect(GST_SLABS).not.toContain(28);
    expect([...GST_LEGACY_SLABS]).toEqual([12, 28]);
    expect(isLegacyGstRate(12)).toBe(true);
    expect(isLegacyGstRate(28)).toBe(true);
    expect(isLegacyGstRate(18)).toBe(false);
  });

  it("describes every slab and defaults to the 18% standard rate", () => {
    for (const r of GST_SLABS) expect(GST_SLAB_USE[r]).toBeTruthy();
    expect(GST_SLABS).toContain(GST_DEFAULT_RATE);
    expect(GST_DEFAULT_RATE).toBe(18);
  });

  it("dates the rates and links an official CBIC source", () => {
    expect(GST_RATES_CHECKED).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(gstRatesAsOf()).toContain("GST rates as of 4 Dec 2026");
    expect(GST_RATE_SOURCE.url).toMatch(/^https:\/\/[a-z.]*cbic\.gov\.in\//);
    expect(GST_RATE_SOURCE.label).toContain("9/2025");
  });

  it("splits the new slabs correctly", () => {
    // 40% on 1,00,000: 40,000 tax; within a state 20% CGST + 20% SGST.
    const r = addTax(100000, 40);
    expect(r.tax).toBeCloseTo(40000, 6);
    expect(gstSplit(r.tax, 40, "intra")).toEqual({ cgst: 20000, sgst: 20000, igst: 0, halfRate: 20 });
    // 1.5% on cut diamonds: 0.75% CGST + 0.75% SGST.
    const d = addTax(200000, 1.5);
    expect(d.tax).toBeCloseTo(3000, 6);
    expect(gstSplit(d.tax, 1.5, "intra").halfRate).toBe(0.75);
    expect(gstSplit(d.tax, 1.5, "inter").igst).toBeCloseTo(3000, 6);
  });
});
