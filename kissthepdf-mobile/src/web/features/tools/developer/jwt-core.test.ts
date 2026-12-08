// Copied from kissthepdf-web/src/features/tools/developer/jwt-core.test.ts by scripts/sync-from-web.mjs (source sha256 2fe1cdeda056).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { base64UrlDecode, base64UrlEncode, decodeJwt, generateKeyPair, JWT_ALGS, relative, signJwt, spkiFromCertificate, parsePem, timeStatus, verifyJwt, type JwtAlg } from "./jwt-core";

// RFC 7515 Appendix A.1 (HS256)
const RFC_TOKEN =
  "eyJ0eXAiOiJKV1QiLA0KICJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJqb2UiLA0KICJleHAiOjEzMDA4MTkzODAsDQogImh0dHA6Ly9leGFtcGxlLmNvbS9pc19yb290Ijp0cnVlfQ.dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";
const RFC_KEY = "AyM1SysPpbyDfgZld3umj1qzKObwVMkoqQ-EstJQLr_T-1qS0gZH75aKtMN3Yj0iPS4hcgUuTwjAzZr1Z9CAow";

// The widely published jwt.io example
const JWTIO =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";

describe("base64url", () => {
  it("round-trips bytes without padding", () => {
    const b = Uint8Array.from([0xfb, 0xff, 0xbf, 0, 1]);
    expect(base64UrlEncode(b)).toBe("-_-_AAE");
    expect(Array.from(base64UrlDecode("-_-_AAE"))).toEqual(Array.from(b));
  });
  it("rejects impossible lengths", () => {
    expect(() => base64UrlDecode("abcde")).toThrow(/length/);
  });
});

describe("decodeJwt", () => {
  it("decodes the RFC 7515 example", () => {
    const d = decodeJwt(RFC_TOKEN);
    expect(d.header).toEqual({ typ: "JWT", alg: "HS256" });
    expect(d.payload).toEqual({ iss: "joe", exp: 1300819380, "http://example.com/is_root": true });
    expect(d.signature.length).toBe(32);
  });
  it("accepts a Bearer prefix and whitespace", () => {
    expect(decodeJwt(`Bearer ${JWTIO}\n`).payload).toEqual({ sub: "1234567890", name: "John Doe", iat: 1516239022 });
  });
  it("explains wrong part counts and JWE", () => {
    expect(() => decodeJwt("a.b")).toThrow(/3 parts/);
    expect(() => decodeJwt("a.b.c.d.e")).toThrow(/JWE/);
    expect(() => decodeJwt("")).toThrow(/Paste/);
  });
  it("rejects a non-object header", () => {
    expect(() => decodeJwt(`${base64UrlEncode(new TextEncoder().encode("[1]"))}.e30.`)).toThrow(/header/);
  });
});

describe("verifyJwt", () => {
  it("verifies RFC 7515 A.1 with its Base64URL key", async () => {
    expect((await verifyJwt(RFC_TOKEN, RFC_KEY, "base64")).valid).toBe(true);
  });
  it("verifies the jwt.io token with its secret and rejects a wrong one", async () => {
    expect((await verifyJwt(JWTIO, "your-256-bit-secret")).valid).toBe(true);
    expect((await verifyJwt(JWTIO, "wrong")).valid).toBe(false);
  });
  it("refuses alg none", async () => {
    const t = `${base64UrlEncode(new TextEncoder().encode('{"alg":"none"}'))}.e30.`;
    expect((await verifyJwt(t, "x")).valid).toBe(false);
  });
});

