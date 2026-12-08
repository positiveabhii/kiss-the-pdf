// Copied from kissthepdf-web/src/features/tools/developer/whitespace-core.test.ts by scripts/sync-from-web.mjs (source sha256 4e539d9326ed).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { analyse, clean, DEFAULT_CLEAN as D, expandTabs, segment } from "./whitespace-core";

const off = { ...D, invisible: false, bidi: false, unicodeSpaces: false, trimTrailing: false };

describe("segment", () => {
  it("groups runs of the same special character and marks endings", () => {
    const s = segment("a  b\u00a0c\r\nd \n");
    expect(s.map((x) => x.type)).toEqual(["text", "special", "text", "special", "text", "eol", "text", "special", "eol"]);
    expect(s[1]).toMatchObject({ count: 2 });
    expect(s[5]).toMatchObject({ ending: "CRLF", trailing: false });
    expect(s[8]).toMatchObject({ ending: "LF", trailing: true });
  });
});

describe("analyse", () => {
  it("counts specials and detects mixed line endings", () => {
    const r = analyse("one\r\ntwo\nthree\u200b \n\tfour");
    expect(r.lineEndings).toEqual({ LF: 2, CRLF: 1, CR: 0 });
    expect(r.mixedLineEndings).toBe(true);
    expect(r.counts.get(0x200b)).toBe(1);
    expect(r.trailingLines).toBe(1);
    expect(r.lines).toBe(4);
  });
  it("detects mixed indentation", () => {
    expect(analyse("  \tx\n\t y\n    z").mixedIndentLines).toBe(2);
  });
});

describe("clean", () => {
  it("removes zero-width characters but keeps emoji joiners", () => {
    const family = "\u{1F468}\u200d\u{1F469}\u200d\u{1F467}";
    expect(clean(`he\u200bllo\ufeff ${family}`, D)).toBe(`hello ${family}`);
    expect(clean("a\u200db", D)).toBe("ab");
  });
  it("removes bidi controls (Trojan Source)", () => {
    expect(clean("admin\u202e\u2066 x", D)).toBe("admin x");
  });
  it("replaces NBSP and Unicode spaces", () => {
    expect(clean("10\u00a0kg\u2009and\u3000x", D)).toBe("10 kg and x");
  });
  it("normalises line endings", () => {
    expect(clean("a\r\nb\rc\nd", { ...off, lineEndings: "lf" })).toBe("a\nb\nc\nd");
    expect(clean("a\nb\r\nc", { ...off, lineEndings: "crlf" })).toBe("a\r\nb\r\nc");
  });
  it("trims trailing whitespace", () => {
    expect(clean("a  \nb\t\n c ", D)).toBe("a\nb\n c");
  });
  it("converts tabs both ways", () => {
    expect(expandTabs("a\tb\tc", 4)).toBe("a   b   c");
    expect(clean("\tx\n\t\ty", { ...off, tabs: "to-spaces", tabWidth: 2 })).toBe("  x\n    y");
    expect(clean("      x", { ...off, tabs: "to-tabs", tabWidth: 4 })).toBe("\t  x");
  });
  it("collapses inner spaces but keeps indentation", () => {
    expect(clean("    a   b  c", { ...off, collapse: true })).toBe("    a b c");
  });
});
