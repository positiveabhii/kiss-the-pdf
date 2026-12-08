// Copied from kissthepdf-web/src/features/tools/developer/slug-core.test.ts by scripts/sync-from-web.mjs (source sha256 fe3627b31c3d).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { DEFAULT_SLUG_OPTIONS as D, parseReplacements, slugify, slugifyLines, transliterate } from "./slug-core";

describe("transliterate", () => {
  it("strips Latin accents and special letters", () => {
    expect(transliterate("Crème Brûlée à la Française")).toBe("Creme Brulee a la Francaise");
    expect(transliterate("Straße Øresund Łódź Þór Æsir")).toBe("Strasse Oresund Lodz THor AEsir");
  });
  it("uses German umlaut convention when asked", () => {
    expect(transliterate("Müller Größe", true)).toBe("Mueller Groesse");
    expect(transliterate("Müller")).toBe("Muller");
  });
  it("keeps marks in non-Latin scripts", () => {
    expect(transliterate("हिन\u094dदी")).toBe("हिन\u094dदी");
  });
});

describe("slugify", () => {
  it("makes a basic slug", () => {
    expect(slugify("  Hello, World! It's 2025  ").slug).toBe("hello-world-its-2025");
  });
  it("applies replacements and separators", () => {
    expect(slugify("Tom & Jerry", D).slug).toBe("tom-and-jerry");
    expect(slugify("Tom & Jerry", { ...D, separator: "_" }).slug).toBe("tom_and_jerry");
  });
  it("removes stop words but never everything", () => {
    expect(slugify("The Best Way to Learn a Language", { ...D, removeStopWords: true }).slug).toBe("best-way-learn-language");
    expect(slugify("To Be or Not", { ...D, removeStopWords: true }).slug).toBe("to-be-or-not");
  });
  it("cuts at a word boundary", () => {
    expect(slugify("how to write a great url slug", { ...D, maxLength: 20 }).slug).toBe("how-to-write-a-great");
    expect(slugify("supercalifragilistic word", { ...D, maxLength: 10 }).slug).toBe("supercalif");
  });
  it("drops or keeps non-Latin letters", () => {
    expect(slugify("Привет мир hello", D)).toEqual({ slug: "hello", dropped: 9 });
    expect(slugify("Привет мир", { ...D, keepUnicode: true }).slug).toBe("привет-мир");
  });
  it("can keep case", () => {
    expect(slugify("My Post", { ...D, lowercase: false }).slug).toBe("My-Post");
  });
  it("handles bulk lines", () => {
    expect(slugifyLines("First Post\n\nSecond Post", D).slug).toBe("first-post\n\nsecond-post");
  });
});

describe("parseReplacements", () => {
  it("parses pairs", () => {
    expect(parseReplacements("& = and, @=at\n+ = plus")).toEqual([
      ["&", "and"],
      ["@", "at"],
      ["+", "plus"],
    ]);
  });
});
