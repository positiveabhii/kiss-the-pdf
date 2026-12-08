// Copied from kissthepdf-web/src/features/tools/utilities/units.test.ts by scripts/sync-from-web.mjs (source sha256 faa41740791b).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { QUANTITIES, convert, formatValue } from "./units";

const close = (a: number, b: number, rel = 1e-12) => expect(Math.abs(a - b)).toBeLessThanOrEqual(Math.abs(b) * rel + 1e-15);

describe("unit converter", () => {
  it("length uses exact international definitions", () => {
    close(convert("length", 1, "in", "cm"), 2.54);
    close(convert("length", 1, "mi", "km"), 1.609344);
    close(convert("length", 1, "m", "ft"), 3.280839895013123);
    close(convert("length", 1, "ly", "m"), 9460730472580800);
    close(convert("length", 1, "pc", "ly"), 3.261563777, 1e-9);
  });

  it("weight", () => {
    close(convert("weight", 1, "kg", "lb"), 2.2046226218487757);
    close(convert("weight", 1, "st", "kg"), 6.35029318);
    close(convert("weight", 1, "tola", "g"), 11.6638038);
    close(convert("weight", 1, "ozt", "g"), 31.1034768);
  });

  it("temperature uses offsets", () => {
    close(convert("temperature", 100, "c", "f"), 212);
    close(convert("temperature", -40, "f", "c"), -40);
    close(convert("temperature", 0, "k", "c"), -273.15);
    close(convert("temperature", 98.6, "f", "c"), 37);
    close(convert("temperature", 0, "c", "r"), 491.67);
  });

  it("area including Indian units", () => {
    close(convert("area", 1, "acre", "ft2"), 43560);
    close(convert("area", 1, "cent", "ft2"), 435.6);
    close(convert("area", 1, "guntha", "ft2"), 1089);
    close(convert("area", 1, "ha", "acre"), 2.471053814671653);
    close(convert("area", 1, "ground", "m2"), 222.967296);
  });

  it("volume", () => {
    close(convert("volume", 1, "gal_us", "l"), 3.785411784);
    close(convert("volume", 1, "gal_uk", "l"), 4.54609);
    close(convert("volume", 1, "floz_us", "ml"), 29.5735295625);
    close(convert("volume", 1, "bbl", "gal_us"), 42);
  });

  it("speed, time, data", () => {
    close(convert("speed", 100, "kmh", "mph"), 62.13711922373339);
    close(convert("speed", 1, "kn", "kmh"), 1.852);
    close(convert("time", 1, "d", "min"), 1440);
    close(convert("data", 1, "tb", "gib"), 931.3225746154785);
    close(convert("data", 1, "gib", "mib"), 1024);
    close(convert("data", 1, "byte", "bit"), 8);
  });

  it("pressure, energy, power", () => {
    close(convert("pressure", 1, "psi", "pa"), 6894.757293168361);
    close(convert("pressure", 1, "atm", "mmhg"), 760.0000000, 1e-6);
    close(convert("pressure", 1, "bar", "psi"), 14.503773773, 1e-9);
    close(convert("energy", 1, "kcal", "kj"), 4.184);
    close(convert("energy", 1, "kwh", "mj"), 3.6);
    close(convert("power", 1, "hp", "w"), 745.6998715822702);
    close(convert("power", 1, "ps", "w"), 735.49875);
    close(convert("power", 1, "tr", "kw"), 3.516852842066667);
  });

  it("fuel economy is reciprocal where needed", () => {
    close(convert("fuel", 20, "kml", "l100km"), 5);
    close(convert("fuel", 5, "l100km", "kml"), 20);
    close(convert("fuel", 1, "mpg_us", "kml"), 0.425143707, 1e-8);
    close(convert("fuel", 30, "mpg_us", "l100km"), 7.84049, 1e-5);
    close(convert("fuel", 1, "mpg_us", "mpg_uk"), 1.200949925, 1e-9);
  });

  it("angle", () => {
    close(convert("angle", Math.PI, "rad", "deg"), 180);
    close(convert("angle", 1, "turn", "grad"), 400);
  });

  it("round-trips every unit", () => {
    for (const q of QUANTITIES) {
      for (const u of q.units) {
        const there = convert(q, 12.5, u.id, q.units[0].id);
        close(convert(q, there, q.units[0].id, u.id), 12.5, 1e-9);
      }
    }
  });

  it("formats values", () => {
    expect(formatValue(1234.5, 10, "en-US")).toBe("1,234.5");
    expect(formatValue(100000, 10, "en-IN")).toBe("1,00,000");
    expect(formatValue(1.5e-9, 6, "en-US")).toBe("1.5 × 10^-9");
    expect(formatValue(Infinity)).toBe("∞");
  });
});
