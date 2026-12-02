import type { PDFDocumentProxy } from "pdfjs-dist";
import { describe, expect, it, vi } from "vitest";

import { extractText, pageText } from "./pdf-text";

/** A fake pdf.js text item: `size`-point text at (x, y), `width` points wide. */
function item(str: string, x: number, y: number, width = str.length * 5, size = 10, hasEOL = false) {
  return { str, transform: [size, 0, 0, size, x, y], width, height: size, hasEOL };
}

const FLOW = { keepLayout: false };
const LAYOUT = { keepLayout: true };

describe("pageText (flowing)", () => {
  it("returns an empty string when there is no text", () => {
    expect(pageText([], FLOW)).toBe("");
    expect(pageText([item("   ", 0, 700), item("", 0, 680, 0, 10, true)], FLOW)).toBe("");
  });

  it("joins items on one baseline with a space where there is a gap", () => {
    expect(pageText([item("Hello", 50, 700), item("World", 80, 700)], FLOW)).toBe("Hello World");
  });

  it("joins touching items without a space (a word split into runs)", () => {
    // "Hel" ends at x = 65; the next run starts there.
    expect(pageText([item("Hel", 50, 700), item("lo", 65, 700)], FLOW)).toBe("Hello");
    // A gap under 15% of the font size is kerning, not a word break.
    expect(pageText([item("Hel", 50, 700), item("lo", 66, 700)], FLOW)).toBe("Hello");
  });

  it("does not double a space the text already carries", () => {
    expect(pageText([item("Hello ", 50, 700, 30), item("World", 90, 700)], FLOW)).toBe("Hello World");
    expect(pageText([item("Hello", 50, 700), item(" World", 85, 700, 30)], FLOW)).toBe("Hello World");
  });

  it("orders items left to right regardless of input order", () => {
    expect(pageText([item("three", 150, 700), item("one", 50, 700), item("two", 100, 700)], FLOW)).toBe("one two three");
  });

  it("orders lines top to bottom regardless of input order", () => {
    const items = [item("third", 50, 676), item("first", 50, 700), item("second", 50, 688)];
    expect(pageText(items, FLOW)).toBe("first\nsecond\nthird");
  });

  it("groups slightly offset baselines into one line (within 40% of the font size)", () => {
    expect(pageText([item("H", 50, 700, 5), item("2", 58, 697, 5), item("O", 66, 700, 5)], FLOW)).toBe("H 2 O");
  });

  it("splits baselines further apart than the tolerance into separate lines", () => {
    expect(pageText([item("upper", 50, 700), item("lower", 50, 695)], FLOW)).toBe("upper\nlower");
  });

  it("uses the larger font on a line for the baseline tolerance", () => {
    // 6pt apart: too far for 10pt text, close enough next to a 20pt heading.
    expect(pageText([item("Big", 50, 700, 30, 20), item("note", 90, 706, 20, 10)], FLOW)).toBe("Big note");
  });

  it("inserts a blank line at a paragraph break", () => {
    const items = [item("a1", 50, 700), item("a2", 50, 688), item("a3", 50, 676), item("b1", 50, 640), item("b2", 50, 628)];
    expect(pageText(items, FLOW)).toBe("a1\na2\na3\n\nb1\nb2");
  });

  it("does not insert blank lines for evenly spaced lines", () => {
    const items = [item("a", 50, 700), item("b", 50, 670), item("c", 50, 640)];
    expect(pageText(items, FLOW)).toBe("a\nb\nc");
  });

  it("trims trailing whitespace on each line", () => {
    expect(pageText([item("end  ", 50, 700, 25), item("next", 50, 688)], FLOW)).toBe("end\nnext");
  });

  it("skips whitespace-only lines and non-text items", () => {
    const items = [
      { type: "beginMarkedContent" },
      item("first", 50, 700),
      item("  ", 50, 688),
      null,
      item("", 80, 700, 0, 10, true),
      item("second", 50, 676),
      { type: "endMarkedContent" },
    ];
    expect(pageText(items, FLOW)).toBe("first\nsecond");
  });

  it("takes the font size from the transform when text is scaled", () => {
    // 24pt text: a 3pt gap is under 15% of the size, so no space.
    const big = (str: string, x: number, width: number) => ({ str, transform: [24, 0, 0, 24, x, 700], width, height: 0 });
    expect(pageText([big("Ti", 50, 20), big("tle", 73, 30)], FLOW)).toBe("Title");
    expect(pageText([item("Ti", 50, 700, 20), item("tle", 73, 700, 30)], FLOW)).toBe("Ti tle");
  });
});

