// Copied from kissthepdf-web/src/features/tools/everyday/random-core.test.ts by scripts/sync-from-web.mjs (source sha256 f71317a12b1b).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { cryptoRng, diceStats, makeTeams, parseDice, parseList, randomNumbers, rollDice, seededRng } from "./random-core";

describe("cryptoRng", () => {
  it("stays in range, including above 2^32", () => {
    for (let i = 0; i < 500; i++) {
      const v = cryptoRng(6);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(6);
      const big = cryptoRng(2 ** 40);
      expect(big).toBeLessThan(2 ** 40);
    }
  });
  it("is roughly uniform", () => {
    const counts = new Array(6).fill(0);
    for (let i = 0; i < 60000; i++) counts[cryptoRng(6)]++;
    for (const c of counts) expect(Math.abs(c - 10000)).toBeLessThan(600);
  });
});

describe("randomNumbers", () => {
  it("generates unique values covering the full range", () => {
    const r = randomNumbers({ min: 1, max: 10, count: 10, unique: true, decimals: 0, sort: "asc" });
    expect(r).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });
  it("respects decimals", () => {
    const r = randomNumbers({ min: 0, max: 1, count: 100, unique: false, decimals: 2, sort: "none" });
    for (const v of r) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
      expect(Math.round(v * 100) / 100).toBe(v);
    }
  });
  it("explains impossible requests", () => {
    expect(() => randomNumbers({ min: 1, max: 5, count: 6, unique: true, decimals: 0, sort: "none" })).toThrow(/Only 5 different values/);
  });
});

describe("dice", () => {
  it("parses notation", () => {
    expect(parseDice("3d6+2")).toEqual([
      { kind: "dice", sign: 1, count: 3, sides: 6, label: "3d6" },
      { kind: "const", sign: 1, value: 2, label: "2" },
    ]);
    expect(parseDice("d%")[0]).toMatchObject({ count: 1, sides: 100 });
    expect(parseDice("2d20kh1")[0]).toMatchObject({ keep: { which: "h", n: 1 } });
    expect(parseDice("4d6dl1")[0]).toMatchObject({ drop: { which: "l", n: 1 } });
    expect(() => parseDice("3x6")).toThrow();
    expect(() => parseDice("2d6 3")).toThrow();
    expect(() => parseDice("2d6dl2")).toThrow();
  });
  it("rolls within bounds and applies keep/drop", () => {
    const rng = seededRng(7);
    for (let i = 0; i < 200; i++) {
      const r = rollDice(parseDice("4d6dl1+1"), rng);
      expect(r.total).toBeGreaterThanOrEqual(4);
      expect(r.total).toBeLessThanOrEqual(19);
      expect(r.terms[0].kept.filter((k) => !k)).toHaveLength(1);
      const min = Math.min(...r.terms[0].rolls);
      expect(r.terms[0].subtotal).toBe(r.terms[0].rolls.reduce((a, b) => a + b, 0) - min);
    }
  });
  it("computes stats", () => {
    expect(diceStats(parseDice("3d6+2"))).toEqual({ min: 5, max: 20, mean: 12.5 });
    expect(diceStats(parseDice("1d20-1d4"))).toEqual({ min: -3, max: 19, mean: 8 });
    const adv = diceStats(parseDice("2d20kh1"));
    expect(adv.mean).toBeGreaterThan(13.4);
    expect(adv.mean).toBeLessThan(14.4); // exact: 13.825
  });
});

describe("lists and teams", () => {
  it("parses lines or commas", () => {
    expect(parseList("Asha\n  Ben \n\nChen")).toEqual(["Asha", "Ben", "Chen"]);
    expect(parseList("Asha, Ben; Chen")).toEqual(["Asha", "Ben", "Chen"]);
  });
  it("balances teams", () => {
    const people = Array.from({ length: 11 }, (_, i) => `P${i}`);
    const t = makeTeams(people, "teams", 3, seededRng(1));
    expect(t.map((x) => x.length).sort()).toEqual([3, 4, 4]);
    expect(t.flat().sort()).toEqual([...people].sort());
    const bySize = makeTeams(people, "size", 2, seededRng(2));
    expect(bySize.length).toBe(6);
    const caps = makeTeams(people, "teams", 2, seededRng(3), ["P0", "P1"]);
    expect(caps.map((x) => x[0]).sort()).toEqual(["P0", "P1"]);
  });
});

describe("wheel", () => {
  it("lands the chosen segment under the pointer", async () => {
    const { spinTarget, segmentAt } = await import("./random-core");
    for (const n of [2, 3, 7, 12, 50]) {
      let rot = 0;
      for (let i = 0; i < n; i++) {
        rot = spinTarget(rot, i, n, 5, 0.5);
        expect(segmentAt(rot, n)).toBe(i);
      }
    }
  });
});
