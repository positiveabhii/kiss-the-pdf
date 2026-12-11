import { describe, expect, it } from "vitest";
import {
  bodySurfaceArea,
  creditCardPayoff,
  depreciationSchedule,
  loanPayoffComparison,
  overtimePay,
  pregnancyTimeline,
  shiftMinutes,
  workWeekSummary,
} from "./extra-formulas";

describe("extra-formulas", () => {
  it("computes credit card payoff and detects insufficient payment", () => {
    const r = creditCardPayoff(5000, 18, 200);
    expect(r.neverPaysOff).toBe(false);
    expect(r.months).toBe(32);
    expect(r.totalInterest).toBeCloseTo(1313.96, 2);

    const fail = creditCardPayoff(5000, 24, 50);
    expect(fail.neverPaysOff).toBe(true);
  });

  it("computes loan payoff savings with extra payment and lump sum", () => {
    const res = loanPayoffComparison(200000, 6, 360, 200, 10000);
    expect(res.newMonths).toBeLessThan(260);
    expect(res.interestSaved).toBeGreaterThan(70000);
    expect(res.monthsSaved).toBeGreaterThan(100);
  });

  it("computes SL, DDB and SYD depreciation correctly", () => {
    const sl = depreciationSchedule(10000, 1000, 5, "sl");
    expect(sl.depreciableBase).toBe(9000);
    expect(sl.rows[0].expense).toBe(1800);
    expect(sl.rows[4].endValue).toBe(1000);

    const ddb = depreciationSchedule(10000, 1000, 5, "ddb", 2);
    expect(ddb.rows[0].expense).toBe(4000);
    expect(ddb.rows[4].endValue).toBeCloseTo(1000, 6);

    const syd = depreciationSchedule(10000, 1000, 5, "syd");
    expect(syd.rows[0].expense).toBe(3000);
    expect(syd.rows[4].endValue).toBeCloseTo(1000, 6);
  });

  it("computes overtime pay and weekly work hours", () => {
    const ot = overtimePay(25, 40, 6, 1.5, 2, 2);
    expect(ot.regularPay).toBe(1000);
    expect(ot.overtimePayAmount).toBe(225);
    expect(ot.doubleTimePay).toBe(100);
    expect(ot.totalPay).toBe(1325);

    expect(shiftMinutes("22:00", "06:30", 30)).toBe(480);
    const week = workWeekSummary(
      [
        { label: "Mon", start: "09:00", end: "18:00", breakMinutes: 60 },
        { label: "Tue", start: "09:00", end: "18:00", breakMinutes: 60 },
        { label: "Wed", start: "09:00", end: "18:00", breakMinutes: 60 },
        { label: "Thu", start: "09:00", end: "18:00", breakMinutes: 60 },
        { label: "Fri", start: "09:00", end: "19:00", breakMinutes: 60 },
      ],
      20,
      40,
      1.5
    );
    expect(week.totalHours).toBe(41);
    expect(week.regularHours).toBe(40);
    expect(week.overtimeHours).toBe(1);
    expect(week.grossPay).toBe(830);
  });

  it("computes BSA and pregnancy timeline", () => {
    const bsa = bodySurfaceArea(70, 175);
    expect(bsa.mosteller).toBeCloseTo(1.8447, 3);
    expect(bsa.duBois).toBeCloseTo(1.848, 2);

    const preg = pregnancyTimeline("lmp", "2026-01-01", 28, "2026-03-12");
    expect(preg.dueDate).toBe("2026-10-08");
    expect(preg.weeks).toBe(10);
    expect(preg.daysRemainder).toBe(0);
    expect(preg.trimester).toBe(1);
  });
});
