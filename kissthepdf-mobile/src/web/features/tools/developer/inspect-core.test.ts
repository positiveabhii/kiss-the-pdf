// Copied from kissthepdf-web/src/features/tools/developer/inspect-core.test.ts by scripts/sync-from-web.mjs (source sha256 4f0e51d01e33).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { category, charName, describeCodePoint, inspect, script, splitGraphemes } from "./inspect-core";

describe("charName", () => {
  it("names ASCII and Latin-1", () => {
    expect(charName(0x41)?.name).toBe("LATIN CAPITAL LETTER A");
    expect(charName(0x7a)?.name).toBe("LATIN SMALL LETTER Z");
    expect(charName(0x37)?.name).toBe("DIGIT SEVEN");
    expect(charName(0x2d)?.name).toBe("HYPHEN-MINUS");
    expect(charName(0xe9)?.name).toBe("LATIN SMALL LETTER E WITH ACUTE");
    expect(charName(0xc6)?.name).toBe("LATIN CAPITAL LETTER AE");
    expect(charName(0xd8)?.name).toBe("LATIN CAPITAL LETTER O WITH STROKE");
    expect(charName(0xfe)?.name).toBe("LATIN SMALL LETTER THORN");
    expect(charName(0xa0)?.name).toBe("NO-BREAK SPACE");
  });
  it("marks control aliases", () => {
    expect(charName(0x0a)).toEqual({ name: "LINE FEED", alias: true });
    expect(charName(0x1b)).toEqual({ name: "ESCAPE", alias: true });
    expect(charName(0x90)).toBeNull();
  });
  it("names Greek and Cyrillic letters", () => {
    expect(charName(0x3a9)?.name).toBe("GREEK CAPITAL LETTER OMEGA");
    expect(charName(0x3bb)?.name).toBe("GREEK SMALL LETTER LAMDA");
    expect(charName(0x3a2)).toBeNull();
    expect(charName(0x430)?.name).toBe("CYRILLIC SMALL LETTER A");
    expect(charName(0x42f)?.name).toBe("CYRILLIC CAPITAL LETTER YA");
  });
  it("derives algorithmic names", () => {
    expect(charName(0xac00)?.name).toBe("HANGUL SYLLABLE GA");
    expect(charName(0xd55c)?.name).toBe("HANGUL SYLLABLE HAN");
    expect(charName(0xd7a3)?.name).toBe("HANGUL SYLLABLE HIH");
    expect(charName(0x4e2d)?.name).toBe("CJK UNIFIED IDEOGRAPH-4E2D");
    expect(charName(0x20000)?.name).toBe("CJK UNIFIED IDEOGRAPH-20000");
    expect(charName(0xff21)?.name).toBe("FULLWIDTH LATIN CAPITAL LETTER A");
    expect(charName(0xfe0f)?.name).toBe("VARIATION SELECTOR-16");
    expect(charName(0x1f1ee)?.name).toBe("REGIONAL INDICATOR SYMBOL LETTER I");
    expect(charName(0xe0067)?.name).toBe("TAG LATIN SMALL LETTER G");
  });
  it("names common invisible characters and admits unknowns", () => {
    expect(charName(0x200d)?.name).toBe("ZERO WIDTH JOINER");
    expect(charName(0x202e)?.name).toBe("RIGHT-TO-LEFT OVERRIDE");
    expect(charName(0x1f600)).toBeNull();
  });
});

describe("category and script", () => {
  it("derives general category", () => {
    expect(category("A").code).toBe("Lu");
    expect(category("\u0301").code).toBe("Mn");
    expect(category("₹").code).toBe("Sc");
    expect(category("\u200b").code).toBe("Cf");
    expect(category("\ue000").code).toBe("Co");
    expect(category("\ud800").code).toBe("Cs");
  });
  it("derives script", () => {
    expect(script("a")).toBe("Latin");
    expect(script("अ")).toBe("Devanagari");
    expect(script("1")).toBe("Common");
  });
});

describe("encodings", () => {
  it("gives UTF-8 and UTF-16 for astral characters", () => {
    const d = describeCodePoint("\u{1F600}", false);
    expect(d.hex).toBe("1F600");
    expect(d.utf8).toBe("F0 9F 98 80");
    expect(d.utf16).toBe("D83D DE00");
    expect(d.js).toBe("\\u{1F600}");
    expect(d.html).toBe("&#x1F600;");
  });
  it("gives multi-byte UTF-8", () => {
    expect(describeCodePoint("€", false).utf8).toBe("E2 82 AC");
    expect(describeCodePoint("é", false).utf8).toBe("C3 A9");
  });
});

describe("inspect", () => {
  it("counts graphemes, code points, UTF-16 and UTF-8", () => {
    const family = "\u{1F468}\u200d\u{1F469}\u200d\u{1F467}";
    const r = inspect(`e\u0301${family}`);
    expect(r.totals).toEqual({ graphemes: 2, codePoints: 7, utf16: 10, utf8: 21 });
    expect(r.graphemes[0].codePoints.map((c) => c.hex)).toEqual(["0065", "0301"]);
  });
  it("flags homoglyphs and mixed-script words", () => {
    const r = inspect("pаypal");
    expect(r.mixedScriptWords).toEqual(["pаypal"]);
    expect(r.graphemes[1].codePoints[0].flags[0]).toContain('Latin "a"');
  });
  it("flags bidi and zero-width characters", () => {
    const r = inspect("a\u202eb\u200b");
    expect(r.flagged).toBe(2);
  });
  it("does not flag joiners inside emoji", () => {
    expect(inspect("\u{1F468}\u200d\u{1F469}").flagged).toBe(0);
  });
  it("truncates long text but keeps totals", () => {
    const r = inspect("x".repeat(50), 10);
    expect(r.graphemes.length).toBe(10);
    expect(r.truncated).toBe(true);
    expect(r.totals.codePoints).toBe(50);
  });
  it("splits graphemes", () => {
    expect(splitGraphemes("\u{1F1EE}\u{1F1F3}ab")).toEqual(["\u{1F1EE}\u{1F1F3}", "a", "b"]);
  });
});
