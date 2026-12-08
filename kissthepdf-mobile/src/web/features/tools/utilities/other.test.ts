// Copied from kissthepdf-web/src/features/tools/utilities/other.test.ts by scripts/sync-from-web.mjs (source sha256 ef150d1f4561).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { BAR, fromRoman, romanSteps, toRoman } from "./roman";
import { bmi, bmiBand, bmrMifflin, cmToFtIn, ftInToCm, IDEAL_FORMULAS, idealWeight, navyBodyFat, WHO_BANDS, ASIAN_BANDS, waterLitres, bodyFatCategory } from "./health";
import { diffYMD, nextBirthday, totalDays, weekday } from "./age";
import { clock, fuelLitres, parseDuration, slabCharge, splits } from "./practical";
import { cgpaToPercent, cumulative, gpa, letterGrade, neededOnFinal, percentToCgpa } from "./grades";
import { decode, encode, eSeries, formatOhms, parseOhms } from "./resistor";

describe("roman numerals", () => {
  it("converts both ways", () => {
    expect(toRoman(1994)).toBe("MCMXCIV");
    expect(toRoman(2026)).toBe("MMXXVI");
    expect(toRoman(3999)).toBe("MMMCMXCIX");
    expect(fromRoman("mcmxciv")).toBe(1994);
    expect(fromRoman("XLII")).toBe(42);
  });
  it("vinculum for large numbers", () => {
    expect(toRoman(4000, true)).toBe(`I${BAR}V${BAR}`);
    expect(toRoman(3999999, true)).toBe(`M${BAR}M${BAR}M${BAR}C${BAR}M${BAR}X${BAR}C${BAR}I${BAR}X${BAR}CMXCIX`);
    expect(fromRoman(`I${BAR}V${BAR}CCC`)).toBe(4300);
    expect(fromRoman("(IV)CCC")).toBe(4300);
    expect(() => toRoman(4000)).toThrow(/vinculum/);
    expect(() => toRoman(4000000, true)).toThrow();
  });
  it("rejects invalid forms with a reason", () => {
    expect(() => fromRoman("IIII")).toThrow(/three times/);
    expect(() => fromRoman("IC")).toThrow(/XCIX/);
    expect(() => fromRoman("VV")).toThrow(/never repeated/);
    expect(() => fromRoman("MMMM")).toThrow();
    expect(() => fromRoman("ABC")).toThrow(/not a Roman/);
    expect(() => toRoman(0)).toThrow();
    expect(romanSteps(14)).toEqual(["10 = X", "4 = IV"]);
  });
});

describe("health", () => {
  it("BMI and bands", () => {
    expect(bmi(70, 175)).toBeCloseTo(22.857, 3);
    expect(bmiBand(22.86, WHO_BANDS).label).toBe("Healthy weight");
    expect(bmiBand(24, ASIAN_BANDS).label).toBe("Overweight");
    expect(bmiBand(41, WHO_BANDS).label).toBe("Obesity class III");
  });
  it("unit helpers", () => {
    expect(ftInToCm(5, 10)).toBeCloseTo(177.8, 10);
    expect(cmToFtIn(177.8)).toEqual([5, 10]);
  });
  it("Mifflin–St Jeor", () => {
    expect(bmrMifflin("male", 70, 175, 30)).toBe(1648.75);
    expect(bmrMifflin("female", 60, 165, 30)).toBe(1320.25);
  });
  it("US Navy body fat", () => {
    // Male 178 cm, neck 38, waist 86: 495 / 1.0595 − 450 ≈ 17.2 %
    expect(navyBodyFat("male", 178, 38, 86)).toBeCloseTo(17.2, 1);
    expect(navyBodyFat("female", 165, 33, 75, 100)).toBeCloseTo(29.43, 2); // 495 / 1.03246 − 450
    expect(bodyFatCategory("male", 17.2)).toBe("Fitness");
    expect(() => navyBodyFat("male", 178, 40, 38)).toThrow();
  });
  it("ideal weight formulas at 5 ft 10 in male", () => {
    const cm = ftInToCm(5, 10);
    const r = Object.fromEntries(IDEAL_FORMULAS.map((f) => [f.id, idealWeight(f, "male", cm)]));
    expect(r.robinson).toBeCloseTo(71, 6);
    expect(r.devine).toBeCloseTo(73, 6);
    expect(r.miller).toBeCloseTo(70.3, 6);
    expect(r.hamwi).toBeCloseTo(75, 6);
  });
  it("water", () => {
    expect(waterLitres(70, 0, false)).toBeCloseTo(2.45, 10);
    expect(waterLitres(70, 60, true)).toBeCloseTo(3.45, 10);
  });
});

