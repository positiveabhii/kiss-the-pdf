// Copied from kissthepdf-web/src/features/tools/developer/escape-core.test.ts by scripts/sync-from-web.mjs (source sha256 9fbef0adb4d6).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { escapeText, unescapeText } from "./escape-core";

const S = "café 😀";

describe("escapeText", () => {
  it("JavaScript uses surrogate pairs", () => {
    expect(escapeText(S, { style: "js", scope: "non-ascii" })).toBe("caf\\u00e9 \\ud83d\\ude00");
    expect(escapeText("A", { style: "js", scope: "all", upper: true })).toBe("\\u0041");
  });
  it("ES6 uses code points", () => {
    expect(escapeText(S, { style: "es6", scope: "non-ascii" })).toBe("caf\\u{e9} \\u{1f600}");
  });
  it("Python uses \\U for astral characters", () => {
    expect(escapeText(S, { style: "python", scope: "non-ascii" })).toBe("caf\\u00e9 \\U0001f600");
  });
  it("JSON uses short escapes", () => {
    expect(escapeText('a"\\\n\t😀', { style: "json", scope: "non-ascii" })).toBe('a\\"\\\\\\n\\t\\ud83d\\ude00');
    expect(JSON.parse(`"${escapeText('a"\\\n😀é', { style: "json", scope: "all" })}"`)).toBe('a"\\\n😀é');
  });
  it("HTML hex and decimal", () => {
    expect(escapeText("é😀&", { style: "html-hex", scope: "non-ascii" })).toBe("&#xe9;&#x1f600;&#x26;");
    expect(escapeText("é😀", { style: "html-dec", scope: "non-ascii" })).toBe("&#233;&#128512;");
  });
  it("CSS terminates an escape before a hex digit or space", () => {
    expect(escapeText("éa", { style: "css", scope: "non-ascii" })).toBe("\\e9 a");
    expect(escapeText("éz", { style: "css", scope: "non-ascii" })).toBe("\\e9z");
  });
  it("escapes the backslash itself so the result round-trips", () => {
    const lit = "\\u0041 é";
    expect(unescapeText(escapeText(lit, { style: "js", scope: "non-ascii" })).text).toBe(lit);
  });
});

describe("unescapeText", () => {
  it("decodes mixed styles", () => {
    const r = unescapeText("caf\\u00e9 \\ud83d\\ude00 \\u{1F44B} \\U0001F600 \\x41 &#x263A; &#9731; &amp; \\n");
    expect(r.text).toBe("café 😀 👋 😀 A ☺ ☃ & \n");
    expect(r.loneSurrogates).toBe(0);
  });
  it("auto-detects CSS escapes", () => {
    expect(unescapeText("\\e9 a\\1f600").text).toBe("éa😀");
  });
  it("counts lone surrogates", () => {
    expect(unescapeText("\\ud83d x").loneSurrogates).toBe(1);
  });
  it("rejects code points above U+10FFFF", () => {
    expect(() => unescapeText("\\u{110000}")).toThrow(/10FFFF/);
  });
  it("round-trips every style", () => {
    const text = "Ünïcødé ✓ 𝄞 日本 \"q\" \\ & <";
    for (const style of ["js", "es6", "python", "json", "html-hex", "html-dec"] as const)
      for (const scope of ["non-ascii", "all"] as const) expect(unescapeText(escapeText(text, { style, scope })).text).toBe(text);
    expect(unescapeText(escapeText(text, { style: "css", scope: "all" }), true).text).toBe(text);
  });
});
