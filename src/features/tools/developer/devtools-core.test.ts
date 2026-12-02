import { describe, expect, it } from "vitest";
import { bitLength, fitWidth, fromTwosComplement, group, parseInBase, toBase, twosComplement } from "./base-core";
import { digest, encodeDigest, hmac, inputBytes, matchesExpected, type HashAlg } from "./hash-core";
import { bigWords, humanSpan, idBits, idsForCollision, nanoid, NANOID_ALPHABET, parseUuid, styleUuid, uuidV4, uuidV7Batch } from "./id-core";
import { dayOfYear, isoInZone, isoWeek, parseTime, rfc2822, zonedToUtc, zoneOffset } from "./time-core";

const enc = (s: string) => new TextEncoder().encode(s);
const hexOf = async (alg: HashAlg, s: string) => encodeDigest(await digest(alg, enc(s)), "hex");

describe("hashes (FIPS 180 / RFC 1321 vectors)", () => {
  it("MD5", async () => {
    expect(await hexOf("MD5", "")).toBe("d41d8cd98f00b204e9800998ecf8427e");
    expect(await hexOf("MD5", "abc")).toBe("900150983cd24fb0d6963f7d28e17f72");
    expect(await hexOf("MD5", "The quick brown fox jumps over the lazy dog")).toBe("9e107d9d372bb6826bd81d3542a419d6");
  });
  it("SHA family on 'abc'", async () => {
    expect(await hexOf("SHA-1", "abc")).toBe("a9993e364706816aba3e25717850c26c9cd0d89d");
    expect(await hexOf("SHA-256", "abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
    expect(await hexOf("SHA-384", "abc")).toBe("cb00753f45a35e8bb5a03d699ac65007272c32ab0eded1631a8b605a43ff5bed8086072ba1e7cc2358baeca134c825a7");
    expect(await hexOf("SHA-512", "abc")).toBe(
      "ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f"
    );
  });
  it("hashes UTF-8 bytes, not UTF-16", async () => {
    // SHA-256 of "é" (c3 a9)
    expect(await hexOf("SHA-256", "é".normalize())).toBe(encodeDigest(await digest("SHA-256", Uint8Array.from([0xc3, 0xa9])), "hex"));
  });
  it("HMAC (RFC 2104 / 2202 / 4231 test case 2)", async () => {
    const k = enc("Jefe");
    const d = enc("what do ya want for nothing?");
    const h = async (a: HashAlg) => encodeDigest(await hmac(a, k, d), "hex");
    expect(await h("MD5")).toBe("750c783e6ab0b503eaa86e310a5db738");
    expect(await h("SHA-1")).toBe("effcdf6ae5eb2fa2d27416d5f184df9c259a7c79");
    expect(await h("SHA-256")).toBe("5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843");
    expect(await h("SHA-384")).toBe("af45d2e376484031617f78d2b58a6b1b9c7ef464f5a01b47e42ec3736322445e8e2240ca5e69e2c78b3239ecfab21649");
    expect(await h("SHA-512")).toBe(
      "164b7a7bfcf819e2e395fbe73b56e0a387bd64222e831fd610270cd7ea2505549758bf75c05a994a6d034f65f8f0e6fdcaeab1a34d4a6b4b636e070a38bce737"
    );
  });
  it("HMAC with an empty key matches the zero-padded definition", async () => {
    // HMAC-SHA256("", "") per RFC 2104 padding rules
    expect(encodeDigest(await hmac("SHA-256", new Uint8Array(), new Uint8Array()), "hex")).toBe("b613679a0814d9ec772f95d778c35fc5ff1697c493715653c6c712144292c5ad");
    expect(encodeDigest(await hmac("MD5", new Uint8Array(), new Uint8Array()), "hex")).toBe("74e6f7298a9c2d168935f58c001bad88");
  });
  it("encodes digests and compares with expected values", async () => {
    const b = await digest("MD5", enc("abc"));
    expect(encodeDigest(b, "HEX")).toBe("900150983CD24FB0D6963F7D28E17F72");
    expect(encodeDigest(b, "base64")).toBe("kAFQmDzST7DWlj99KOF/cg==");
    expect(encodeDigest(b, "base64url")).toBe("kAFQmDzST7DWlj99KOF_cg");
    expect(matchesExpected(b, " 900150983CD24FB0D6963F7D28E17F72 ")).toBe(true);
    expect(matchesExpected(b, "kAFQmDzST7DWlj99KOF_cg")).toBe(true);
    expect(matchesExpected(b, "900150983cd24fb0d6963f7d28e17f73")).toBe(false);
  });
  it("reads hex and Base64 input bytes", () => {
    expect(Array.from(inputBytes("0x61 62", "hex"))).toEqual([0x61, 0x62]);
    expect(Array.from(inputBytes("YWI=", "base64"))).toEqual([0x61, 0x62]);
    expect(() => inputBytes("abc", "hex")).toThrow(/odd/);
    expect(() => inputBytes("zz", "hex")).toThrow(/not hex/);
  });
});

describe("number bases", () => {
  it("parses with prefixes, separators and signs", () => {
    expect(parseInBase("0xFF", 16).value).toBe(BigInt(255));
    expect(parseInBase("0b1010_1010", 0)).toEqual({ value: BigInt(170), base: 2 });
    expect(parseInBase("-0o17", 0).value).toBe(-BigInt(15));
    expect(parseInBase("1 000 000", 10).value).toBe(BigInt(1000000));
    expect(parseInBase("zz", 36).value).toBe(BigInt(1295));
  });
  it("explains invalid digits", () => {
    expect(() => parseInBase("102", 2)).toThrow(/"2" is not a base-2 digit \(position 3\)/);
    expect(() => parseInBase("1.5", 10)).toThrow(/whole numbers/);
  });
  it("is exact beyond 2^53", () => {
    const big = parseInBase("18446744073709551615", 10).value;
    expect(toBase(big, 16)).toBe("ffffffffffffffff");
    expect(toBase(BigInt(2) ** BigInt(128), 36, true)).toBe("F5LXX1ZZ5PNORYNQGLHZMSP34");
  });
  it("two's complement", () => {
    expect(toBase(twosComplement(-BigInt(1), 8), 2)).toBe("11111111");
    expect(toBase(twosComplement(-BigInt(128), 8), 16)).toBe("80");
    expect(toBase(twosComplement(-BigInt(42), 32), 16)).toBe("ffffffd6");
    expect(() => twosComplement(-BigInt(129), 8)).toThrow(/does not fit/);
    expect(fromTwosComplement(BigInt(0xff), 8)).toBe(-BigInt(1));
    expect(fromTwosComplement(BigInt(0x7f), 8)).toBe(BigInt(127));
    expect(fitWidth(-BigInt(129))).toBe(16);
    expect(fitWidth(BigInt(127))).toBe(8);
  });
  it("groups digits and measures bits", () => {
    expect(group("11110000", 4)).toBe("1111 0000");
    expect(group("-1000000", 3, ",")).toBe("-1,000,000");
    expect(bitLength(BigInt(255))).toBe(8);
    expect(bitLength(BigInt(0))).toBe(0);
  });
});

describe("UUIDs (RFC 9562 examples)", () => {
  it("decodes the v7 example timestamp", () => {
    const u = parseUuid("017F22E2-79B0-7CC3-98C4-DC0C0C07398F");
    expect(u.version).toBe(7);
    expect(new Date(u.timestampMs!).toISOString()).toBe("2022-02-22T19:22:22.000Z");
  });
  it("decodes the v1 and v6 examples to the same instant", () => {
    const v1 = parseUuid("C232AB00-9414-11EC-B3C8-9F6BDECED846");
    const v6 = parseUuid("{1EC9414C-232A-6B00-B3C8-9F6BDECED846}");
    expect(v1.version).toBe(1);
    expect(v6.version).toBe(6);
    expect(new Date(v1.timestampMs!).toISOString()).toBe("2022-02-22T19:22:22.000Z");
    expect(v6.timestampMs).toBe(v1.timestampMs);
    expect(v1.clockSeq).toBe(0x33c8);
    expect(v1.node).toBe("9f:6b:de:ce:d8:46");
  });
  it("handles nil, max, URN and invalid input", () => {
    expect(parseUuid("00000000-0000-0000-0000-000000000000").versionName).toBe("Nil UUID");
    expect(parseUuid("urn:uuid:ffffffff-ffff-ffff-ffff-ffffffffffff").versionName).toBe("Max UUID");
    expect(parseUuid("550e8400e29b41d4a716446655440000").version).toBe(4);
    expect(() => parseUuid("550e8400-e29b-41d4-a716-44665544000")).toThrow(/Not a UUID/);
    expect(() => parseUuid("550e84-00e29b-41d4-a716-446655440000")).toThrow(/Not a UUID/);
  });
  it("generates valid v4", () => {
    for (let i = 0; i < 50; i++) {
      const u = uuidV4();
      expect(u).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    }
  });
  it("generates sortable v7 in bulk within one millisecond", () => {
    const now = () => 1645557742000;
    const ids = uuidV7Batch(5000, now);
    expect([...ids].sort()).toEqual(ids);
    expect(new Set(ids).size).toBe(5000);
    for (const u of ids.slice(0, 20)) {
      expect(u).toMatch(/^017f22e2-79b[0-9a-f]-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    }
    expect(parseUuid(ids[0]).timestampMs).toBe(1645557742000);
  });
  it("styles output", () => {
    const u = "017f22e2-79b0-7cc3-98c4-dc0c0c07398f";
    expect(styleUuid(u, { upper: true, braces: true, hyphens: true, urn: false })).toBe("{017F22E2-79B0-7CC3-98C4-DC0C0C07398F}");
    expect(styleUuid(u, { upper: false, braces: false, hyphens: false, urn: true })).toBe("urn:uuid:017f22e279b07cc398c4dc0c0c07398f");
  });
});

describe("Nano ID", () => {
  it("uses the default alphabet and size", () => {
    const id = nanoid(21);
    expect(id).toHaveLength(21);
    for (const c of id) expect(NANOID_ALPHABET).toContain(c);
  });
  it("is unbiased for a non-power-of-two alphabet", () => {
    const counts: Record<string, number> = { a: 0, b: 0, c: 0 };
    const s = nanoid(30000, "abc");
    for (const c of s) counts[c]++;
    for (const v of Object.values(counts)) expect(Math.abs(v - 10000)).toBeLessThan(600);
  });
  it("rejects bad alphabets", () => {
    expect(() => nanoid(5, "aaaa")).toThrow(/2 different/);
  });
  it("matches the well-known collision estimate (21 chars, 1000 IDs/s: ~41 million years to 1%)", () => {
    const bits = idBits(64, 21);
    expect(bits).toBe(126);
    const n = idsForCollision(bits, 0.01);
    expect(n / 1e18).toBeCloseTo(1.3076, 3);
    expect(humanSpan(n / 1000)).toBe("41.4 million years");
  });
  it("formats spans", () => {
    expect(humanSpan(3 * 86400)).toBe("3 days");
    expect(humanSpan(0.2)).toBe("less than a second");
    expect(bigWords(1500)).toBe("1.5 thousand");
  });
});

describe("timestamps", () => {
  it("detects the unit from the digit count", () => {
    expect(parseTime("1700000000").ms).toBe(1700000000000);
    expect(parseTime("1700000000123").ms).toBe(1700000000123);
    expect(parseTime("1700000000123456").ms).toBe(1700000000123.456);
    expect(parseTime("1700000000123456789").ms).toBeCloseTo(1700000000123.456, 3);
    expect(parseTime("1700000000", "ms").ms).toBe(1700000000);
    expect(parseTime("-86400").ms).toBe(-86400000);
  });
  it("parses ISO 8601 and RFC 2822", () => {
    expect(parseTime("2024-05-01T12:00:00Z").ms).toBe(Date.UTC(2024, 4, 1, 12));
    expect(parseTime("2024-05-01 12:00:00+05:30").ms).toBe(Date.UTC(2024, 4, 1, 6, 30));
    expect(parseTime("Wed, 01 May 2024 12:00:00 GMT").ms).toBe(Date.UTC(2024, 4, 1, 12));
    expect(() => parseTime("next tuesday-ish")).toThrow(/Not recognised/);
  });
  it("formats in a zone (India has no DST, New York does)", () => {
    const ms = Date.UTC(2024, 4, 1, 12);
    expect(zoneOffset(ms, "Asia/Kolkata")).toBe(330);
    expect(isoInZone(ms, "Asia/Kolkata")).toBe("2024-05-01T17:30:00.000+05:30");
    expect(isoInZone(ms, "UTC", false)).toBe("2024-05-01T12:00:00Z");
    expect(rfc2822(ms, "America/New_York")).toBe("Wed, 01 May 2024 08:00:00 -0400");
    expect(rfc2822(Date.UTC(2024, 0, 1, 12), "America/New_York")).toBe("Mon, 01 Jan 2024 07:00:00 -0500");
  });
  it("converts wall-clock time in a zone to UTC, including DST edges", () => {
    expect(zonedToUtc(2024, 5, 1, 17, 30, 0, "Asia/Kolkata").ms).toBe(Date.UTC(2024, 4, 1, 12));
    const gap = zonedToUtc(2024, 3, 10, 2, 30, 0, "America/New_York");
    expect(gap.gap).toBe(true);
    expect(new Date(gap.ms).toISOString()).toBe("2024-03-10T07:30:00.000Z"); // 03:30 EDT
    const amb = zonedToUtc(2024, 11, 3, 1, 30, 0, "America/New_York");
    expect(amb.ambiguous).toBe(true);
    expect(new Date(amb.ms).toISOString()).toBe("2024-11-03T05:30:00.000Z"); // first 01:30 (EDT)
  });
  it("ISO week and day of year", () => {
    expect(isoWeek(2021, 1, 3)).toEqual({ week: 53, year: 2020 });
    expect(isoWeek(2024, 12, 30)).toEqual({ week: 1, year: 2025 });
    expect(dayOfYear(2024, 12, 31)).toBe(366);
  });
});
