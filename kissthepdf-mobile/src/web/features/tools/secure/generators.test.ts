// Copied from kissthepdf-web/src/features/tools/secure/generators.test.ts by scripts/sync-from-web.mjs (source sha256 b7095225296d).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { EFF_LARGE_WORDLIST } from "./eff-wordlist";
import {
  CHARSETS,
  encodeKey,
  encodedLength,
  makePassphrase,
  makePin,
  passphraseEntropy,
  pinSpace,
  randomBytes,
  randomString,
  resolveAlphabet,
  uniqueChars,
  weakPinReason,
} from "./generators";

describe("EFF wordlist", () => {
  it("is the complete, unique 7,776-word list", () => {
    expect(EFF_LARGE_WORDLIST).toHaveLength(7776);
    expect(new Set(EFF_LARGE_WORDLIST).size).toBe(7776);
    expect(EFF_LARGE_WORDLIST[0]).toBe("abacus");
    expect(EFF_LARGE_WORDLIST[7775]).toBe("zoom");
    expect(EFF_LARGE_WORDLIST.every((w) => /^[a-z-]+$/.test(w))).toBe(true);
  });
});

describe("passphrases", () => {
  const base = { words: 6, separator: "-", capitalisation: "lower" as const, addNumber: false, addSymbol: false };
  it("uses the requested number of list words", () => {
    const p = makePassphrase(EFF_LARGE_WORDLIST, base);
    const parts = p.split("-");
    // Some EFF words contain a hyphen ("drop-down"), so join-split can give more parts; check by walking the list instead.
    expect(parts.length).toBeGreaterThanOrEqual(6);
    const spaced = makePassphrase(EFF_LARGE_WORDLIST, { ...base, separator: " " });
    expect(spaced.split(" ")).toHaveLength(6);
    for (const w of spaced.split(" ")) expect(EFF_LARGE_WORDLIST).toContain(w);
  });
  it("applies capitalisation, number and symbol", () => {
    const t = makePassphrase(EFF_LARGE_WORDLIST, { ...base, separator: " ", capitalisation: "title" });
    for (const w of t.split(" ")) expect(w[0]).toBe(w[0].toUpperCase());
    const u = makePassphrase(EFF_LARGE_WORDLIST, { ...base, capitalisation: "upper" });
    expect(u).toBe(u.toUpperCase());
    const n = makePassphrase(EFF_LARGE_WORDLIST, { ...base, separator: " ", addNumber: true, addSymbol: true });
    expect((n.match(/\d/g) ?? []).length).toBe(1);
    expect(/[!#$%&*+=?@^_~]/.test(n) || (n.match(/-/g) ?? []).length > 0).toBe(true);
  });
  it("computes entropy exactly", () => {
    expect(passphraseEntropy(7776, base)).toBeCloseTo(6 * 12.925, 2);
    expect(passphraseEntropy(7776, { ...base, capitalisation: "random" })).toBeCloseTo(6 * 12.925 + 6, 2);
    expect(passphraseEntropy(7776, { ...base, addNumber: true })).toBeCloseTo(6 * 12.925 + Math.log2(60), 2);
  });
  it("rejects zero words", () => {
    expect(() => makePassphrase(EFF_LARGE_WORDLIST, { ...base, words: 0 })).toThrow();
  });
});

describe("random strings", () => {
  it("draws only from the alphabet with the right length", () => {
    const a = resolveAlphabet("hex", "");
    const s = randomString(a, 64, "key_");
    expect(s).toMatch(/^key_[0-9a-f]{64}$/);
  });
  it("de-duplicates custom alphabets by code point", () => {
    expect(uniqueChars("aab😀😀")).toEqual(["a", "b", "😀"]);
    const s = randomString(resolveAlphabet("custom", "😀x"), 20);
    expect(Array.from(s)).toHaveLength(20);
    expect(Array.from(s).every((c) => c === "😀" || c === "x")).toBe(true);
    expect(() => resolveAlphabet("custom", "aaa")).toThrow();
  });
  it("has sane presets", () => {
    expect(CHARSETS.base58.chars).toHaveLength(58);
    expect(CHARSETS.base32.chars).toHaveLength(32);
    expect(CHARSETS.crockford.chars).toHaveLength(32);
    expect(CHARSETS.urlSafe.chars).toHaveLength(64);
    expect(CHARSETS.printable.chars).toHaveLength(94);
  });
  it("is roughly uniform", () => {
    const counts = new Map<string, number>();
    for (const c of randomString(["a", "b", "c", "d"], 40000)) counts.set(c, (counts.get(c) ?? 0) + 1);
    for (const v of counts.values()) expect(Math.abs(v - 10000)).toBeLessThan(600);
  });
});

describe("secret keys", () => {
  it("encodes known bytes", () => {
    const b = new Uint8Array([0xfb, 0xff, 0x00, 0x10]);
    expect(encodeKey(b, "hex")).toBe("fbff0010");
    expect(encodeKey(b, "base64")).toBe("+/8AEA==");
    expect(encodeKey(b, "base64url")).toBe("-_8AEA");
  });
  it("predicts encoded lengths", () => {
    for (const bits of [128, 192, 256, 384, 512]) {
      for (const enc of ["hex", "base64", "base64url"] as const) {
        expect(encodeKey(randomBytes(bits / 8), enc)).toHaveLength(encodedLength(bits, enc));
      }
    }
  });
  it("fills large buffers", () => {
    const b = randomBytes(70000);
    expect(b.subarray(66000).some((x) => x !== 0)).toBe(true);
  });
});

describe("PINs", () => {
  it("flags weak patterns", () => {
    expect(weakPinReason("0000")).toMatch(/same/);
    expect(weakPinReason("1234")).toMatch(/Ascending/);
    expect(weakPinReason("8901")).toMatch(/Ascending/);
    expect(weakPinReason("9876")).toMatch(/Descending/);
    expect(weakPinReason("2580")).toBeTruthy();
    expect(weakPinReason("1212")).toBeTruthy();
    expect(weakPinReason("1990")).toMatch(/year/);
    expect(weakPinReason("0412")).toMatch(/date/);
    expect(weakPinReason("123123")).toBeTruthy();
    expect(weakPinReason("3827")).toBeNull();
    expect(weakPinReason("740395")).toBeNull();
  });
  it("generates PINs that avoid them", () => {
    for (let i = 0; i < 200; i++) {
      const p = makePin(4, true);
      expect(p).toMatch(/^\d{4}$/);
      expect(weakPinReason(p)).toBeNull();
    }
    expect(makePin(8, false)).toMatch(/^\d{8}$/);
  });
  it("counts the remaining space", () => {
    expect(pinSpace(4, false)).toBe(10000);
    const strong = pinSpace(4, true);
    expect(strong).toBeGreaterThan(7000);
    expect(strong).toBeLessThan(10000);
  });
});
