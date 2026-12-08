import { describe, expect, it } from "vitest";
import { alphabetSize, makePassword } from "./password";

const base = { length: 20, upper: true, lower: true, digits: true, symbols: true, noAmbiguous: false };

describe("makePassword", () => {
  it("has the requested length and one of each chosen type", () => {
    for (let i = 0; i < 50; i++) {
      const p = makePassword(base);
      expect(p).toHaveLength(20);
      expect(p).toMatch(/[A-Z]/);
      expect(p).toMatch(/[a-z]/);
      expect(p).toMatch(/[0-9]/);
      expect(p).toMatch(/[^A-Za-z0-9]/);
    }
  });
  it("avoids look-alikes when asked", () => {
    for (let i = 0; i < 50; i++) expect(makePassword({ ...base, noAmbiguous: true })).not.toMatch(/[O0oIl1|`'"]/);
  });
  it("refuses impossible settings", () => {
    expect(() => makePassword({ ...base, upper: false, lower: false, digits: false, symbols: false })).toThrow(/at least one/);
    expect(() => makePassword({ ...base, length: 3 })).toThrow(/at least 4/);
  });
  it("counts the alphabet", () => {
    expect(alphabetSize(base)).toBe(26 + 26 + 10 + 25);
  });
});