describe("sign + verify round trip for every algorithm", () => {
  for (const alg of JWT_ALGS) {
    it(alg, async () => {
      const payload = { sub: "42", name: "Zoë", iat: 1700000000 };
      if (alg.startsWith("HS")) {
        const t = await signJwt({ alg, typ: "JWT" }, payload, "s3cr3t-key-that-is-long-enough-for-hs512-xxxxxxxxxxxxxxxxxxxxxxxxx");
        expect((await verifyJwt(t, "s3cr3t-key-that-is-long-enough-for-hs512-xxxxxxxxxxxxxxxxxxxxxxxxx")).valid).toBe(true);
        return;
      }
      const { privatePem, publicPem } = await generateKeyPair(alg as JwtAlg);
      const t = await signJwt({ alg, typ: "JWT" }, payload, privatePem);
      expect(decodeJwt(t).payload).toEqual(payload);
      expect((await verifyJwt(t, publicPem)).valid).toBe(true);
      // tamper with the payload
      const parts = t.split(".");
      parts[1] = base64UrlEncode(new TextEncoder().encode(JSON.stringify({ ...payload, sub: "43" })));
      expect((await verifyJwt(parts.join("."), publicPem)).valid).toBe(false);
    }, 20000);
  }
  it("HS256 signature matches the jwt.io example exactly", async () => {
    const t = await signJwt({ alg: "HS256", typ: "JWT" }, { sub: "1234567890", name: "John Doe", iat: 1516239022 }, "your-256-bit-secret");
    expect(t).toBe(JWTIO);
  });
  it("explains PKCS#1 PEMs and wrong key types", async () => {
    const rs = `${base64UrlEncode(new TextEncoder().encode('{"alg":"RS256"}'))}.e30.AAAA`;
    await expect(verifyJwt(rs, "-----BEGIN RSA PUBLIC KEY-----\nAAAA\n-----END RSA PUBLIC KEY-----")).rejects.toThrow(/PKCS#1/);
    const { privatePem } = await generateKeyPair("ES256");
    await expect(signJwt({ alg: "RS256" }, {}, privatePem)).rejects.toThrow(/RSA key/);
    const { publicPem } = await generateKeyPair("RS256");
    await expect(signJwt({ alg: "RS256" }, {}, publicPem)).rejects.toThrow(/private key/);
  }, 20000);
});

describe("certificates", () => {
  it("extracts SPKI from a self-signed certificate", async () => {
    // A tiny hand-made DER: Certificate { tbs { [0]{INT 2}, INT 1, SEQ{}, SEQ{}, SEQ{}, SEQ{}, SPKI } , SEQ{}, BIT STRING }
    const spki = [0x30, 0x03, 0x02, 0x01, 0x07];
    const tbsBody = [0xa0, 0x03, 0x02, 0x01, 0x02, 0x02, 0x01, 0x01, 0x30, 0x00, 0x30, 0x00, 0x30, 0x00, 0x30, 0x00, ...spki];
    const tbs = [0x30, tbsBody.length, ...tbsBody];
    const certBody = [...tbs, 0x30, 0x00, 0x03, 0x01, 0x00];
    const der = Uint8Array.from([0x30, certBody.length, ...certBody]);
    expect(Array.from(spkiFromCertificate(der))).toEqual(spki);
    expect(parsePem("-----BEGIN CERTIFICATE-----\nMAA=\n-----END CERTIFICATE-----")?.label).toBe("CERTIFICATE");
  });
});

describe("time claims", () => {
  const now = Date.UTC(2024, 0, 1);
  it("reports expired, valid and not-yet-valid", () => {
    expect(timeStatus({ exp: now / 1000 - 60 }, now).state).toBe("expired");
    expect(timeStatus({ exp: now / 1000 + 3600 }, now).state).toBe("valid");
    expect(timeStatus({ nbf: now / 1000 + 10 }, now).state).toBe("not-yet");
    expect(timeStatus({ nbf: now / 1000 + 10 }, now, 30).state).toBe("no-exp");
    expect(timeStatus({}, now).state).toBe("no-exp");
  });
  it("formats relative times", () => {
    expect(relative(now + 3 * 3600_000, now)).toBe("in 3 hours");
    expect(relative(now - 2 * 86400_000, now)).toBe("2 days ago");
  });
});
