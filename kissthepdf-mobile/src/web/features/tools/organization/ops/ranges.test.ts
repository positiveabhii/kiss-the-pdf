// Copied from kissthepdf-web/src/features/tools/organization/ops/ranges.test.ts by scripts/sync-from-web.mjs (source sha256 291fa90a79a2).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";

import { UserFacingError } from "../../core/pdf-io";
import { formatPageList, parsePages, parseRangeGroups, rangeLabel, tryParsePages } from "./ranges";

describe("parsePages", () => {
  it("returns [] for blank input", () => {
    expect(parsePages("", 10)).toEqual([]);
    expect(parsePages("   ", 10)).toEqual([]);
  });

  it("parses single pages and closed ranges", () => {
    expect(parsePages("1-3, 5", 10)).toEqual([1, 2, 3, 5]);
    expect(parsePages("4", 10)).toEqual([4]);
  });

  it("expands an open-ended range like 7- to the last page", () => {
    expect(parsePages("7-", 10)).toEqual([7, 8, 9, 10]);
    expect(parsePages("1-3, 5, 8-", 10)).toEqual([1, 2, 3, 5, 8, 9, 10]);
  });

  it("expands a leading-open range like -3 from page 1", () => {
    expect(parsePages("-3", 10)).toEqual([1, 2, 3]);
  });

  it("tolerates spaces around the dash", () => {
    expect(parsePages("7 -", 10)).toEqual([7, 8, 9, 10]);
    expect(parsePages("- 2", 10)).toEqual([1, 2]);
    expect(parsePages("2 - 4", 10)).toEqual([2, 3, 4]);
  });

  it("returns sorted unique pages for overlapping, unordered parts", () => {
    expect(parsePages("5, 1-3, 2, 3-4", 10)).toEqual([1, 2, 3, 4, 5]);
  });

  it("ignores empty parts between commas", () => {
    expect(parsePages("1,,2,", 10)).toEqual([1, 2]);
  });

  it("accepts the last page and a one-page range", () => {
    expect(parsePages("10", 10)).toEqual([10]);
    expect(parsePages("10-", 10)).toEqual([10]);
    expect(parsePages("4-4", 10)).toEqual([4]);
  });

  it("throws a UserFacingError for a page past the end", () => {
    expect(() => parsePages("11", 10)).toThrow(UserFacingError);
    expect(() => parsePages("11", 10)).toThrow('"11" isn\'t a valid page or range for a 10-page PDF');
  });

  it("throws for a range that ends past the last page", () => {
    expect(() => parsePages("2-20", 10)).toThrow(UserFacingError);
    expect(() => parsePages("2-20", 10)).toThrow('"2-20"');
  });

  it("throws for page 0 and for a reversed range", () => {
    expect(() => parsePages("0", 10)).toThrow(UserFacingError);
    expect(() => parsePages("0-2", 10)).toThrow(UserFacingError);
    expect(() => parsePages("3-1", 10)).toThrow(UserFacingError);
  });

  it("throws for an open range that starts past the end", () => {
    expect(() => parsePages("12-", 10)).toThrow(UserFacingError);
  });

  it("throws for non-numeric input and a bare dash", () => {
    expect(() => parsePages("abc", 10)).toThrow(UserFacingError);
    expect(() => parsePages("-", 10)).toThrow(UserFacingError);
    expect(() => parsePages("1, x-3", 10)).toThrow(UserFacingError);
  });

  it("mentions the valid bounds in the error message", () => {
    expect(() => parsePages("99", 7)).toThrow("Use numbers between 1 and 7");
  });
});

describe("tryParsePages", () => {
  it("returns the pages and no error for valid input", () => {
    expect(tryParsePages("2, 4-", 5)).toEqual({ pages: [2, 4, 5], error: null });
  });

  it("returns no pages and no error for blank input", () => {
    expect(tryParsePages("", 5)).toEqual({ pages: [], error: null });
  });

  it("returns the message instead of throwing for invalid input", () => {
    const r = tryParsePages("9", 5);
    expect(r.pages).toEqual([]);
    expect(r.error).toContain('"9" isn\'t a valid page or range for a 5-page PDF');
  });
});

describe("parseRangeGroups", () => {
  it("returns one group per comma-separated part", () => {
    expect(parseRangeGroups("1-3, 4-6", 10)).toEqual([
      { start: 1, end: 3 },
      { start: 4, end: 6 },
    ]);
  });

  it("treats a single page as a one-page group", () => {
    expect(parseRangeGroups("5", 10)).toEqual([{ start: 5, end: 5 }]);
  });

  it("supports open ends on either side", () => {
    expect(parseRangeGroups("7-", 10)).toEqual([{ start: 7, end: 10 }]);
    expect(parseRangeGroups("-3", 10)).toEqual([{ start: 1, end: 3 }]);
    expect(parseRangeGroups("7 -, - 2", 10)).toEqual([
      { start: 7, end: 10 },
      { start: 1, end: 2 },
    ]);
  });

  it("keeps the typed order and allows overlaps", () => {
    expect(parseRangeGroups("8-10, 1-9, 9", 10)).toEqual([
      { start: 8, end: 10 },
      { start: 1, end: 9 },
      { start: 9, end: 9 },
    ]);
  });

  it("skips empty parts", () => {
    expect(parseRangeGroups(" 1-2, , 3 ,", 5)).toEqual([
      { start: 1, end: 2 },
      { start: 3, end: 3 },
    ]);
  });

  it("throws when nothing was entered", () => {
    expect(() => parseRangeGroups("", 10)).toThrow(UserFacingError);
    expect(() => parseRangeGroups(" , ", 10)).toThrow("Enter at least one page range");
  });

  it("throws for out-of-range pages, naming the bad part", () => {
    expect(() => parseRangeGroups("1-3, 9-12", 10)).toThrow('"9-12" isn\'t a valid range for a 10-page PDF');
    expect(() => parseRangeGroups("11", 10)).toThrow(UserFacingError);
    expect(() => parseRangeGroups("11-", 10)).toThrow(UserFacingError);
    expect(() => parseRangeGroups("0-2", 10)).toThrow(UserFacingError);
  });

  it("throws for reversed ranges", () => {
    expect(() => parseRangeGroups("6-2", 10)).toThrow(UserFacingError);
  });

  it("throws for malformed parts", () => {
    for (const bad of ["abc", "-", "1-3-5", "2 3", "1.5", "2x"]) {
      expect(() => parseRangeGroups(bad, 10), bad).toThrow(UserFacingError);
    }
  });
});

describe("formatPageList / rangeLabel", () => {
  it("collapses consecutive pages into ranges", () => {
    expect(formatPageList([1, 2, 3, 5, 8, 9])).toBe("1-3, 5, 8-9");
  });

  it("sorts and de-duplicates first", () => {
    expect(formatPageList([9, 2, 1, 2, 8])).toBe("1-2, 8-9");
    expect(formatPageList([])).toBe("");
  });

  it("round-trips through parsePages", () => {
    const pages = [1, 2, 3, 6, 9, 10];
    expect(parsePages(formatPageList(pages), 10)).toEqual(pages);
  });

  it("labels groups for file names", () => {
    expect(rangeLabel({ start: 5, end: 5 })).toBe("p5");
    expect(rangeLabel({ start: 1, end: 3 })).toBe("p1-3");
  });
});
