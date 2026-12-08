import { describe, expect, it } from "vitest";
import { flipText, unflip, lineStyle, removeLineStyles, untransformed, graphemes } from "./flip-core";
import { toPlainText, DEFAULT_PLAIN, looksFancy } from "./plain-core";
import { FANCY_BY_ID } from "@/features/tools/fonts/fancy-text";
import { analyse, splitSentences, sentenceInfo } from "./readability-core";
import { doubledWords, tokenize, overusedWords, repeatedPhrases, echoes, fixDoubled } from "./repeat-core";
import { imageToAscii, DEFAULT_ASCII, gridSize, coloredHtml } from "./ascii-core";
import { wrapLine, layout, paginate } from "./pdf-layout";

describe("flip text", () => {
  it("turns text upside down and back", () => {
    expect(flipText("hello", "upside-down")).toBe("ollǝɥ");
    expect(flipText("Hi!", "upside-down")).toBe("¡ᴉH");
    expect(unflip(flipText("hello world 69", "upside-down"))).toBe("hello world 69");
    expect(flipText("ab\ncd", "upside-down")).toBe("pɔ\nqɐ");
  });
  it("reverses, mirrors and keeps emoji intact", () => {
    expect(flipText("abc 👍🏽", "backwards")).toBe("👍🏽 cba");
    expect(flipText("one two three", "reverse-words")).toBe("three two one");
    expect(flipText("one two", "reverse-each-word")).toBe("eno owt");
    expect(flipText("b(", "mirror")).toBe(")d");
    expect(graphemes("🇮🇳é").length).toBe(2);
    expect(untransformed("añ", "upside-down")).toEqual(["ñ"]);
  });
  it("adds and removes combining line styles", () => {
    expect(lineStyle("ab c", "strike")).toBe("a̶b̶ ̶c̶");
    expect(lineStyle("ab c", "underline", false)).toBe("a̲b̲ c̲");
    expect(removeLineStyles(lineStyle("hi\nyo", "double-underline"))).toBe("hi\nyo");
  });
});

describe("fancy to plain", () => {
  it("undoes every style of the fancy text generator", () => {
    for (const id of ["bold", "italic", "script", "fraktur", "double-struck", "sans-bold", "monospace", "circled", "small-caps", "wide", "bold-script"]) {
      const fancy = FANCY_BY_ID.get(id)!.convert("Hello World 123");
      const expected = id === "small-caps" ? "hello world 123" : "Hello World 123";
      expect(toPlainText(fancy, DEFAULT_PLAIN).output.replace(/\s+/g, " "), id).toBe(id === "circled" ? expected.replace("123", "①②③".normalize("NFKC")) : expected);
    }
  });
  it("removes strike marks, turns upside-down text over and decorations", () => {
    expect(toPlainText("s̶t̶", DEFAULT_PLAIN).output).toBe("st");
    expect(toPlainText("ollǝɥ", { ...DEFAULT_PLAIN, upsideDown: true }).output).toBe("hello");
    expect(toPlainText("★ 𝐇𝐢 ★", { ...DEFAULT_PLAIN, decorations: true }).output).toBe("Hi");
    expect(looksFancy("𝐇𝐢")).toBe(true);
    expect(looksFancy("Hi")).toBe(false);
  });
});

describe("readability", () => {
  const easy = "The cat sat on the mat. The dog ran to the park. We had fun in the sun all day.";
  const hard =
    "Notwithstanding the aforementioned considerations, the implementation of comprehensive organizational restructuring necessitates substantial deliberation regarding interdepartmental communication infrastructure.";
  it("splits sentences without breaking abbreviations", () => {
    expect(splitSentences("Dr. Smith arrived. He said hi! Was it e.g. fine? Yes.")).toEqual(["Dr. Smith arrived.", "He said hi!", "Was it e.g. fine?", "Yes."]);
  });
  it("scores easy text as easy and hard text as hard", () => {
    const e = analyse(easy).scores!;
    const h = analyse(hard).scores!;
    expect(e.fleschEase).toBeGreaterThan(90);
    expect(e.fleschKincaid).toBeLessThan(3);
    expect(h.fleschEase).toBeLessThan(0);
    expect(h.averageGrade).toBeGreaterThan(18);
    expect(sentenceInfo(hard).level).toBe("very-hard");
  });
  it("computes Flesch exactly for a known sample", () => {
    // 10 words, 1 sentence, 10 syllables: 206.835 − 1.015×10 − 84.6×1 = 112.085
    const r = analyse("The cat and the dog ran to the big red.");
    expect(r.words).toBe(10);
    expect(r.syllables).toBe(10);
    expect(r.scores!.fleschEase).toBe(112.1);
  });
  it("flags passive voice and adverbs", () => {
    const s = sentenceInfo("The report was written quickly by the team.");
    expect(s.passive).toBe(true);
    expect(s.adverbs).toEqual(["quickly"]);
    expect(analyse("").scores).toBeNull();
  });
});

