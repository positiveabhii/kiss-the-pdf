import { describe, expect, it } from "vitest";
import { base32Decode, base32Encode, totp } from "@web/features/tools/secure/totp";
import { accountKey, accountTitle, parseIndex, restoreAccount, serializeIndex, spaced, storedUri } from "./totp-accounts";

describe("saved TOTP accounts", () => {
  it("round-trips an account through its stored URI", async () => {
    const config = { secret: base32Decode("JBSWY3DPEHPK3PXP"), algorithm: "SHA-256" as const, digits: 8, period: 60, issuer: "Bank & Co", account: "me+2fa@x.io" };
    const back = restoreAccount("a1", storedUri(config));
    expect(back?.config).toMatchObject({ algorithm: "SHA-256", digits: 8, period: 60, issuer: "Bank & Co", account: "me+2fa@x.io" });
    expect(base32Encode(back!.config.secret)).toBe("JBSWY3DPEHPK3PXP");
    // Same codes as the original config.
    expect(await totp(back!.config.secret, 1_700_000_000, "SHA-256", 8, 60)).toBe(await totp(config.secret, 1_700_000_000, "SHA-256", 8, 60));
    expect(accountTitle(back!.config)).toBe("Bank & Co · me+2fa@x.io");
  });

  it("ignores damaged storage", () => {
    expect(restoreAccount("x", null)).toBeNull();
    expect(restoreAccount("x", "otpauth://hotp/x?secret=AAAA")).toBeNull();
    expect(parseIndex("not json")).toEqual([]);
    expect(parseIndex(JSON.stringify(["ok1", 5, "bad key!", "ok2"]))).toEqual(["ok1", "ok2"]);
    expect(serializeIndex(["a", "b", "a"])).toBe('["a","b"]');
  });

  it("makes valid SecureStore keys and readable codes", () => {
    expect(accountKey("ab/c d")).toBe("ktp.totp.ab_c_d");
    expect(spaced("123456")).toBe("123 456");
    expect(spaced("12345678")).toBe("1234 5678");
    expect(spaced("1234567")).toBe("1234567");
  });

  it("matches the Google Authenticator example code (RFC 6238 SHA-1, 6 digits)", async () => {
    // RFC 6238 Appendix B, T = 59 → 94287082 (8 digits); the 6-digit code is its last 6 digits.
    expect(await totp(new TextEncoder().encode("12345678901234567890"), 59)).toBe("287082");
  });
});
