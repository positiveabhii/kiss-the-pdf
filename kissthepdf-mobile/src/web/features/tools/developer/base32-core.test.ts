// Copied from kissthepdf-web/src/features/tools/developer/base32-core.test.ts by scripts/sync-from-web.mjs (source sha256 5665724ddf63).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { base32Decode, base32Encode, hexToBytes, utf8OrNull } from "./base32-core";

const enc = (s: string) => new TextEncoder().encode(s);
const dec = (b: Uint8Array) => new TextDecoder().decode(b);

// RFC 4648 §10 test vectors.
const BASE32: [string, string][] = [
  ["", ""], ["f", "MY======"], ["fo", "MZXQ===="], ["foo", "MZXW6==="], ["foob", "MZXW6YQ="], ["fooba", "MZXW6YTB"], ["foobar", "MZXW6YTBOI======"],
];
const BASE32HEX: [string, string][] = [
  ["", ""], ["f", "CO======"], ["fo", "CPNG===="], ["foo", "CPNMU==="], ["foob", "CPNMUOG="], ["fooba", "CPNMUOJ1"], ["foobar", "CPNMUOJ1E8======"],
];

describe("Base32 (RFC 4648 §10)", () => {
  it.each(BASE32)("base32(%j) = %j", (plain, coded) => {
    expect(base32Encode(enc(plain))).toBe(coded);
    expect(dec(base32Decode(coded))).toBe(plain);
  });
  it.each(BASE32HEX)("base32hex(%j) = %j", (plain, coded) => {
    expect(base32Encode(enc(plain), "hex")).toBe(coded);
    expect(dec(base32Decode(coded, "hex"))).toBe(plain);
  });
  it("omits padding on request and decodes without it", () => {
    expect(base32Encode(enc("foobar"), "rfc4648", false)).toBe("MZXW6YTBOI");
    expect(dec(base32Decode("mzxw6ytboi"))).toBe("foobar");
    expect(dec(base32Decode("MZXW 6YTB\nOI======"))).toBe("foobar");
  });
  it("Crockford: no padding, folds I/L/O and hyphens", () => {
    expect(base32Encode(enc("foobar"), "crockford")).toBe("CSQPYRK1E8");
    expect(dec(base32Decode("csqp-yrkl-e8", "crockford"))).toBe("foobar");
  });
  it("is UTF-8 correct", () => {
    expect(dec(base32Decode(base32Encode(enc("héllo 😀"))))).toBe("héllo 😀");
  });
  it("reports bad characters and lengths", () => {
    expect(() => base32Decode("MZ1W")).toThrow(/position 3/);
    expect(() => base32Decode("MZXW6Y")).toThrow(/truncated/);
    expect(() => base32Decode("MY==A===")).toThrow(/end/);
  });
  it("hex helpers", () => {
    expect(Array.from(hexToBytes("0x66, 6f 6F"))).toEqual([0x66, 0x6f, 0x6f]);
    expect(() => hexToBytes("abc")).toThrow(/odd/);
    expect(utf8OrNull(Uint8Array.from([0xff]))).toBeNull();
  });
});
