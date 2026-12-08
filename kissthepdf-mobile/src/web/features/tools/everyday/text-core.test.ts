// Copied from kissthepdf-web/src/features/tools/everyday/text-core.test.ts by scripts/sync-from-web.mjs (source sha256 5369b1a1748a).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { graphemeCount, keywordDensity, lorem, LOREM_CLASSIC, sentenceCount, smsInfo, syllables, textStats, words, xLength } from "./text-core";
import { seededRng } from "./random-core";

describe("words", () => {
  it("counts like a word processor", () => {
    expect(words("Hello, world!")).toEqual(["Hello", "world"]);
    expect(words("A well-known fact: don't panic.")).toHaveLength(5);
    expect(words("  ")).toHaveLength(0);
    expect(words("Café naïve résumé")).toHaveLength(3);
    expect(words("I have 3 apples and 2.5 kg")).toHaveLength(7);
  });
  it("segments CJK text", () => {
    expect(words("我喜欢学习中文").length).toBeGreaterThan(1);
  });
});

describe("characters", () => {
  it("counts graphemes, not code units", () => {
    expect(graphemeCount("👍🏽")).toBe(1);
    expect(graphemeCount("é")).toBe(1);
    expect(graphemeCount("👨‍👩‍👧")).toBe(1);
  });
});

describe("sentences", () => {
  it("ignores abbreviations", () => {
    expect(sentenceCount("Dr. Smith arrived. He sat down! Was it late? Yes.")).toBe(4);
    expect(sentenceCount("No terminator here")).toBe(1);
    expect(sentenceCount("U.S. policy changed. Then e.g. this.")).toBe(2);
  });
});

describe("textStats", () => {
  it("summarises text", () => {
    const s = textStats("One two three.\n\nFour five six seven.");
    expect(s).toMatchObject({ words: 7, sentences: 2, paragraphs: 2, lines: 3, characters: 36, charactersNoSpaces: 29 });
  });
  it("estimates syllables", () => {
    expect(syllables("cat")).toBe(1);
    expect(syllables("water")).toBe(2);
    expect(syllables("beautiful")).toBe(3);
  });
  it("scores readability for simple text as easy", () => {
    const s = textStats("The cat sat on the mat. The dog ran to the park. It was a fun day for all.");
    expect(s.flesch).toBeGreaterThan(90);
  });
});

describe("keywordDensity", () => {
  it("ranks words and phrases", () => {
    const text = "PDF tools are free. Free PDF tools run in the browser. The best PDF tools.";
    const one = keywordDensity(text, 1);
    expect(one[0]).toMatchObject({ phrase: "pdf", count: 3 });
    expect(one[0].density).toBeCloseTo(3 / 15);
    const two = keywordDensity(text, 2);
    expect(two[0]).toMatchObject({ phrase: "pdf tools", count: 3 });
  });
});

describe("limits", () => {
  it("weights X posts", () => {
    expect(xLength("hello")).toBe(5);
    expect(xLength("see https://example.com/a/very/long/path")).toBe(4 + 23);
    expect(xLength("日本")).toBe(4);
    expect(xLength("🙂")).toBe(2);
  });
  it("splits SMS", () => {
    expect(smsInfo("a".repeat(160))).toMatchObject({ encoding: "GSM-7", segments: 1 });
    expect(smsInfo("a".repeat(161))).toMatchObject({ encoding: "GSM-7", segments: 2, perSegment: 153 });
    expect(smsInfo("€")).toMatchObject({ units: 2 });
    expect(smsInfo("नमस्ते")).toMatchObject({ encoding: "Unicode", segments: 1, perSegment: 70 });
  });
});

describe("lorem", () => {
  it("starts with the classic sentence and counts units", () => {
    const rng = seededRng(3);
    const p = lorem({ unit: "paragraphs", count: 3, classicStart: true, html: false }, rng);
    expect(p.startsWith(LOREM_CLASSIC)).toBe(true);
    expect(p.split("\n\n")).toHaveLength(3);
    const w = lorem({ unit: "words", count: 50, classicStart: false, html: false }, rng);
    expect(words(w)).toHaveLength(50);
    const html = lorem({ unit: "paragraphs", count: 2, classicStart: false, html: true }, rng);
    expect(html.match(/<p>/g)).toHaveLength(2);
    const list = lorem({ unit: "list", count: 4, classicStart: false, html: true }, rng);
    expect(list.match(/<li>/g)).toHaveLength(4);
  });
});
