// Copied from kissthepdf-web/src/features/tools/secure/text-redact.test.ts by scripts/sync-from-web.mjs (source sha256 ced5d0531bb3).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { CATEGORIES, compileCustomRegex, ibanValid, luhnValid, redactText, verhoeffDigit, verhoeffValid, type RedactType } from "./text-redact";

const all = { categories: [...CATEGORIES], style: "label" as const };
const types = (text: string, o = all) => redactText(text, o).findings.map((f) => [f.type, f.value] as [RedactType, string]);

describe("checksums", () => {
  it("Luhn", () => {
    expect(luhnValid("4111111111111111")).toBe(true);
    expect(luhnValid("378282246310005")).toBe(true); // Amex test number
    expect(luhnValid("5555555555554444")).toBe(true);
    expect(luhnValid("4111111111111112")).toBe(false);
  });
  it("IBAN mod-97", () => {
    expect(ibanValid("GB82 WEST 1234 5698 7654 32")).toBe(true);
    expect(ibanValid("DE89370400440532013000")).toBe(true);
    expect(ibanValid("GB82 WEST 1234 5698 7654 33")).toBe(false);
  });
  it("Verhoeff", () => {
    expect(verhoeffValid("2363")).toBe(true); // textbook example: 236 → 3
    expect(verhoeffDigit("236")).toBe(3);
    expect(verhoeffValid("2364")).toBe(false);
    const base = "23456789012";
    expect(verhoeffValid(base + verhoeffDigit(base))).toBe(true);
  });
});

describe("detection", () => {
  const aadhaar = (() => {
    const b = "49871234567";
    return b + verhoeffDigit(b);
  })();

  it("finds each type", () => {
    const text = [
      "Mail jane.doe+news@example.co.uk or call +91 98765 43210 / (555) 123-4567.",
      "Card 4111 1111 1111 1111, bad card 4111 1111 1111 1112.",
      "IBAN GB82 WEST 1234 5698 7654 32.",
      `Aadhaar ${aadhaar.slice(0, 4)} ${aadhaar.slice(4, 8)} ${aadhaar.slice(8)} and PAN ABCPE1234F.`,
      "SSN 123-45-6789 but not 000-12-3456 or 666-12-3456.",
      "Server 192.168.1.20 and 2001:db8::8a2e:370:7334; version 1.2.3.",
      "AWS AKIAIOSFODNN7EXAMPLE, gh token ghp_abcdefghijklmnopqrstuvwxyz0123456789.",
      "password = hunter2hunter2",
    ].join("\n");
    const found = types(text);
    const has = (t: RedactType, v: string) => expect(found).toContainEqual([t, v]);
    has("email", "jane.doe+news@example.co.uk");
    has("phone", "+91 98765 43210");
    has("phone", "(555) 123-4567");
    has("card", "4111 1111 1111 1111");
    has("iban", "GB82 WEST 1234 5698 7654 32");
    has("aadhaar", `${aadhaar.slice(0, 4)} ${aadhaar.slice(4, 8)} ${aadhaar.slice(8)}`);
    has("pan", "ABCPE1234F");
    has("ssn", "123-45-6789");
    has("ipv4", "192.168.1.20");
    has("ipv6", "2001:db8::8a2e:370:7334");
    has("apiKey", "AKIAIOSFODNN7EXAMPLE");
    has("apiKey", "ghp_abcdefghijklmnopqrstuvwxyz0123456789");
    has("apiKey", "hunter2hunter2");
    expect(found.some(([, v]) => v.includes("1112"))).toBe(false);
    expect(found.some(([, v]) => v.startsWith("000-") || v.startsWith("666-"))).toBe(false);
    expect(found.some(([, v]) => v === "1.2.3")).toBe(false);
  });

  it("ignores years, times, MAC-like strings and short numbers", () => {
    expect(types("In 2024 at 12:30:45 we paid 1500 for order 123456. MAC 00:1A:2B:3C:4D:5E")).toEqual([]);
  });

  it("rejects an Aadhaar-shaped number with a bad check digit", () => {
    const bad = aadhaar.slice(0, 11) + ((Number(aadhaar[11]) + 1) % 10);
    expect(types(`id ${bad}`, { categories: ["aadhaar"], style: "label" })).toEqual([]);
  });

  it("finds JWTs and PEM private keys", () => {
    const jwt = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U";
    const pem = "-----BEGIN RSA PRIVATE KEY-----\nMIIBOgIBAAJBAKj34GkxFhD90vcNLYLInFEX6Ppy1tPf9Cnzj4p4WGeKLs1Pt8Qu\n-----END RSA PRIVATE KEY-----";
    const f = types(`token ${jwt}\n${pem}`);
    expect(f).toContainEqual(["jwt", jwt]);
    expect(f).toContainEqual(["privateKey", pem]);
  });

  it("flags long random tokens but not long words", () => {
    expect(types("x Zx9Qp2Lm7Vb4Nc8Rt1Ws6Ky3Hd5Fg0Ja y", { categories: ["token"], style: "label" })).toHaveLength(1);
    expect(types("internationalisationconsiderationsabc", { categories: ["token"], style: "label" })).toHaveLength(0);
  });

  it("respects category toggles", () => {
    expect(types("a@b.co 192.168.0.1", { categories: ["ip"], style: "label" })).toEqual([["ipv4", "192.168.0.1"]]);
  });
});

describe("custom terms", () => {
  it("matches whole words, case-insensitively, including non-Latin", () => {
    const r = redactText("Project Falcon, falconry, FALCON. मुंबई office", { categories: [], style: "redacted", customWords: "falcon, मुंबई" });
    expect(r.output).toBe("Project [REDACTED], falconry, [REDACTED]. [REDACTED] office");
  });
  it("custom regex, with friendly errors", () => {
    expect(redactText("Order #A-1234 and #B-99", { categories: [], style: "label", customRegex: "#[A-Z]-\\d+" }).findings).toHaveLength(2);
    expect(redactText("x", { categories: [], style: "label", customRegex: "(" }).warning).toMatch(/valid regular expression/);
    expect(() => compileCustomRegex("(a+)+$")).toThrow(/freeze/);
    expect(redactText("aaa", { categories: [], style: "label", customRegex: "x*" }).findings).toEqual([]);
  });
});

describe("mask styles", () => {
  const text = "a@x.com, b@y.org, A@X.com, card 4111-1111-1111-1111";
  const run = (style: "label" | "redacted" | "block" | "partial" | "pseudonym") => redactText(text, { categories: ["email", "card"], style }).output;
  it("label / redacted / block", () => {
    expect(run("label")).toBe("[EMAIL], [EMAIL], [EMAIL], card [CARD]");
    expect(run("redacted")).toBe("[REDACTED], [REDACTED], [REDACTED], card [REDACTED]");
    expect(run("block")).toBe("███████, ███████, ███████, card ███████████████████");
  });
  it("partial keeps the last four and email domains", () => {
    expect(run("partial")).toBe("a*@x.com, b*@y.org, A*@X.com, card ****-****-****-1111");
  });
  it("pseudonyms are consistent per value", () => {
    expect(run("pseudonym")).toBe("[EMAIL_1], [EMAIL_2], [EMAIL_1], card [CARD_1]");
  });
  it("segments rebuild the output and counts add up", () => {
    const r = redactText(text, { categories: ["email", "card"], style: "label" });
    expect(r.segments.map((s) => s.text).join("")).toBe(r.output);
    expect(r.counts).toEqual({ email: 3, card: 1 });
  });
});
