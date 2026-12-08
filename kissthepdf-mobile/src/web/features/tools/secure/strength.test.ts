// Copied from kissthepdf-web/src/features/tools/secure/strength.test.ts by scripts/sync-from-web.mjs (source sha256 783a4b05d012).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { estimate, humanTime, poolSize } from "./strength";

const kinds = (pw: string) => estimate(pw).sequence.map((m) => m.kind);

describe("password strength", () => {
  it("rates the most common passwords as worst", () => {
    for (const pw of ["password", "123456", "qwerty", "iloveyou", "letmein"]) {
      const r = estimate(pw);
      expect(r.score).toBe(0);
      expect(r.guesses).toBeLessThan(1000);
    }
  });
  it("sees through capitalisation and l33t", () => {
    expect(estimate("Password").score).toBe(0);
    expect(estimate("P@ssw0rd").score).toBeLessThanOrEqual(1);
    expect(estimate("M0nk3y").sequence[0].label).toMatch(/substitutions/);
  });
  it("detects sequences, repeats, keyboard walks and dates", () => {
    expect(kinds("abcdefgh")).toEqual(["sequence"]);
    expect(kinds("98765")).toContain("sequence");
    expect(kinds("zzzzzzzzzz")).toEqual(["repeat"]);
    expect(kinds("xkcdxkcdxkcd")).toEqual(["repeat"]);
    expect(kinds("zxcvbnm,./")).toContain("keyboard");
    expect(kinds("3edc4rfv")).toContain("keyboard");
    expect(kinds("12/05/1990")).toEqual(["date"]);
    expect(kinds("19900512")).toEqual(["date"]);
    expect(kinds("tiger1987")).toEqual(["dictionary", "year"]);
  });
  it("treats random strings as strong and long passphrases as strong", () => {
    const r = estimate("k8#Vq2!mZt9@Lw4p");
    expect(r.score).toBe(4);
    expect(r.sequence.every((m) => m.kind === "bruteforce" || m.token.length <= 3)).toBe(true);
    expect(estimate("correct horse battery staple").score).toBeGreaterThanOrEqual(3);
    expect(estimate("vivid-quarry-tremble-oyster-banjo").score).toBe(4);
  });
  it("is monotonic for obvious improvements", () => {
    expect(estimate("monkey").log10).toBeLessThan(estimate("monkey!Rx7#q").log10);
  });
  it("covers every character exactly once", () => {
    for (const pw of ["Tr0ub4dor&3", "summer2024!", "a😀b😀c", "qwerty123qwerty", ""]) {
      const seq = estimate(pw).sequence;
      expect(seq.map((m) => m.token).join("")).toBe(pw);
    }
  });
  it("handles very long input quickly", () => {
    const t = performance.now();
    estimate("a1!".repeat(1000));
    expect(performance.now() - t).toBeLessThan(1500);
  });
  it("formats times and pools", () => {
    expect(humanTime(0.2)).toBe("less than a second");
    expect(humanTime(90)).toBe("2 minutes");
    expect(humanTime(3 * 86400)).toBe("3 days");
    expect(humanTime(5 * 365.25 * 86400)).toBe("5 years");
    expect(humanTime(1e20)).toMatch(/universe|centuries/);
    expect(poolSize("aA1!")).toBe(95);
  });
});
