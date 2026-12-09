import { describe as group, expect, it } from "vitest";
import { buildField, describe, describeField, FIELDS, nextRuns, parseField, splitExpression, validate } from "./cron-core";

group("field round trip", () => {
  it("parses and rebuilds the form-friendly shapes", () => {
    for (const [key, text] of [
      ["minute", "*"],
      ["minute", "*/15"],
      ["minute", "5/10"],
      ["hour", "9-17"],
      ["dow", "1,3,5"],
      ["month", "1,4,7,10"],
    ] as const) {
      const s = parseField(FIELDS[key], text);
      expect(s).not.toBeNull();
      expect(buildField(FIELDS[key], s!)).toBe(text);
    }
  });
  it("reads names and 7 as Sunday", () => {
    expect(parseField(FIELDS.dow, "MON-FRI")).toMatchObject({ mode: "range", from: 1, to: 5 });
    expect(parseField(FIELDS.dow, "7")).toMatchObject({ mode: "specific", values: [0] });
    expect(parseField(FIELDS.month, "jan,dec")).toMatchObject({ values: [1, 12] });
  });
  it("returns null for syntax the form cannot show", () => {
    expect(parseField(FIELDS.dom, "L")).toBeNull();
    expect(parseField(FIELDS.dow, "1#2")).toBeNull();
    expect(parseField(FIELDS.minute, "1-30/5")).toBeNull();
    expect(parseField(FIELDS.minute, "60")).toBeNull();
  });
});

group("validate", () => {
  it("accepts standard expressions", () => {
    for (const e of ["* * * * *", "*/5 9-17 * * MON-FRI", "0 0 1 */3 *", "0 0 L * *", "0 0 * * 1#2", "@daily", "*/10 * * * * *", "0 12 * * 7"]) {
      expect(validate(e), e).toBeNull();
    }
  });
  it("explains common mistakes", () => {
    expect(validate("61 * * * *")).toMatch(/Minute: "61" is out of range. Use 0–59/);
    expect(validate("* 24 * * *")).toMatch(/Hour/);
    expect(validate("* * 0 * *")).toMatch(/Day of month/);
    expect(validate("* * * 13 *")).toMatch(/Month.*JAN–DEC/);
    expect(validate("* * *")).toMatch(/3 fields/);
    expect(validate("0 0 0 1 1 * 2026")).toMatch(/7 fields/);
    expect(validate("@reboot")).toMatch(/once when the cron daemon starts/);
    expect(validate("@sometimes")).toMatch(/Unknown shortcut/);
    expect(validate("0 0 * * 5L")).toBeNull();
    expect(validate("L * * * *")).toMatch(/only allowed in the day fields/);
    expect(validate("5-1 * * * *")).toMatch(/backwards/);
    expect(validate("")).toMatch(/Enter a cron expression/);
  });
});

group("splitExpression", () => {
  it("expands aliases", () => {
    expect(splitExpression("@weekly").parts.join(" ")).toBe("0 0 * * 0");
    expect(splitExpression("  0   9 * * 1 ").parts).toHaveLength(5);
    expect(splitExpression("0 0 9 * * 1").keys[0]).toBe("second");
  });
});

group("describe", () => {
  it("uses plain English", () => {
    expect(describe("*/5 * * * *")).toBe("Every 5 minutes");
    expect(describe("0 9 * * 1-5", true)).toBe("At 09:00, Monday through Friday");
    expect(describe("@reboot")).toMatch(/starts/);
    expect(describeField(FIELDS.dow, "1-5")).toBe("Monday through Friday");
    expect(describeField(FIELDS.minute, "*/15")).toBe("every 15 minutes");
    expect(describeField(FIELDS.dom, "L")).toBe("the last day of the month");
    expect(describeField(FIELDS.dow, "1#2")).toBe("the second Monday of the month");
    expect(describeField(FIELDS.dom, "1,15")).toBe("on day 1, 15");
    expect(describeField(FIELDS.month, "1,7")).toBe("in January, July");
  });
});

group("nextRuns", () => {
  const from = new Date("2026-12-02T00:00:00Z"); // a Wednesday
  it("computes runs in the chosen time zone", () => {
    const runs = nextRuns("0 9 * * 1-5", "Asia/Kolkata", from, 3).map((d) => d.toISOString());
    expect(runs).toEqual(["2026-12-02T03:30:00.000Z", "2026-12-03T03:30:00.000Z", "2026-12-04T03:30:00.000Z"]);
    const ny = nextRuns("0 9 * * 1-5", "America/New_York", from, 2).map((d) => d.toISOString());
    expect(ny).toEqual(["2026-12-02T14:00:00.000Z", "2026-12-03T14:00:00.000Z"]);
  });
  it("handles monthly and leap days", () => {
    expect(nextRuns("0 0 29 2 *", "UTC", from, 1)[0].toISOString()).toBe("2028-02-29T00:00:00.000Z");
    expect(nextRuns("0 0 1 * *", "UTC", from, 2).map((d) => d.toISOString())).toEqual(["2027-01-01T00:00:00.000Z", "2027-02-01T00:00:00.000Z"]);
  });
  it("uses OR when both day fields are restricted, like Vixie cron", () => {
    const runs = nextRuns("0 0 1 * 1", "UTC", from, 6).map((d) => d.toISOString().slice(0, 10));
    expect(runs).toEqual(["2026-12-07", "2026-12-14", "2026-12-21", "2026-12-28", "2027-01-01", "2027-01-04"]);
  });
});
