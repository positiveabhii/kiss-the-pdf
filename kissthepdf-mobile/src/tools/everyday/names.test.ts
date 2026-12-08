import { describe, expect, it } from "vitest";
import { defaultRegion, generateNames, REGIONS } from "./names";

/** Deterministic rng for tests. */
function seeded(seed = 1) {
  // mulberry32
  let a = seed;
  return (max: number) => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * max);
  };
}

describe("random names", () => {
  it("has the website's 22 regions, each with real lists", () => {
    expect(Object.keys(REGIONS)).toHaveLength(22);
    for (const [id, r] of Object.entries(REGIONS)) {
      expect(r.female.length, id).toBeGreaterThanOrEqual(15);
      expect(r.male.length, id).toBeGreaterThanOrEqual(15);
      expect(r.last.length, id).toBeGreaterThanOrEqual(20);
      for (const n of [...r.female, ...r.male, ...r.last]) expect(n.trim(), id).toBe(n);
      if (r.lastFemale) expect(r.lastFemale.length).toBe(r.last.length);
    }
    expect(REGIONS.en_IN.last.length).toBeGreaterThanOrEqual(60);
    expect(REGIONS.nl.last).toContain("van der Meer");
  });

  it("formats names like the website", () => {
    const rng = seeded(7);
    const [full] = generateNames("en_IN", "female", "full", 1, true, rng);
    expect(full.split(" ")).toHaveLength(2);
    expect(REGIONS.en_IN.female).toContain(full.split(" ")[0]);
    expect(generateNames("en_US", "male", "lastFirst", 5, true, seeded(2)).every((n) => /^[^,]+, [^,]+$/.test(n))).toBe(true);
    expect(generateNames("en_US", "male", "initials", 5, true, seeded(3)).every((n) => /^\S\. /.test(n))).toBe(true);
    const [cjk] = generateNames("ja", "male", "full", 1, true, seeded(4));
    expect(cjk).not.toContain(" ");
    expect(REGIONS.ja.last.some((l) => cjk.startsWith(l))).toBe(true);
    const ru = generateNames("ru", "female", "last", 10, true, seeded(5));
    expect(ru.every((l) => REGIONS.ru.lastFemale!.includes(l))).toBe(true);
  });

  it("gives unique names when asked, and stops when the lists run out", () => {
    const names = generateNames("en_GB", "any", "full", 200, true, seeded(9));
    expect(names).toHaveLength(200);
    expect(new Set(names).size).toBe(200);
    const ko = generateNames("ko", "female", "last", 200, true, seeded(10));
    expect(new Set(ko).size).toBe(ko.length);
    expect(ko.length).toBeLessThanOrEqual(REGIONS.ko.last.length);
  });

  it("defaults from the phone's region", () => {
    expect(defaultRegion("IN")).toBe("en_IN");
    expect(defaultRegion("GB")).toBe("en_GB");
    expect(defaultRegion(null)).toBe("en_US");
  });
});
