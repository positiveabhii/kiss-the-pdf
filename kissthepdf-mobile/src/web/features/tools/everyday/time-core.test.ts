// Copied from kissthepdf-web/src/features/tools/everyday/time-core.test.ts by scripts/sync-from-web.mjs (source sha256 8aa0b1a445a2).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies say @mobile-adapted.
import { describe, expect, it } from "vitest";
import { bestRelativeUnit, formatClock, formatHMS, formatTokens, iso8601, parseDuration, rfc2822, strftime, sumDurations, utcParts } from "./time-core";

describe("parseDuration", () => {
  it("reads clock and unit forms", () => {
    expect(parseDuration("1:30:15")).toBe(5415);
    expect(parseDuration("1:30")).toBe(5400);
    expect(parseDuration("1h 30m")).toBe(5400);
    expect(parseDuration("2d 4h")).toBe(187200);
    expect(parseDuration("1.5h")).toBe(5400);
    expect(parseDuration("45")).toBe(2700);
    expect(parseDuration("45", "s")).toBe(45);
    expect(parseDuration("-0:15")).toBe(-900);
    expect(parseDuration("3 hours and 5 minutes")).toBe(11100);
  });
  it("rejects nonsense", () => {
    expect(parseDuration("1:75")).toBeNull();
    expect(parseDuration("abc")).toBeNull();
    expect(parseDuration("5 parsecs")).toBeNull();
  });
});

describe("formatting durations", () => {
  it("formats h:mm:ss beyond 24 h", () => {
    expect(formatHMS(93784)).toBe("26:03:04");
    expect(formatHMS(93784, { days: true })).toBe("1d 02:03:04");
    expect(formatHMS(-61)).toBe("-0:01:01");
  });
  it("formats a stopwatch clock", () => {
    expect(formatClock(61_230)).toBe("01:01.23");
    expect(formatClock(3_723_456, 3)).toBe("1:02:03.456");
  });
  it("sums a list", () => {
    const r = sumDurations("1:30\n45m\n0:20:30\nbad");
    expect(r.total).toBe(5400 + 2700 + 1230);
    expect(r.invalid).toEqual(["bad"]);
  });
});

describe("pattern formatting", () => {
  // 2026-12-02T09:05:07.089Z, a Wednesday.
  const p = utcParts(Date.UTC(2026, 11, 2, 9, 5, 7, 89));
  it("strftime", () => {
    expect(strftime(p, "%Y-%m-%d %H:%M:%S")).toBe("2026-12-02 09:05:07");
    expect(strftime(p, "%A, %B %-d %Y %I:%M %p")).toBe("Wednesday, December 2 2026 09:05 AM");
    expect(strftime(p, "%j %V %G %u %w %z %s %%")).toBe("336 49 2026 3 3 +0000 1796202307 %");
  });
  it("tokens", () => {
    expect(formatTokens(p, "YYYY-MM-DD HH:mm:ss.SSS")).toBe("2026-12-02 09:05:07.089");
    expect(formatTokens(p, "dddd, MMMM Do YYYY [at] h:mm A")).toBe("Wednesday, December 2nd 2026 at 9:05 AM");
    expect(formatTokens(p, "ddd D MMM YY Z")).toBe("Wed 2 Dec 26 +00:00");
  });
  it("standard formats", () => {
    expect(iso8601(p)).toBe("2026-12-02T09:05:07Z");
    expect(iso8601({ ...p, offset: 330 })).toBe("2026-12-02T09:05:07+05:30");
    expect(rfc2822({ ...p, offset: -300 })).toBe("Wed, 02 Dec 2026 09:05:07 -0500");
  });
});

describe("bestRelativeUnit", () => {
  it("chooses natural units", () => {
    expect(bestRelativeUnit(-30_000)).toEqual({ value: -30, unit: "second" });
    expect(bestRelativeUnit(3 * 86400_000)).toEqual({ value: 3, unit: "day" });
    expect(bestRelativeUnit(-14 * 86400_000)).toEqual({ value: -2, unit: "week" });
    expect(bestRelativeUnit(400 * 86400_000)).toEqual({ value: 1, unit: "year" });
  });
});

describe("parseInstant", () => {
  it("reads timestamps, ISO and zone-less local times", async () => {
    const { parseInstant } = await import("./DateFormatter");
    expect(parseInstant("1796202307", "UTC", 0)).toBe(1796202307000);
    expect(parseInstant("1796202307089", "UTC", 0)).toBe(1796202307089);
    expect(parseInstant("2026-12-02T09:05:07Z", "Asia/Kolkata", 0)).toBe(Date.UTC(2026, 11, 2, 9, 5, 7));
    expect(parseInstant("2026-12-02 14:35:07", "Asia/Kolkata", 0)).toBe(Date.UTC(2026, 11, 2, 9, 5, 7));
    expect(parseInstant("Wed, 02 Dec 2026 09:05:07 GMT", "UTC", 0)).toBe(Date.UTC(2026, 11, 2, 9, 5, 7));
    expect(parseInstant("garbage", "UTC", 0)).toBeNull();
  });
});
