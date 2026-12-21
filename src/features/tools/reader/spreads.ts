/**
 * Two-page book layout maths. Pages are 1-based. A spread shows a left and a
 * right page; `null` is an empty side (the inside of the front cover, or the
 * back of the last page). In single-page layout every spread has only `right`.
 */

export type Spread = { left: number | null; right: number | null };
export type Layout = "single" | "double";
export type LayoutChoice = "auto" | Layout;

/**
 * Spreads for a book. With `coverAlone` (printed books, PDFs) page 1 sits
 * alone on the right like a cover, then 2–3, 4–5…; otherwise 1–2, 3–4….
 */
export function buildSpreads(pageCount: number, layout: Layout, coverAlone: boolean): Spread[] {
  const n = Math.max(0, Math.floor(pageCount));
  const out: Spread[] = [];
  if (n === 0) return out;
  if (layout === "single") {
    for (let p = 1; p <= n; p++) out.push({ left: null, right: p });
    return out;
  }
  let p = 1;
  if (coverAlone) {
    out.push({ left: null, right: 1 });
    p = 2;
  }
  for (; p <= n; p += 2) out.push({ left: p, right: p + 1 <= n ? p + 1 : null });
  return out;
}

/** Index of the spread that shows `page` (clamped into range). */
export function spreadIndexForPage(spreads: Spread[], page: number): number {
  if (spreads.length === 0) return 0;
  for (let i = 0; i < spreads.length; i++) {
    const s = spreads[i];
    if (s.left === page || s.right === page) return i;
  }
  const first = firstPage(spreads[0]);
  return page < first ? 0 : spreads.length - 1;
}

/** The lowest page number a spread shows. */
export function firstPage(s: Spread): number {
  return s.left ?? s.right ?? 1;
}

/** The highest page number a spread shows. */
export function lastPage(s: Spread): number {
  return s.right ?? s.left ?? 1;
}

/** "Page 1 of 9", "Pages 2–3 of 9". */
export function spreadLabel(s: Spread, total: number): string {
  if (s.left !== null && s.right !== null) return `Pages ${s.left}–${s.right} of ${total}`;
  return `Page ${firstPage(s)} of ${total}`;
}

/** Largest box with `aspect` (width / height) inside `w` × `h`. */
export function fitBox(w: number, h: number, aspect: number): { w: number; h: number } {
  if (!(w > 0) || !(h > 0) || !(aspect > 0)) return { w: 0, h: 0 };
  return w / h > aspect ? { w: h * aspect, h } : { w, h: w / aspect };
}

/**
 * Two pages side by side when both still get at least 85% of the height a
 * single page would, and the stage is wide enough to read two pages.
 */
export function chooseLayout(stageW: number, stageH: number, pageAspect: number, choice: LayoutChoice = "auto"): Layout {
  if (choice !== "auto") return choice;
  if (stageW < 720 || !(pageAspect > 0)) return "single";
  const halfW = stageW / 2;
  const pageWAtFullHeight = stageH * pageAspect;
  return halfW >= pageWAtFullHeight * 0.85 ? "double" : "single";
}

/**
 * Page box for reflowable text: fill the height, keep a book-like proportion
 * and a comfortable line length.
 */
export function flowPageBox(stageW: number, stageH: number, layout: Layout): { w: number; h: number } {
  const h = Math.max(200, Math.floor(stageH));
  const maxW = layout === "double" ? Math.floor(stageW / 2) : Math.floor(stageW);
  const w = Math.max(240, Math.min(maxW, Math.round(h * 0.75), layout === "double" ? 640 : 720));
  return { w, h };
}

/** Flow books read in pairs once the stage is wide enough for two comfortable pages. */
export function chooseFlowLayout(stageW: number, stageH: number, choice: LayoutChoice = "auto"): Layout {
  if (choice !== "auto") return choice;
  return stageW >= 900 && stageW / Math.max(1, stageH) >= 1.15 ? "double" : "single";
}
