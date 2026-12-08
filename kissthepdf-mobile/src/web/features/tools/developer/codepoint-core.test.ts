// Copied from kissthepdf-web/src/features/tools/developer/codepoint-core.test.ts by scripts/sync-from-web.mjs (source sha256 a570ce18a1d3).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { codePoints, formatCodePoints, parseCodePoints, utf8Bytes } from "./codepoint-core";

describe("code points", () => {
  it("formats U+, hex and decimal", () => {
    expect(formatCodePoints("A😀", "uplus")).toBe("U+0041 U+1F600");
    expect(formatCodePoints("A😀", "hex", ", ")).toBe("0x41, 0x1F600");
    expect(formatCodePoints("A😀", "dec")).toBe("65 128512");
  });
  it("UTF-8 and UTF-16 per character", () => {
    const [e, g] = codePoints("€😀");
    expect(e.utf8).toBe("E2 82 AC");
    expect(e.utf16).toBe("20AC");
    expect(g.utf8).toBe("F0 9F 98 80");
    expect(g.utf16).toBe("D83D DE00");
    expect(utf8Bytes(0xe9)).toEqual([0xc3, 0xa9]);
  });
  it("flags lone surrogates", () => {
    expect(codePoints("\ud800")[0].lone).toBe(true);
  });
  it("parses lists in any notation", () => {
    expect(parseCodePoints("U+0048 U+0069 U+1F600")).toBe("Hi😀");
    expect(parseCodePoints("U+0048U+0069")).toBe("Hi");
    expect(parseCodePoints("0x48, 0x69")).toBe("Hi");
    expect(parseCodePoints("72 105")).toBe("Hi");
    expect(parseCodePoints("48 69", "hex")).toBe("Hi");
    expect(parseCodePoints("\\u{48} &#x69; &#33;")).toBe("Hi!");
  });
  it("explains invalid input", () => {
    expect(() => parseCodePoints("1F600")).toThrow(/hex letters/);
    expect(() => parseCodePoints("U+110000")).toThrow(/10FFFF/);
    expect(() => parseCodePoints("U+D800")).toThrow(/surrogate/);
    expect(() => parseCodePoints("hello")).toThrow(/not a code point/);
  });
});