describe("repetition", () => {
  it("finds doubled words across lines", () => {
    const d = doubledWords("This is the the end.\nIt it works. Had had.");
    expect(d.map((x) => x.word.replace(/\s+/g, " "))).toEqual(["the the", "It it", "Had had"]);
    expect(fixDoubled("the the end, had had")).toBe("the end, had had");
  });
  it("counts overused words and echoes", () => {
    const t = tokenize("Quality matters. Quality wins. The quality of quality work.");
    expect(overusedWords(t, { skipStopWords: true, minLength: 3, minCount: 2 })[0]).toMatchObject({ word: "quality", count: 4 });
    expect(echoes(t, 5).length).toBeGreaterThan(0);
  });
  it("finds maximal repeated phrases within sentences", () => {
    const t = tokenize("At the end of the day we ship. At the end of the day we rest. The end.");
    const p = repeatedPhrases(t, { min: 2, max: 8, skipStopOnly: true });
    expect(p[0]).toMatchObject({ phrase: "at the end of the day we", count: 2 });
    expect(p.some((x) => x.phrase === "end of the")).toBe(false);
  });
});

describe("ascii art", () => {
  const img = (w: number, h: number, f: (x: number, y: number) => number) => {
    const d = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const v = f(x, y);
        d.set([v, v, v, 255], (y * w + x) * 4);
      }
    return d;
  };
  it("maps dark pixels to dense characters", () => {
    const d = img(40, 8, (x) => (x < 20 ? 0 : 255));
    const r = imageToAscii(d, 40, 8, { ...DEFAULT_ASCII, columns: 10, aspect: 2 });
    expect(r.rows).toBe(1);
    expect(r.text).toBe("@@@@@");
    const inv = imageToAscii(d, 40, 8, { ...DEFAULT_ASCII, columns: 10, invert: true });
    expect(inv.text).toBe("     @@@@@");
    expect(coloredHtml(r)).toContain("color:#000000");
  });
  it("renders braille 2×4 dots per character", () => {
    const d = img(8, 8, () => 0);
    expect(gridSize(8, 8, { ...DEFAULT_ASCII, charset: "braille", columns: 4 }).rows).toBe(2);
    expect(imageToAscii(d, 8, 8, { ...DEFAULT_ASCII, charset: "braille", columns: 4 }).text).toBe("⣿⣿⣿⣿\n⣿⣿⣿⣿");
  });
});

describe("pdf layout", () => {
  const w = (s: string) => s.length; // 1 unit per character
  it("wraps at spaces and hard-breaks long words", () => {
    expect(wrapLine("the quick brown fox", 10, w)).toEqual(["the quick", "brown fox"]);
    expect(wrapLine("abcdefghijkl", 5, w)).toEqual(["abcde", "fghij", "kl"]);
    expect(wrapLine("", 5, w)).toEqual([""]);
  });
  it("keeps source line numbers and paginates", () => {
    const l = layout("aaaa bbbb\ncc", 5, w);
    expect(l).toEqual([{ text: "aaaa", source: 1 }, { text: "bbbb" }, { text: "cc", source: 2 }]);
    expect(paginate([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
  });
});

describe("text to pdf", () => {
  it("builds a paginated PDF and reports characters the font lacks", async () => {
    const { readFileSync } = await import("node:fs");
    const { join } = await import("node:path");
    const { buildTextPdf, DEFAULT_TEXT_PDF } = await import("./text-pdf");
    const noto = readFileSync(join(process.cwd(), "public/fonts/NotoSans-Regular.ttf"));
    const text = "Zoë Łukasz €45 Ωμέγα\nहिन्दी\n" + "word ".repeat(3000);
    const r = await buildTextPdf(text, { ...DEFAULT_TEXT_PDF, lineNumbers: true, title: "Test" }, noto);
    expect(r.pages).toBeGreaterThan(1);
    expect(new TextDecoder().decode(r.bytes.slice(0, 5))).toBe("%PDF-");
    expect(r.missing.length).toBeGreaterThan(0);
    const courier = await buildTextPdf("café Ω", { ...DEFAULT_TEXT_PDF, font: "courier" });
    expect(courier.missing).toEqual(["Ω"]);
  });
});
