import { describe, expect, it } from "vitest";
import { CITIES, wallTime as webWallTime, zoneOffset as webZoneOffset } from "@web/features/tools/everyday/tz-core";
import { formatTokens } from "@web/features/tools/everyday/time-core";
import { ZONES, availableZones } from "./zones";
import { clockText, dateText, isValidZone, nextTransition, parseEnUs, wallTime, zoneOffset, zonedParts, zonedToEpoch, zoneTag } from "./safe-tz";
import { addLap, clockPlusDuration, countdownPresets, lapExtremes, lapsCsv, parseInstant, parseLocalInput, shiftDate, stripNotes, upcomingPhaseEnds } from "./time-utils";

describe("static zone list", () => {
  it("has no duplicates, includes UTC and every city zone the website searches", () => {
    expect(new Set(ZONES).size).toBe(ZONES.length);
    expect(ZONES.length).toBeGreaterThan(350);
    expect(ZONES).toContain("UTC");
    for (const c of CITIES) expect(ZONES, c.zone).toContain(c.zone);
  });
  it("uses the preferred modern spellings", () => {
    for (const old of ["Asia/Calcutta", "Asia/Saigon", "Europe/Kiev", "Asia/Katmandu"]) expect(ZONES).not.toContain(old);
    expect(ZONES).toContain("Asia/Kolkata");
    expect(ZONES).toContain("Europe/Kyiv");
  });
  it("every listed zone is valid in Node's Intl", () => {
    expect(availableZones().length).toBe(ZONES.length);
    expect(isValidZone("Mars/Olympus_Mons")).toBe(false);
  });
});

describe("safe wall time", () => {
  const t = Date.UTC(2026, 11, 8, 9, 5, 7); // Tue 8 Dec 2026 09:05:07 UTC
  it("matches the website's tz-core everywhere", () => {
    for (const z of ["Asia/Kolkata", "America/New_York", "Europe/London", "Australia/Lord_Howe", "Asia/Kathmandu", "Pacific/Chatham", "UTC"]) {
      const a = wallTime(t, z);
      const b = webWallTime(t, z);
      expect({ ...a, ok: undefined }).toEqual({ ...b, ok: undefined });
      expect(zoneOffset(t, z)).toBe(webZoneOffset(t, z));
    }
  });
  it("knows IST and New York offsets", () => {
    expect(zoneOffset(t, "Asia/Kolkata")).toBe(330);
    expect(zoneOffset(t, "America/New_York")).toBe(-300);
    expect(zoneOffset(Date.UTC(2026, 6, 1), "America/New_York")).toBe(-240);
  });
  it("falls back to UTC (flagged) for an unknown zone instead of throwing", () => {
    const w = wallTime(t, "Not/AZone");
    expect(w.ok).toBe(false);
    expect(w.hour).toBe(9);
  });
  it("parses en-US format() text when formatToParts is unavailable", () => {
    expect(parseEnUs("Tue, 12/8/2026, 14:05:09")).toEqual({ weekday: 2, month: 12, day: 8, year: 2026, hour: 14, minute: 5, second: 9 });
    expect(parseEnUs("garbage")).toBeNull();
  });
  it("resolves wall times, DST gaps and overlaps", () => {
    expect(zonedToEpoch(2026, 12, 8, 14, 35, "Asia/Kolkata").epochMs).toBe(t + 0 - 7000);
    const gap = zonedToEpoch(2026, 3, 8, 2, 30, "America/New_York");
    expect(gap.gap).toBe(true);
    const amb = zonedToEpoch(2026, 11, 1, 1, 30, "America/New_York");
    expect(amb.ambiguous).toBe(true);
    expect(amb.epochMs).toBe(Date.UTC(2026, 10, 1, 5, 30));
  });
  it("finds the next DST change", () => {
    const tr = nextTransition(Date.UTC(2026, 0, 1), "Europe/London");
    expect(tr).not.toBeNull();
    const exact = Date.UTC(2026, 2, 29, 1, 0);
    expect(tr!.at).toBeGreaterThanOrEqual(exact);
    expect(tr!.at - exact).toBeLessThan(60_000);
    expect(tr!.to - tr!.from).toBe(60);
    expect(nextTransition(Date.UTC(2026, 0, 1), "Asia/Kolkata")).toBeNull();
  });
  it("formats clocks, dates, tags and DateParts", () => {
    expect(clockText({ hour: 14, minute: 5, second: 9 }, false, true)).toBe("14:05:09");
    expect(clockText({ hour: 0, minute: 5, second: 0 }, true)).toBe("12:05 AM");
    expect(dateText(wallTime(t, "UTC"), true)).toBe("Tue, 8 Dec 2026");
    expect(zoneTag(t, "Asia/Kolkata")).toMatch(/UTC\+5:30$/);
    expect(formatTokens(zonedParts(t, "Asia/Kolkata"), "YYYY-MM-DD HH:mm:ss Z")).toBe("2026-12-08 14:35:07 +05:30");
  });
});

