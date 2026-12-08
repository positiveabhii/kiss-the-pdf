import { describe, expect, it, vi } from "vitest";

// redact.ts pulls in the pdf.js loader (React hooks, worker URL) at module
// level. The geometry under test needs none of it.
vi.mock("../../core/pdfjs", () => ({
  openPdfJs: vi.fn(),
  releaseCanvas: vi.fn(),
  renderPageToCanvas: vi.fn(),
}));

import { markToViewportRect, mergeMarks, type RedactMark } from "./redact";

type Box = [x0: number, y0: number, x1: number, y1: number];

/**
 * Stand-in for a pdf.js PageViewport: maps PDF user space (origin bottom-left,
 * y up) to canvas pixels (origin top-left, y down) for a page box, a scale and
 * a /Rotate value, the way pdf.js displays the page.
 */
function fakeViewport(box: Box, scale: number, rotation: 0 | 90 | 180 | 270) {
  const [x0, y0, x1, y1] = box;
  const rotated = rotation === 90 || rotation === 270;
  return {
    width: (rotated ? y1 - y0 : x1 - x0) * scale,
    height: (rotated ? x1 - x0 : y1 - y0) * scale,
    convertToViewportPoint(x: number, y: number): number[] {
      switch (rotation) {
        case 0:
          return [(x - x0) * scale, (y1 - y) * scale];
        case 90:
          return [(y - y0) * scale, (x - x0) * scale];
        case 180:
          return [(x1 - x) * scale, (y - y0) * scale];
        case 270:
          return [(y1 - y) * scale, (x1 - x) * scale];
      }
    },
  };
}

const LETTER: Box = [0, 0, 612, 792];
const MARK = { x: 100, y: 200, width: 50, height: 20 };

describe("markToViewportRect", () => {
  it("flips the y axis on an unrotated page", () => {
    // Top edge of the mark is y = 220, i.e. 792 - 220 = 572 from the top.
    expect(markToViewportRect(fakeViewport(LETTER, 1, 0), MARK)).toEqual({ left: 100, top: 572, width: 50, height: 20 });
  });

  it("scales with the viewport", () => {
    expect(markToViewportRect(fakeViewport(LETTER, 2, 0), MARK)).toEqual({ left: 200, top: 1144, width: 100, height: 40 });
  });

  it("handles fractional scales such as 150 dpi", () => {
    const r = markToViewportRect(fakeViewport(LETTER, 150 / 72, 0), MARK);
    expect(r.left).toBeCloseTo(208.333, 3);
    expect(r.top).toBeCloseTo(1191.667, 3);
    expect(r.width).toBeCloseTo(104.167, 3);
    expect(r.height).toBeCloseTo(41.667, 3);
  });

  it("swaps width and height on a page rotated 90°", () => {
    expect(markToViewportRect(fakeViewport(LETTER, 1, 90), MARK)).toEqual({ left: 200, top: 100, width: 20, height: 50 });
  });

  it("mirrors both axes on a page rotated 180°", () => {
    // Right edge x = 150 → 612 - 150 = 462 from the left; bottom edge y = 200 is the top.
    expect(markToViewportRect(fakeViewport(LETTER, 1, 180), MARK)).toEqual({ left: 462, top: 200, width: 50, height: 20 });
  });

  it("swaps and mirrors on a page rotated 270°", () => {
    expect(markToViewportRect(fakeViewport(LETTER, 1, 270), MARK)).toEqual({ left: 572, top: 462, width: 20, height: 50 });
  });

  it("combines rotation and scale", () => {
    expect(markToViewportRect(fakeViewport(LETTER, 2, 90), MARK)).toEqual({ left: 400, top: 200, width: 40, height: 100 });
  });

  it("subtracts a non-zero crop box origin", () => {
    const crop: Box = [50, 100, 562, 692];
    expect(markToViewportRect(fakeViewport(crop, 1, 0), MARK)).toEqual({ left: 50, top: 472, width: 50, height: 20 });
  });

  it("handles an offset crop box on a rotated page", () => {
    const crop: Box = [50, 100, 562, 692];
    expect(markToViewportRect(fakeViewport(crop, 1, 90), MARK)).toEqual({ left: 100, top: 50, width: 20, height: 50 });
    expect(markToViewportRect(fakeViewport(crop, 2, 270), MARK)).toEqual({ left: 944, top: 824, width: 40, height: 100 });
  });

  it("handles a crop box with a negative origin", () => {
    const crop: Box = [-20, -30, 592, 762];
    expect(markToViewportRect(fakeViewport(crop, 1, 0), MARK)).toEqual({ left: 120, top: 542, width: 50, height: 20 });
  });

  it("keeps the rectangle inside the viewport for a mark covering the whole page", () => {
    for (const rotation of [0, 90, 180, 270] as const) {
      const vp = fakeViewport(LETTER, 1.5, rotation);
      const r = markToViewportRect(vp, { x: 0, y: 0, width: 612, height: 792 });
      expect(r, `rotation ${rotation}`).toEqual({ left: 0, top: 0, width: vp.width, height: vp.height });
    }
  });

  it("normalises a mark drawn with negative width and height", () => {
    const flipped = { x: 150, y: 220, width: -50, height: -20 };
    expect(markToViewportRect(fakeViewport(LETTER, 1, 0), flipped)).toEqual(markToViewportRect(fakeViewport(LETTER, 1, 0), MARK));
  });

  it("returns a zero-size rectangle for a zero-size mark", () => {
    expect(markToViewportRect(fakeViewport(LETTER, 1, 0), { x: 10, y: 10, width: 0, height: 0 })).toEqual({ left: 10, top: 782, width: 0, height: 0 });
  });
});

describe("mergeMarks", () => {
  const mark = (id: string, over: Partial<RedactMark> = {}): RedactMark => ({ id, page: 1, x: 10, y: 20, width: 30, height: 12, source: "search", ...over });

  it("drops added marks that sit on an existing mark", () => {
    const existing = [mark("a")];
    const merged = mergeMarks(existing, [mark("b", { x: 10.2, height: 11.8 }), mark("c", { page: 2 })]);
    expect(merged.map((m) => m.id)).toEqual(["a", "c"]);
  });

  it("drops duplicates within the added marks too", () => {
    expect(mergeMarks([], [mark("a"), mark("b"), mark("c", { y: 80 })]).map((m) => m.id)).toEqual(["a", "c"]);
  });
});
