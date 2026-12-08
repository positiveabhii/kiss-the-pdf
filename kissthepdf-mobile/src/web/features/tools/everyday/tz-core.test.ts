// Copied from kissthepdf-web/src/features/tools/everyday/tz-core.test.ts by scripts/sync-from-web.mjs (source sha256 a6f93751b5aa).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { allZones, offsetLabel, searchZones, zonedToEpoch, zoneOffset, wallTime } from "./tz-core";

describe("zoneOffset", () => {
  it("returns fixed and DST offsets", () => {
    expect(zoneOffset(Date.UTC(2026, 6, 1), "Asia/Kolkata")).toBe(330);
    expect(zoneOffset(Date.UTC(2026, 6, 1), "Asia/Kathmandu")).toBe(345);
    expect(zoneOffset(Date.UTC(2026, 0, 15), "America/New_York")).toBe(-300);
    expect(zoneOffset(Date.UTC(2026, 6, 15), "America/New_York")).toBe(-240);
    expect(zoneOffset(Date.UTC(2026, 0, 15), "Australia/Sydney")).toBe(660);
    expect(zoneOffset(Date.UTC(2026, 6, 15), "Australia/Sydney")).toBe(600);
  });
});

describe("zonedToEpoch", () => {
  it("converts a wall time to an instant", () => {
    const r = zonedToEpoch(2026, 12, 2, 9, 30, "Asia/Kolkata");
    expect(new Date(r.epochMs).toISOString()).toBe("2026-12-02T04:00:00.000Z");
    expect(r.gap || r.ambiguous).toBe(false);
  });
  it("detects the spring-forward gap", () => {
    // US clocks jump 02:00 → 03:00 on 2026-03-08.
    const r = zonedToEpoch(2026, 3, 8, 2, 30, "America/New_York");
    expect(r.gap).toBe(true);
    expect(wallTime(r.epochMs, "America/New_York").hour).toBe(3);
  });
  it("detects the fall-back overlap and picks the first", () => {
    // 01:30 happens twice on 2026-11-01 in New York.
    const r = zonedToEpoch(2026, 11, 1, 1, 30, "America/New_York");
    expect(r.ambiguous).toBe(true);
    expect(new Date(r.epochMs).toISOString()).toBe("2026-11-01T05:30:00.000Z");
  });
});

describe("zone lists", () => {
  it("includes preferred names and UTC", () => {
    const z = allZones();
    expect(z).toContain("UTC");
    expect(z).toContain("Asia/Kolkata");
    expect(z).not.toContain("Asia/Calcutta");
  });
  it("searches cities, aliases and abbreviations", () => {
    const z = allZones();
    expect(searchZones("mumbai", z)[0].zone).toBe("Asia/Kolkata");
    expect(searchZones("pst", z)[0].zone).toBe("America/Los_Angeles");
    expect(searchZones("tokyo", z)[0].zone).toBe("Asia/Tokyo");
    expect(searchZones("Reykjavik", z).some((o) => o.zone === "Atlantic/Reykjavik")).toBe(true);
  });
  it("labels offsets", () => {
    expect(offsetLabel(330)).toBe("UTC+5:30");
    expect(offsetLabel(-300)).toBe("UTC−5");
  });
});

describe("zoneTag", () => {
  it("drops redundant GMT+x abbreviations", async () => {
    const { zoneTag, zoneLabel } = await import("./tz-core");
    expect(zoneTag(Date.UTC(2026, 0, 15), "America/New_York")).toBe("EST · UTC−5");
    expect(zoneTag(Date.UTC(2026, 0, 15), "Asia/Dubai")).toBe("UTC+4");
    expect(zoneTag(Date.UTC(2026, 0, 15), "Europe/London")).toBe("GMT · UTC+0");
    expect(zoneLabel("Asia/Kolkata")).toBe("New Delhi");
  });
});
