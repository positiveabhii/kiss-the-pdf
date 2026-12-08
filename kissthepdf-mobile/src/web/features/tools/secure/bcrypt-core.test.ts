// Copied from kissthepdf-web/src/features/tools/secure/bcrypt-core.test.ts by scripts/sync-from-web.mjs (source sha256 899e7c9679fa).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import bcrypt from "bcryptjs";
import { describe, expect, it } from "vitest";
import { parseBcrypt, scaleTime, utf8Length } from "./bcrypt-core";

describe("bcrypt", () => {
  it("matches the OpenBSD / Openwall reference vectors", () => {
    expect(bcrypt.hashSync("U*U", "$2a$05$CCCCCCCCCCCCCCCCCCCCC.")).toBe("$2a$05$CCCCCCCCCCCCCCCCCCCCC.E5YPO9kmyuRGyh0XouQYb4YMJKvyOeW");
    expect(bcrypt.hashSync("U*U*", "$2a$05$CCCCCCCCCCCCCCCCCCCCC.")).toBe("$2a$05$CCCCCCCCCCCCCCCCCCCCC.VGOzA784oUp/Z0DY336zx7pLYAy0lwK");
    expect(bcrypt.hashSync("", "$2a$05$CCCCCCCCCCCCCCCCCCCCC.")).toBe("$2a$05$CCCCCCCCCCCCCCCCCCCCC.7uG0VCzI2bS7j6ymqJi9CdcdxiRTWNy");
  });
  it("hashes with a random salt and verifies", () => {
    const a = bcrypt.hashSync("correct horse", 4);
    const b = bcrypt.hashSync("correct horse", 4);
    expect(a).not.toBe(b);
    expect(a).toMatch(/^\$2b\$04\$/);
    expect(bcrypt.compareSync("correct horse", a)).toBe(true);
    expect(bcrypt.compareSync("correct horsf", a)).toBe(false);
  });
  it("parses hashes and explains bad input", () => {
    const p = parseBcrypt("$2y$10$abcdefghijklmnopqrstuuABCDEFGHIJKLMNOPQRSTUVWXYZ01234");
    expect(p).toEqual({ version: "2y", cost: 10, salt: "abcdefghijklmnopqrstuu", hash: "ABCDEFGHIJKLMNOPQRSTUVWXYZ01234" });
    expect(parseBcrypt("")).toHaveProperty("error");
    expect(parseBcrypt("5f4dcc3b5aa765d61d8327deb882cf99")).toHaveProperty("error");
    expect(parseBcrypt("$2b$10$short")).toHaveProperty("error");
  });
  it("measures the 72-byte limit in UTF-8 bytes", () => {
    expect(utf8Length("é")).toBe(2);
    expect(utf8Length("😀")).toBe(4);
    expect(bcrypt.truncates("a".repeat(73))).toBe(true);
    expect(bcrypt.truncates("a".repeat(72))).toBe(false);
  });
  it("doubles time per cost step", () => {
    expect(scaleTime(100, 10, 12)).toBe(400);
  });
});
