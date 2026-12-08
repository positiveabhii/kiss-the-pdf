import bcrypt from "bcryptjs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { parseBcrypt } from "@web/features/tools/secure/bcrypt-core";
import { installBcryptRandom, runBcrypt } from "./bcrypt-run";

// Reference hashes from the OpenBSD / Openwall test vectors and the pyca/bcrypt
// (OpenBSD C) implementation; each was re-checked with Python `bcrypt.hashpw`.
const VECTORS: [string, string][] = [
  ["U*U", "$2a$05$CCCCCCCCCCCCCCCCCCCCC.E5YPO9kmyuRGyh0XouQYb4YMJKvyOeW"],
  ["", "$2a$05$CCCCCCCCCCCCCCCCCCCCC.7uG0VCzI2bS7j6ymqJi9CdcdxiRTWNy"],
  ["0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789chars after 72 are ignored", "$2a$05$abcdefghijklmnopqrstuu5s2v8.iXieOjg/.AySBTTZIIVFJeBui"],
  ["Kk4DQuMMfZL9o", "$2b$04$cVWp4XaNU8a4v1uMRum2SO026BWLIoQMD/TXg5uZV.0P.uO8m3YEm"],
  ["U*U", "$2b$05$CCCCCCCCCCCCCCCCCCCCC.E5YPO9kmyuRGyh0XouQYb4YMJKvyOeW"],
];
// PHP's $2y$ (same algorithm as $2b$), with a non-ASCII UTF-8 password.
const Y_VECTOR: [string, string] = ["päss wörd ✓", "$2y$06$abcdefghijklmnopqrstuuT41.uqD7jHaVxWZ8hH3Qey4mu7volcq"];

afterEach(() => vi.unstubAllGlobals());

describe("runBcrypt (the phone's async bcrypt)", () => {
  it.each(VECTORS)("hashes %j to the reference", async (pw, expected) => {
    expect(bcrypt.hashSync(pw, expected.slice(0, 29))).toBe(expected);
    expect((await runBcrypt({ op: "verify", password: pw, hash: expected })).result).toBe(true);
    // Appending to a password past 72 bytes changes nothing (bcrypt's limit); otherwise it must fail.
    const tweaked = bcrypt.truncates(pw) ? pw.slice(0, 71) + "!" : pw + "x";
    expect((await runBcrypt({ op: "verify", password: tweaked, hash: expected })).result).toBe(false);
  });

  it("verifies PHP $2y$ hashes and UTF-8 passwords", async () => {
    const [pw, hash] = Y_VECTOR;
    expect(parseBcrypt(hash)).toMatchObject({ version: "2y", cost: 6 });
    expect((await runBcrypt({ op: "verify", password: pw, hash })).result).toBe(true);
    expect((await runBcrypt({ op: "verify", password: "pass word ✓", hash })).result).toBe(false);
  });

  it("hashes with progress, a fresh salt each time, and verifies", async () => {
    const progress: number[] = [];
    const a = await runBcrypt({ op: "hash", password: "correct horse", cost: 5 }, (p) => progress.push(p));
    const b = await runBcrypt({ op: "hash", password: "correct horse", cost: 5 });
    expect(String(a.result)).toMatch(/^\$2b\$05\$[./A-Za-z0-9]{53}$/);
    expect(a.result).not.toBe(b.result);
    expect(progress.at(-1)).toBe(1);
    expect(a.ms).toBeGreaterThanOrEqual(0);
    expect((await runBcrypt({ op: "verify", password: "correct horse", hash: String(a.result) })).result).toBe(true);
  });

  it("takes salts from the installed random source when Web Crypto is missing (as on Hermes)", async () => {
    const source = vi.fn((n: number) => new Uint8Array(n).fill(7));
    installBcryptRandom(source);
    // Hide Web Crypto. bcryptjs then tries Node's crypto module, which the app bundle
    // doesn't have (bcryptjs maps it to false for React Native), so make it fail too.
    vi.stubGlobal("crypto", undefined);
    const nodeCrypto = await import("crypto");
    const spy = vi.spyOn(nodeCrypto.default, "randomBytes").mockImplementation(() => {
      throw new Error("no node crypto");
    });
    try {
      const salt = bcrypt.genSaltSync(4);
      expect(source).toHaveBeenCalledWith(16);
      // 16 bytes of 7 → the same bcrypt-Base64 salt every time.
      expect(salt).toBe(bcrypt.genSaltSync(4));
      const h = await runBcrypt({ op: "hash", password: "x", cost: 4 });
      expect(String(h.result).slice(0, 29)).toBe(salt);
    } finally {
      spy.mockRestore();
    }
  });

  it("never matches a malformed hash (the screen explains it with parseBcrypt first)", async () => {
    expect(parseBcrypt("not a hash")).toHaveProperty("error");
    expect((await runBcrypt({ op: "verify", password: "x", hash: "not a hash" })).result).toBe(false);
  });
});
