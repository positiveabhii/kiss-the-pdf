import { describe, expect, it } from "vitest";
import {
  dateToExcelSerial,
  dateToJulian,
  excelSerialToDate,
  generateRandomDates,
  isLeapYear,
  julianToDate,
  leapYearsInRange,
  nearestLeapYears,
} from "./date-extra";

describe("date-extra", () => {
  it("checks leap years and ranges correctly", () => {
    expect(isLeapYear(2024)).toBe(true);
    expect(isLeapYear(2000)).toBe(true);
    expect(isLeapYear(1900)).toBe(false);
    expect(isLeapYear(2100)).toBe(false);
    expect(nearestLeapYears(2025)).toEqual({ prev: 2024, next: 2028 });
    expect(leapYearsInRange(1996, 2004)).toEqual([1996, 2000, 2004]);
  });

  it("converts Excel serial dates (1900 & 1904 systems)", () => {
    expect(excelSerialToDate(1).isoDate).toBe("1900-01-01");
    expect(excelSerialToDate(60).is1900BugDate).toBe(true);
    expect(excelSerialToDate(45658).isoDate).toBe("2025-01-01");
    expect(dateToExcelSerial("2025-01-01")).toBe(45658);
    expect(dateToExcelSerial("2025-01-01 12:00:00")).toBeCloseTo(45658.5, 6);
    expect(excelSerialToDate(0, "1904").isoDate).toBe("1904-01-01");
  });

  it("converts between Gregorian dates and Julian Days", () => {
    const j2000 = dateToJulian("2000-01-01 12:00:00");
    expect(j2000.jd).toBe(2451545);
    expect(j2000.mjd).toBe(51544.5);
    expect(j2000.ordinal).toBe("2000-001");

    const back = julianToDate(2451545);
    expect(back.isoDate).toBe("2000-01-01");
  });

  it("generates unique sorted random dates", () => {
    const dates = generateRandomDates("2026-01-01", "2026-01-10", 5, { weekdaysOnly: true, unique: true, sort: "asc" });
    expect(dates).toHaveLength(5);
    expect(new Set(dates).size).toBe(5);
    for (let i = 1; i < dates.length; i++) expect(dates[i] >= dates[i - 1]).toBe(true);
  });
});