describe("stopwatch laps", () => {
  it("records laps and splits, and finds best/worst", () => {
    let laps = addLap([], 1000);
    laps = addLap(laps, 2500);
    laps = addLap(laps, 3200);
    expect(laps.map((l) => l.lap)).toEqual([1000, 1500, 700]);
    expect(laps.map((l) => l.split)).toEqual([1000, 2500, 3200]);
    expect(lapExtremes(laps)).toEqual({ best: 700, worst: 1500 });
    expect(lapExtremes(laps.slice(0, 1))).toEqual({ best: -1, worst: -1 });
    expect(lapsCsv(laps).split("\n")).toHaveLength(4);
    expect(lapsCsv(laps).split("\n")[2]).toBe("2,00:01.500,00:02.500,1500,2500");
  });
});

describe("date and time inputs", () => {
  it("parses local date-times and rejects impossible dates", () => {
    expect(parseLocalInput("2026-12-08 14:30")).toBe(new Date(2026, 11, 8, 14, 30).getTime());
    expect(parseLocalInput("2026-12-08")).toBe(new Date(2026, 11, 8).getTime());
    expect(parseLocalInput("2026-02-31")).toBeNaN();
    expect(parseLocalInput("8/12/2026")).toBeNaN();
  });
  it("parses instants like the website's Date Formatter", () => {
    expect(parseInstant("now", "UTC", 42)).toBe(42);
    expect(parseInstant("1796202307", "UTC", 0)).toBe(1796202307000);
    expect(parseInstant("1796202307123", "UTC", 0)).toBe(1796202307123);
    expect(parseInstant("2026-12-02T09:30:00Z", "Asia/Kolkata", 0)).toBe(Date.UTC(2026, 11, 2, 9, 30));
    expect(parseInstant("2026-12-02 15:00", "Asia/Kolkata", 0)).toBe(Date.UTC(2026, 11, 2, 9, 30));
    expect(parseInstant("not a date", "UTC", 0)).toBeNull();
  });
  it("adds durations to a time of day", () => {
    expect(clockPlusDuration("09:00", "7:45", "add", "m")).toMatchObject({ label: "16:45:00", twelve: "4:45 PM", dayShift: 0 });
    expect(clockPlusDuration("22:00", "3h", "add", "m")).toMatchObject({ label: "01:00:00", dayShift: 1 });
    expect(clockPlusDuration("01:00", "90", "sub", "m")).toMatchObject({ label: "23:30:00", dayShift: -1 });
    expect(clockPlusDuration("25:00", "1h", "add", "m")).toHaveProperty("error");
    expect(stripNotes("1:00 (lunch)\n2h # meeting")).toBe("1:00\n2h");
  });
  it("shifts dates by calendar units", () => {
    const from = new Date(2026, 0, 31, 12).getTime();
    expect(shiftDate(from, 1, "day", "ahead").getDate()).toBe(1);
    expect(shiftDate(from, 2, "year", "ago").getFullYear()).toBe(2024);
  });
  it("only offers future countdown presets", () => {
    const now = new Date(2026, 11, 8, 10).getTime();
    const p = countdownPresets(now);
    expect(p.length).toBeGreaterThanOrEqual(3);
    for (const x of p) expect(x.at).toBeGreaterThan(now);
    expect(p.find((x) => x.label === "New Year")?.title).toBe("New Year 2027");
  });
});

describe("pomodoro alert schedule", () => {
  const s = { focus: 25, short: 5, long: 15, longEvery: 4 };
  it("lists only the current phase end without auto-start", () => {
    expect(upcomingPhaseEnds("focus", 0, s, 1000, false)).toEqual([{ at: 1000, next: "short", minutes: 5 }]);
  });
  it("follows focus, break and long-break rules with auto-start", () => {
    const ends = upcomingPhaseEnds("focus", 2, s, 0, true, 6);
    expect(ends.map((e) => e.next)).toEqual(["short", "focus", "long", "focus", "short", "focus"]);
    const min = 60_000;
    expect(ends.map((e) => e.at)).toEqual([0, 5 * min, 30 * min, 45 * min, 70 * min, 75 * min]);
  });
  it("starts from a break", () => {
    expect(upcomingPhaseEnds("long", 4, s, 0, true, 2).map((e) => e.next)).toEqual(["focus", "short"]);
  });
});