describe("pageText (keep layout)", () => {
  it("pads items to their column so table columns line up", () => {
    const items = [
      item("Name", 50, 700),
      item("Qty", 150, 700),
      item("Apple", 50, 688),
      item("3", 150, 688),
    ];
    // Average glyph width is 5pt, so x = 150 is column (150 - 50) / 5 = 20.
    expect(pageText(items, LAYOUT)).toBe(`Name${" ".repeat(16)}Qty\nApple${" ".repeat(15)}3`);
  });

  it("measures columns from the leftmost item on the page", () => {
    const items = [item("Title", 100, 700), item("body", 50, 688)];
    expect(pageText(items, LAYOUT)).toBe(`${" ".repeat(10)}Title\nbody`);
  });

  it("keeps a single space when an item would overlap the previous one", () => {
    expect(pageText([item("Hello", 50, 700), item("World", 60, 700)], LAYOUT)).toBe("Hello World");
  });

  it("still marks paragraph breaks", () => {
    const items = [item("a1", 50, 700), item("a2", 50, 688), item("a3", 50, 676), item("b1", 50, 640)];
    expect(pageText(items, LAYOUT)).toBe("a1\na2\na3\n\nb1");
  });
});

describe("extractText", () => {
  function fakeDoc(pages: Record<number, unknown[]>) {
    const cleanup = vi.fn();
    const getPage = vi.fn(async (n: number) => ({
      getTextContent: async () => ({ items: pages[n] ?? [] }),
      cleanup,
    }));
    return { doc: { getPage } as unknown as PDFDocumentProxy, getPage, cleanup };
  }

  const pages = {
    1: [item("Page one", 50, 700)],
    2: [],
    3: [item("Page", 50, 700), item("three", 75, 700)],
  };

  it("joins the requested pages with a blank line and ends with a newline", async () => {
    const { doc, getPage, cleanup } = fakeDoc(pages);
    const r = await extractText(doc, [1, 3], { keepLayout: false, separators: false });
    expect(r).toEqual({ text: "Page one\n\nPage three\n", pages: 2, emptyPages: [] });
    expect(getPage.mock.calls.map((c) => c[0])).toEqual([1, 3]);
    expect(cleanup).toHaveBeenCalledTimes(2);
  });

  it("lists pages without text and leaves them out of the output", async () => {
    const { doc } = fakeDoc(pages);
    const r = await extractText(doc, [1, 2, 3], { keepLayout: false, separators: false });
    expect(r.text).toBe("Page one\n\nPage three\n");
    expect(r.emptyPages).toEqual([2]);
    expect(r.pages).toBe(3);
  });

  it("adds a header per page with separators, including empty pages", async () => {
    const { doc } = fakeDoc(pages);
    const r = await extractText(doc, [1, 2], { keepLayout: false, separators: true });
    expect(r.text).toBe("----- Page 1 -----\nPage one\n\n----- Page 2 -----\n\n");
    expect(r.emptyPages).toEqual([2]);
  });

  it("reports progress after each page", async () => {
    const { doc } = fakeDoc(pages);
    const onProgress = vi.fn();
    await extractText(doc, [3, 1], { keepLayout: false, separators: false }, onProgress);
    expect(onProgress.mock.calls).toEqual([
      [1, 2],
      [2, 2],
    ]);
  });

  it("rejects with an AbortError when the signal is already aborted", async () => {
    const { doc, getPage } = fakeDoc(pages);
    const controller = new AbortController();
    controller.abort();
    await expect(extractText(doc, [1], { keepLayout: false, separators: false }, undefined, controller.signal)).rejects.toMatchObject({ name: "AbortError" });
    expect(getPage).not.toHaveBeenCalled();
  });
});
