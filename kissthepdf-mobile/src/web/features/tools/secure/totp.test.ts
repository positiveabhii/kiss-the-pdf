// Copied from kissthepdf-web/src/features/tools/secure/totp.test.ts by scripts/sync-from-web.mjs (source sha256 86fbe3b8d793).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { base32Decode, base32Encode, buildOtpauth, hotp, parseOtpauth, parseSecretInput, totp, type OtpAlgorithm } from "./totp";

const ascii = (s: string) => new TextEncoder().encode(s);

describe("HOTP (RFC 4226 Appendix D)", () => {
  const expected = ["755224", "287082", "359152", "969429", "338314", "254676", "287922", "162583", "399871", "520489"];
  it.each(expected.map((v, i) => [i, v]))("counter %i → %s", async (counter, value) => {
    expect(await hotp(ascii("12345678901234567890"), counter as number)).toBe(value);
  });
});

describe("TOTP (RFC 6238 Appendix B, 8 digits, 30 s)", () => {
  const seeds: Record<OtpAlgorithm, string> = {
    "SHA-1": "12345678901234567890",
    "SHA-256": "12345678901234567890123456789012",
    "SHA-512": "1234567890123456789012345678901234567890123456789012345678901234",
  };
  const table: [number, string, OtpAlgorithm][] = [
    [59, "94287082", "SHA-1"], [59, "46119246", "SHA-256"], [59, "90693936", "SHA-512"],
    [1111111109, "07081804", "SHA-1"], [1111111109, "68084774", "SHA-256"], [1111111109, "25091201", "SHA-512"],
    [1111111111, "14050471", "SHA-1"], [1111111111, "67062674", "SHA-256"], [1111111111, "99943326", "SHA-512"],
    [1234567890, "89005924", "SHA-1"], [1234567890, "91819424", "SHA-256"], [1234567890, "93441116", "SHA-512"],
    [2000000000, "69279037", "SHA-1"], [2000000000, "90698825", "SHA-256"], [2000000000, "38618901", "SHA-512"],
    [20000000000, "65353130", "SHA-1"], [20000000000, "77737706", "SHA-256"], [20000000000, "47863826", "SHA-512"],
  ];
  it.each(table)("T=%i → %s (%s)", async (t, value, alg) => {
    expect(await totp(ascii(seeds[alg]), t, alg, 8, 30)).toBe(value);
  });
});

describe("Base32", () => {
  it("decodes RFC 4648 vectors", () => {
    const dec = (s: string) => new TextDecoder().decode(base32Decode(s));
    expect(dec("MY======")).toBe("f");
    expect(dec("MZXW6===")).toBe("foo");
    expect(dec("MZXW6YTBOI======")).toBe("foobar");
  });
  it("tolerates spaces, lowercase and missing padding", () => {
    expect(base32Encode(base32Decode("gezd gnbv gy3t qojq gezd gnbv gy3t qojq"))).toBe("GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ");
    expect(new TextDecoder().decode(base32Decode("gezdgnbvgy3tqojqgezdgnbvgy3tqojq"))).toBe("12345678901234567890");
  });
  it("encodes without padding", () => {
    expect(base32Encode(ascii("foobar"))).toBe("MZXW6YTBOI");
    expect(base32Encode(ascii("f"))).toBe("MY");
  });
  it("explains invalid characters", () => {
    expect(() => base32Decode("ABC0")).toThrow(/isn't a Base32 character/);
    expect(() => base32Decode("  ")).toThrow(/empty/);
  });
});

describe("otpauth URIs", () => {
  it("parses issuer, account, algorithm, digits and period", () => {
    const c = parseOtpauth("otpauth://totp/ACME%20Co:john.doe@example.com?secret=HXDMVJECJJWSRB3HWIZR4IFUGFTMXBOZ&issuer=ACME%20Co&algorithm=SHA256&digits=8&period=60");
    expect(c.issuer).toBe("ACME Co");
    expect(c.account).toBe("john.doe@example.com");
    expect(c.algorithm).toBe("SHA-256");
    expect(c.digits).toBe(8);
    expect(c.period).toBe(60);
    expect(base32Encode(c.secret)).toBe("HXDMVJECJJWSRB3HWIZR4IFUGFTMXBOZ");
  });
  it("defaults to SHA1, 6 digits, 30 s and takes the issuer from the label", () => {
    const c = parseOtpauth("otpauth://totp/Example:alice?secret=JBSWY3DPEHPK3PXP");
    expect([c.algorithm, c.digits, c.period, c.issuer, c.account]).toEqual(["SHA-1", 6, 30, "Example", "alice"]);
  });
  it("rejects HOTP and missing secrets", () => {
    expect(() => parseOtpauth("otpauth://hotp/x?secret=JBSWY3DPEHPK3PXP&counter=1")).toThrow(/HOTP/);
    expect(() => parseOtpauth("otpauth://totp/x")).toThrow(/secret/);
    expect(() => parseOtpauth("https://example.com")).toThrow(/otpauth/);
  });
  it("round-trips through buildOtpauth", () => {
    const secret = base32Decode("JBSWY3DPEHPK3PXP");
    const uri = buildOtpauth({ secret, algorithm: "SHA-512", digits: 8, period: 45, issuer: "My Site", account: "me@x.io" });
    const c = parseOtpauth(uri);
    expect([c.algorithm, c.digits, c.period, c.issuer, c.account]).toEqual(["SHA-512", 8, 45, "My Site", "me@x.io"]);
    expect(base32Encode(c.secret)).toBe("JBSWY3DPEHPK3PXP");
  });
  it("parseSecretInput accepts a bare secret or a URI", () => {
    expect(parseSecretInput(" jbsw y3dp ehpk 3pxp ").fromUri).toBeUndefined();
    expect(parseSecretInput("otpauth://totp/a?secret=JBSWY3DPEHPK3PXP").fromUri?.account).toBe("a");
  });
});
