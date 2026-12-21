import { describe, expect, it } from "vitest";

import { dirname, extractFontFaces, isExternal, resolveHref, rewriteCssUrls, scopeBookCss, splitFragment } from "./epub-paths";
import { readerAction } from "./keys";
import { brownNoise, loopPoints, makeSeamless, pinkNoise, whiteNoise } from "./noise";
import { loadPosition, MAX_BOOKS, positionKey, savePosition, worthResuming, type KeyValueStore } from "./position";
import { buildSpreads, chooseFlowLayout, chooseLayout, fitBox, flowPageBox, spreadIndexForPage, spreadLabel } from "./spreads";
import { chunkParagraphs, isChapterHeading, paragraphs, titleFromFileName } from "./txt";

describe("spreads", () => {
  it("puts the cover alone, then pairs", () => {
    expect(buildSpreads(5, "double", true)).toEqual([
      { left: null, right: 1 },
      { left: 2, right: 3 },
      { left: 4, right: 5 },
    ]);
    expect(buildSpreads(4, "double", true).at(-1)).toEqual({ left: 4, right: null });
  });
  it("pairs from page 1 without a cover", () => {
    expect(buildSpreads(3, "double", false)).toEqual([
      { left: 1, right: 2 },
      { left: 3, right: null },
    ]);
  });
  it("single layout has one page per spread", () => {
    expect(buildSpreads(2, "single", true)).toEqual([
      { left: null, right: 1 },
      { left: null, right: 2 },
    ]);
    expect(buildSpreads(0, "double", true)).toEqual([]);
  });
  it("finds the spread for a page and clamps", () => {
    const s = buildSpreads(9, "double", true);
    expect(spreadIndexForPage(s, 1)).toBe(0);
    expect(spreadIndexForPage(s, 3)).toBe(1);
    expect(spreadIndexForPage(s, 9)).toBe(4);
    expect(spreadIndexForPage(s, 99)).toBe(4);
    expect(spreadIndexForPage(s, -3)).toBe(0);
  });
  it("labels spreads", () => {
    expect(spreadLabel({ left: 2, right: 3 }, 9)).toBe("Pages 2–3 of 9");
    expect(spreadLabel({ left: null, right: 1 }, 9)).toBe("Page 1 of 9");
  });
  it("fits boxes and picks a layout", () => {
    expect(fitBox(200, 100, 1)).toEqual({ w: 100, h: 100 });
    expect(fitBox(100, 200, 1)).toEqual({ w: 100, h: 100 });
    expect(chooseLayout(1400, 800, 0.707)).toBe("double");
    expect(chooseLayout(390, 800, 0.707)).toBe("single");
    expect(chooseLayout(1000, 800, 1.414)).toBe("single");
    expect(chooseLayout(390, 800, 0.707, "double")).toBe("double");
    expect(chooseFlowLayout(1400, 800)).toBe("double");
    expect(chooseFlowLayout(800, 1000)).toBe("single");
    const box = flowPageBox(1400, 800, "double");
    expect(box.h).toBe(800);
    expect(box.w).toBeLessThanOrEqual(640);
  });
});

describe("keys", () => {
  it("maps reading keys", () => {
    expect(readerAction({ key: "ArrowRight" })).toBe("next");
    expect(readerAction({ key: " " })).toBe("next");
    expect(readerAction({ key: " ", shiftKey: true })).toBe("prev");
    expect(readerAction({ key: "PageUp" })).toBe("prev");
    expect(readerAction({ key: "f" })).toBe("fullscreen");
    expect(readerAction({ key: "M" })).toBe("music");
    expect(readerAction({ key: "Escape" })).toBe("escape");
    expect(readerAction({ key: "?" })).toBe("help");
  });
  it("leaves modified keys to the browser", () => {
    expect(readerAction({ key: "f", metaKey: true })).toBeNull();
    expect(readerAction({ key: "ArrowLeft", altKey: true })).toBeNull();
    expect(readerAction({ key: "x" })).toBeNull();
  });
});

function memoryStore(): KeyValueStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) };
}

describe("position", () => {
  it("round-trips and validates", () => {
    const s = memoryStore();
    const key = positionKey("book.pdf", 1234);
    savePosition(s, key, { kind: "page", page: 12, pages: 300, at: 1 });
    expect(loadPosition(s, key)).toEqual({ kind: "page", page: 12, pages: 300, at: 1 });
    s.setItem(key, "{broken");
    expect(loadPosition(s, key)).toBeNull();
    s.setItem(key, JSON.stringify({ kind: "page", page: 0, pages: 3 }));
    expect(loadPosition(s, key)).toBeNull();
    expect(loadPosition(null, key)).toBeNull();
  });
  it("forgets the oldest books", () => {
    const s = memoryStore();
    for (let i = 0; i < MAX_BOOKS + 5; i++) savePosition(s, positionKey(`b${i}`, i), { kind: "page", page: 2, pages: 9, at: i });
    expect(loadPosition(s, positionKey("b0", 0))).toBeNull();
    expect(loadPosition(s, positionKey(`b${MAX_BOOKS + 4}`, MAX_BOOKS + 4))).not.toBeNull();
  });
  it("only offers to resume past the start", () => {
    expect(worthResuming({ kind: "page", page: 1, pages: 9, at: 0 })).toBe(false);
    expect(worthResuming({ kind: "flow", chapter: 0, frac: 0.5, percent: 3, at: 0 })).toBe(true);
    expect(worthResuming(null)).toBe(false);
  });
});

