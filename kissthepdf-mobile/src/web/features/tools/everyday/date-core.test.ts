// Copied from kissthepdf-web/src/features/tools/everyday/date-core.test.ts by scripts/sync-from-web.mjs (source sha256 26906eb6f5a3).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import {
  addBusinessDays,
  addMonths,
  countWorkingDays,
  dateDiff,
  dayOfYear,
  isoWeek,
  isoWeekStart,
  isoWeeksInYear,
  parseDateList,
  parseLeadingDate,
  parseYMD,
  usWeek,
  weekday,
  ymdToString,
  type YMD,
} from "./date-core";

const d = (s: string) => parseYMD(s)!;
const cal = (weekend: number[], holidays: string[] = [], alternateSaturdays = false) => ({ weekend: new Set(weekend), holidays: new Set(holidays), alternateSaturdays });

describe("parseYMD", () => {
  it("rejects impossible dates", () => {
    expect(parseYMD("2025-02-29")).toBeNull();
    expect(parseYMD("2024-02-29")).toEqual({ y: 2024, m: 2, d: 29 });
    expect(parseYMD("2026-13-01")).toBeNull();
  });
});

describe("weekday", () => {
  it("knows known days", () => {
    expect(weekday(d("1970-01-01"))).toBe(4); // Thursday
    expect(weekday(d("2026-12-02"))).toBe(3); // Wednesday
    expect(weekday(d("2000-02-29"))).toBe(2); // Tuesday
    expect(weekday(d("1776-07-04"))).toBe(4); // Thursday
  });
});

describe("dateDiff", () => {
  it("counts years, months, days like a calendar", () => {
    expect(dateDiff(d("2000-01-15"), d("2026-12-02"))).toMatchObject({ years: 26, months: 10, days: 17, totalDays: 9818 });
    expect(dateDiff(d("2026-01-31"), d("2026-03-01"))).toMatchObject({ years: 0, months: 1, days: 1, totalDays: 29 });
    expect(dateDiff(d("2024-02-29"), d("2025-02-28"))).toMatchObject({ years: 1, months: 0, days: 0, totalDays: 365 });
  });
  it("handles reversed and inclusive ranges", () => {
    const r = dateDiff(d("2026-12-31"), d("2026-01-01"));
    expect(r.sign).toBe(-1);
    expect(r.totalDays).toBe(364);
    expect(dateDiff(d("2026-01-01"), d("2026-12-31"), true)).toMatchObject({ years: 1, months: 0, days: 0, totalDays: 365 });
  });
  it("splits weeks", () => {
    expect(dateDiff(d("2026-01-01"), d("2026-01-20"))).toMatchObject({ weeks: 2, weekDays: 5 });
  });
});

describe("addMonths", () => {
  it("clamps to month end", () => {
    expect(addMonths(d("2026-01-31"), 1)).toEqual({ y: 2026, m: 2, d: 28 });
    expect(addMonths(d("2024-01-31"), 1)).toEqual({ y: 2024, m: 2, d: 29 });
    expect(addMonths(d("2026-03-15"), -15)).toEqual({ y: 2024, m: 12, d: 15 });
  });
});

describe("business days", () => {
  it("skips weekends", () => {
    expect(ymdToString(addBusinessDays(d("2026-12-04"), 1, cal([0, 6])))).toBe("2026-12-07"); // Fri → Mon
    expect(ymdToString(addBusinessDays(d("2026-12-07"), -1, cal([0, 6])))).toBe("2026-12-04");
    expect(ymdToString(addBusinessDays(d("2026-12-02"), 10, cal([0, 6])))).toBe("2026-12-16");
  });
  it("skips holidays", () => {
    expect(ymdToString(addBusinessDays(d("2026-12-24"), 1, cal([0, 6], ["2026-12-25"])))).toBe("2026-12-28");
  });
  it("counts working days inclusive", () => {
    const r = countWorkingDays(d("2026-12-01"), d("2026-12-31"), cal([0, 6], ["2026-12-25", "2026-12-26"]));
    expect(r.totalDays).toBe(31);
    expect(r.weekendDays).toBe(8);
    expect(r.holidaysOnWorkdays).toEqual(["2026-12-25"]); // the 26th is a Saturday
    expect(r.workingDays).toBe(22);
  });
  it("supports 2nd/4th Saturday off", () => {
    // December 2026 Saturdays: 5, 12, 19, 26 → 12 and 26 are off.
    const r = countWorkingDays(d("2026-12-01"), d("2026-12-31"), cal([0], [], true));
    expect(r.weekendDays).toBe(4 + 2);
    expect(r.workingDays).toBe(25);
  });
});

describe("week numbers", () => {
  const w = (s: string) => isoWeek(d(s));
  it("follows ISO 8601", () => {
    expect(w("2026-12-02")).toMatchObject({ year: 2026, week: 49 });
    expect(w("2021-01-03")).toMatchObject({ year: 2020, week: 53 });
    expect(w("2024-12-30")).toMatchObject({ year: 2025, week: 1 });
    expect(w("2026-01-01")).toMatchObject({ year: 2026, week: 1 });
    expect(isoWeeksInYear(2020)).toBe(53);
    expect(isoWeeksInYear(2026)).toBe(53);
    expect(isoWeeksInYear(2025)).toBe(52);
    expect(ymdToString(isoWeekStart(2026, 1))).toBe("2025-12-29");
  });
  it("follows the US convention", () => {
    expect(usWeek(d("2026-01-01")).week).toBe(1);
    expect(usWeek(d("2026-01-04")).week).toBe(2); // first Sunday after Thu Jan 1
    expect(usWeek(d("2026-12-02")).week).toBe(49);
  });
  it("day of year", () => {
    expect(dayOfYear(d("2026-12-31"))).toBe(365);
    expect(dayOfYear(d("2024-12-31"))).toBe(366);
  });
});

describe("date parsing", () => {
  const ymd = (r: { date: YMD } | null) => (r ? ymdToString(r.date) : null);
  it("reads common formats", () => {
    expect(ymd(parseLeadingDate("2026/12/25 Christmas"))).toBe("2026-12-25");
    expect(ymd(parseLeadingDate("25 Dec 2026"))).toBe("2026-12-25");
    expect(ymd(parseLeadingDate("December 25, 2026"))).toBe("2026-12-25");
    expect(ymd(parseLeadingDate("03/04/2026"))).toBeNull();
    expect(ymd(parseLeadingDate("03/04/2026", true))).toBe("2026-04-03");
    expect(ymd(parseLeadingDate("03/04/2026", false))).toBe("2026-03-04");
  });
  it("parses a holiday list with labels", () => {
    const r = parseDateList("2026-01-26 Republic Day\n# comment\n15 Aug 2026 - Independence Day\nnonsense");
    expect(r.dates.map((x) => [ymdToString(x.date), x.label])).toEqual([
      ["2026-01-26", "Republic Day"],
      ["2026-08-15", "Independence Day"],
    ]);
    expect(r.invalid).toEqual(["nonsense"]);
  });
});
