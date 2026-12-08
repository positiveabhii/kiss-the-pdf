// Copied from kissthepdf-web/src/features/tools/business/commerce/gst-rates.test.ts by scripts/sync-from-web.mjs (source sha256 2df10c4ebd5e).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";

import { addTax, GST_SLABS as FROM_FORMULAS, gstSplit } from "./formulas";
import { GST_ALL_RATES, GST_DEFAULT_RATE, GST_OTHER_RATE_USE, GST_OTHER_RATES, GST_RATE_SOURCE, GST_RATES_CHECKED, GST_SLAB_USE, GST_SLABS, GST_SOURCES, gstRateNote, gstRatesAsOf } from "./gst-rates";

describe("Indian GST rates (GST 2.0, from 22 Sep 2025)", () => {
  it("offers the current slabs: 5%, 18% and 40% plus the special 0, 0.25, 1.5 and 3% rates", () => {
    expect([...GST_SLABS]).toEqual([0, 0.25, 1.5, 3, 5, 18, 40]);
    expect(FROM_FORMULAS).toBe(GST_SLABS);
  });

  it("offers 12% and 28% as valid rates with a note on when they apply, not as 'old' for everyone", () => {
    expect(GST_SLABS).not.toContain(12);
    expect(GST_SLABS).not.toContain(28);
    expect([...GST_OTHER_RATES]).toEqual([12, 28]);
    expect(GST_ALL_RATES).toEqual([0, 0.25, 1.5, 3, 5, 12, 18, 28, 40]);
    expect(GST_OTHER_RATE_USE[12]).toMatch(/bricks/);
    expect(GST_OTHER_RATE_USE[28]).toMatch(/31 Jan 2026/);
    expect(`${GST_OTHER_RATE_USE[12]} ${GST_OTHER_RATE_USE[28]}`).not.toMatch(/old rate/i);
    expect(gstRateNote(12)).toMatch(/still applies/);
    expect(gstRateNote(12)).toContain("14/2025");
    expect(gstRateNote(28)).toMatch(/until 31 Jan 2026/);
    expect(gstRateNote(28)).toMatch(/40% from 1 Feb 2026/);
    expect(gstRateNote(18)).toBeUndefined();
    expect(gstRateNote(7.5)).toBeUndefined();
  });

  it("never claims the 12% and 28% slabs were simply removed", () => {
    const line = gstRatesAsOf();
    expect(line).not.toMatch(/removed|are gone|no longer/i);
    expect(line).toMatch(/12% still applies/);
    expect(line).toMatch(/28% applied to tobacco and pan masala until 31 Jan 2026/);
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
    for (const src of Object.values(GST_SOURCES)) expect(src.url).toMatch(/^https:\/\/(www\.)?(taxinformation\.cbic\.gov\.in|pib\.gov\.in|gstcouncil\.gov\.in|comtax\.wb\.gov\.in)\//);
    expect(GST_SOURCES.tobacco.label).toContain("19/2025");
    expect(GST_SOURCES.rule46.url).toContain("rule46");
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