describe("noise", () => {
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  it("stays in range", () => {
    for (const gen of [whiteNoise, brownNoise, pinkNoise]) {
      const a = gen(4000, rand);
      expect(a.length).toBe(4000);
      expect(Math.max(...a.map(Math.abs))).toBeLessThanOrEqual(0.6 + 1e-6);
    }
  });
  it("crossfades the loop seam", () => {
    const a = new Float32Array([1, 1, 1, 1, 0, 0, 0, 0]);
    const out = makeSeamless(a, 2);
    expect(out.length).toBe(6);
    expect(out[0]).toBeCloseTo(0);
  });
  it("skips encoder padding", () => {
    const a = new Float32Array(100).fill(0.5);
    a.fill(0, 0, 10);
    a.fill(0, 95);
    expect(loopPoints(a)).toEqual({ start: 10, end: 95 });
    expect(loopPoints(new Float32Array(10))).toEqual({ start: 0, end: 10 });
  });
});

describe("txt", () => {
  it("splits paragraphs and chapters", () => {
    expect(paragraphs("\uFEFFOne\nline\n\nTwo\r\n\r\n\r\nThree")).toEqual(["One line", "Two", "Three"]);
    expect(isChapterHeading("Chapter 12")).toBe(true);
    expect(isChapterHeading("CHAPTER XII. The End")).toBe(true);
    expect(isChapterHeading("It was a dark and stormy night, and the chapter began.")).toBe(false);
    const chunks = chunkParagraphs(["Chapter 1", "a".repeat(300), "Chapter 2", "b"], 30_000);
    expect(chunks.map((c) => c.title)).toEqual(["Chapter 1", "Chapter 2"]);
    expect(chunkParagraphs(["x".repeat(60), "y".repeat(60)], 100)).toHaveLength(2);
    expect(titleFromFileName("my-book_final.txt")).toBe("my book final");
  });
});

describe("epub paths", () => {
  it("resolves hrefs inside the zip only", () => {
    expect(dirname("OEBPS/Text/ch1.xhtml")).toBe("OEBPS/Text/");
    expect(resolveHref("OEBPS/Text/ch1.xhtml", "../Images/a%20b.jpg")).toBe("OEBPS/Images/a b.jpg");
    expect(resolveHref("OEBPS/Text/ch1.xhtml", "ch2.xhtml#sec")).toBe("OEBPS/Text/ch2.xhtml");
    expect(resolveHref("OEBPS/Text/ch1.xhtml", "#sec")).toBe("OEBPS/Text/ch1.xhtml");
    expect(resolveHref("OEBPS/content.opf", "/OEBPS/x.css")).toBe("OEBPS/x.css");
    expect(resolveHref("a.xhtml", "../../etc/passwd")).toBeNull();
    expect(resolveHref("a.xhtml", "https://example.com/x.png")).toBeNull();
    expect(resolveHref("a.xhtml", "javascript:alert(1)")).toBeNull();
    expect(isExternal("//cdn.example.com/x")).toBe(true);
    expect(splitFragment("a.xhtml#b")).toEqual({ path: "a.xhtml", fragment: "b" });
  });
  it("rewrites CSS urls and drops external ones", () => {
    const { css, imports } = rewriteCssUrls(
      `@import url("base.css"); /* c */ body{background:url(../img/bg.png)} .x{background:url('https://evil.example/t.gif')}`,
      (u) => (isExternal(u) ? null : `blob:${u}`)
    );
    expect(imports).toEqual(["base.css"]);
    expect(css).toContain('url("blob:../img/bg.png")');
    expect(css).toContain("background:none");
    expect(css).not.toContain("evil");
  });
  it("scopes html/body selectors and removes pagination fights", () => {
    const out = scopeBookCss("html, body { margin: 0 } body.x p { columns: 2; color: red } div { position: fixed; column-count: 3 }");
    expect(out).toContain(".epub-body, .epub-body {");
    expect(out).toContain(".epub-body.x p");
    expect(out).not.toMatch(/columns|column-count|position: fixed/);
    expect(out).toContain("color: red");
  });
  it("extracts font faces", () => {
    const r = extractFontFaces("@font-face { font-family: A; src: url(x) } p { color: red }");
    expect(r.fontFaces).toHaveLength(1);
    expect(r.css.trim()).toBe("p { color: red }");
  });
});
