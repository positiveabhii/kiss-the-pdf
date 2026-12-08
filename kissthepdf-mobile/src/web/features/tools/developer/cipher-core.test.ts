// Copied from kissthepdf-web/src/features/tools/developer/cipher-core.test.ts by scripts/sync-from-web.mjs (source sha256 03b733334f0d).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { bruteForce, caesar, rot47, rotate } from "./cipher-core";

describe("rotation ciphers", () => {
  it("ROT13 is its own inverse", () => {
    expect(rotate("Hello, World!", "rot13")).toBe("Uryyb, Jbeyq!");
    expect(rotate("Uryyb, Jbeyq!", "rot13")).toBe("Hello, World!");
  });
  it("Caesar shift 3 (the classic example)", () => {
    expect(caesar("THE QUICK BROWN FOX JUMPS OVER THE LAZY DOG", 3)).toBe("WKH TXLFN EURZQ IRA MXPSV RYHU WKH ODCB GRJ");
    expect(rotate("Wkh", "caesar", 3, true)).toBe("The");
    expect(rotate("xyz 789", "caesar", 3, false, true)).toBe("abc 012");
  });
  it("ROT5 and ROT18", () => {
    expect(rotate("2026", "rot5")).toBe("7571");
    expect(rotate("Abc 123", "rot18")).toBe("Nop 678");
  });
  it("ROT47", () => {
    expect(rot47("Hello, World!")).toBe("w6==@[ (@C=5P");
    expect(rot47(rot47("The Quick ~ 123"))).toBe("The Quick ~ 123");
  });
  it("keeps non-Latin text", () => {
    expect(rotate("héllo 😀", "rot13")).toBe("uéyyb 😀");
  });
  it("brute force finds the English shift", () => {
    const rows = bruteForce(caesar("Meet me near the old bridge at seven tonight", 7));
    expect(rows).toHaveLength(25);
    expect(rows.find((r) => r.best)?.shift).toBe(7);
  });
});