describe("age", () => {
  it("exact difference", () => {
    expect(diffYMD("1990-05-15", "2026-12-02")).toEqual({ years: 36, months: 6, days: 17 });
    expect(diffYMD("2000-01-31", "2000-03-01")).toEqual({ years: 0, months: 1, days: 1 });
    expect(diffYMD("2000-02-29", "2001-02-28")).toEqual({ years: 1, months: 0, days: 0 });
    expect(diffYMD("2026-12-02", "2026-12-02")).toEqual({ years: 0, months: 0, days: 0 });
    expect(totalDays("2000-01-01", "2001-01-01")).toBe(366);
    expect(() => diffYMD("2030-01-01", "2026-01-01")).toThrow();
    expect(() => diffYMD("2023-02-29", "2026-01-01")).toThrow(/not a real date/);
  });
  it("next birthday and weekday", () => {
    expect(nextBirthday("1990-05-15", "2026-12-02")).toEqual({ date: "2027-05-15", daysAway: 164, turning: 37 });
    expect(nextBirthday("1990-12-02", "2026-12-02").daysAway).toBe(0);
    expect(nextBirthday("2000-02-29", "2026-12-02").date).toBe("2027-02-28");
    expect(nextBirthday("2000-02-29", "2026-12-02", "mar1").date).toBe("2027-03-01");
    expect(weekday("1969-07-20")).toBe("Sunday");
  });
});

describe("practical", () => {
  it("fuel", () => {
    expect(fuelLitres(300, 15, "kml")).toBe(20);
    expect(fuelLitres(300, 6, "l100km")).toBe(18);
    expect(fuelLitres(160.9344, 25, "mpg_us")).toBeCloseTo(15.141647136, 8);
  });
  it("slab tariff", () => {
    const r = slabCharge(250, [
      { upto: 100, rate: 3 },
      { upto: 200, rate: 5 },
      { upto: null, rate: 7 },
    ]);
    expect(r.total).toBe(300 + 500 + 350);
    expect(r.parts.map((p) => p.units)).toEqual([100, 100, 50]);
    expect(slabCharge(50, [{ upto: 100, rate: 3 }, { upto: null, rate: 5 }]).total).toBe(150);
    expect(() => slabCharge(150, [{ upto: 100, rate: 3 }])).toThrow();
  });
  it("durations and splits", () => {
    expect(parseDuration("1:05:30")).toBe(3930);
    expect(parseDuration("25:00")).toBe(1500);
    expect(parseDuration("45")).toBe(2700);
    expect(parseDuration("1h 5m")).toBe(3900);
    expect(parseDuration("abc")).toBeNaN();
    expect(clock(3725)).toBe("1:02:05");
    expect(clock(300)).toBe("5:00");
    expect(splits(2.5, 750).map((s) => s.time)).toEqual([300, 600, 750]);
  });
});

describe("grades", () => {
  it("cgpa conversions", () => {
    expect(cgpaToPercent(8.6, 9.5, 10)).toBeCloseTo(81.7, 10);
    expect(percentToCgpa(81.7, 9.5, 10)).toBeCloseTo(8.6, 10);
    expect(() => cgpaToPercent(11, 9.5, 10)).toThrow();
  });
  it("gpa and cumulative", () => {
    const g = gpa([
      { credits: 3, points: 4 },
      { credits: 4, points: 3 },
      { credits: 1, points: 2 },
    ]);
    expect(g.gpa).toBe(26 / 8);
    expect(cumulative(3.5, 30, g)).toBeCloseTo((105 + 26) / 38, 12);
  });
  it("final exam needed", () => {
    expect(neededOnFinal(85, 90, 20)).toBe(110);
    expect(neededOnFinal(80, 80, 40)).toBeCloseTo(80, 10);
    expect(letterGrade(91)).toBe("A−");
    expect(letterGrade(59)).toBe("F");
  });
});

describe("resistor", () => {
  it("decodes", () => {
    expect(decode(["yellow", "violet", "red", "gold"])).toEqual({ ohms: 4700, tolerance: 5, tempco: undefined });
    expect(decode(["brown", "black", "black", "red", "brown"]).ohms).toBe(10000);
    expect(decode(["orange", "orange", "black", "brown", "brown", "red"])).toEqual({ ohms: 3300, tolerance: 1, tempco: 50 });
    expect(decode(["brown", "black", "gold", "gold"]).ohms).toBe(1);
  });
  it("encodes and parses", () => {
    expect(encode(4700, 4, "gold")).toEqual(["yellow", "violet", "red", "gold"]);
    expect(encode(parseOhms("4k7"), 5, "brown")).toEqual(["yellow", "violet", "black", "brown", "brown"]);
    expect(encode(0.47, 4, "gold")).toEqual(["yellow", "violet", "silver", "gold"]);
    expect(encode(10, 4, "gold")).toEqual(["brown", "black", "black", "gold"]);
    expect(() => encode(4750, 4, "gold")).toThrow();
    expect(parseOhms("2.2M")).toBe(2200000);
    expect(parseOhms("1R5")).toBe(1.5);
    expect(formatOhms(4700)).toBe("4.7 kΩ");
    expect(eSeries(4700)).toBe("E12");
    expect(eSeries(5100)).toBe("E24");
    expect(eSeries(4750)).toBe(null);
  });
});
