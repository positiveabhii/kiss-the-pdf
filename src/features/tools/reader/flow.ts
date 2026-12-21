/**
 * Pagination for reflowable books (EPUB, TXT): each chapter is laid out in CSS
 * columns exactly one page wide inside a shadow root, and a page is one
 * column, shown by sliding the column strip sideways. The same CSS is used to
 * measure (count columns) and to show pages, so the counts always match.
 */
import type { FlowBook, FlowChapter } from "./book-types";
import { MARGIN_PX, type ReaderSettings, type Theme } from "./settings";

export interface PageBox {
  w: number;
  h: number;
}

export interface FlowGeometry {
  /** Text column (inside the margins). */
  cw: number;
  ch: number;
  gap: number;
  left: number;
  top: number;
}

export function geometry(box: PageBox, s: ReaderSettings): FlowGeometry {
  const m = Math.min(MARGIN_PX[s.margin], Math.floor(box.w * 0.12));
  const top = Math.max(24, Math.round(m * 0.9));
  const cw = Math.max(120, Math.floor(box.w - 2 * m));
  const ch = Math.max(120, Math.floor(box.h - top - Math.max(36, top)));
  return { cw, ch, gap: 2 * m, left: m, top };
}

const FONT_STACK: Record<"serif" | "sans", string> = {
  serif: `"Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, "Times New Roman", serif`,
  sans: `system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`,
};

/** Shadow-root CSS for one page of a chapter. */
export function flowCss(box: PageBox, s: ReaderSettings, theme: Theme): string {
  const g = geometry(box, s);
  const fontRule = s.font === "publisher" ? "" : `.flow, .flow * { font-family: ${FONT_STACK[s.font]} !important; }`;
  const forceColors = theme.dark || s.theme !== "paper";
  return `
:host { all: initial; display: block; position: relative; width: ${box.w}px; height: ${box.h}px; overflow: hidden; background: ${theme.page}; color: ${theme.fg}; contain: strict; }
.clip { position: absolute; left: ${g.left}px; top: ${g.top}px; width: ${g.cw}px; height: ${g.ch}px; overflow: hidden; }
.flow {
  box-sizing: content-box !important; position: static !important; margin: 0 !important; padding: 0 !important; border: 0 !important;
  width: ${g.cw}px !important; height: ${g.ch}px !important; max-width: none !important; max-height: none !important;
  columns: ${g.cw}px auto !important; column-gap: ${g.gap}px !important; column-fill: auto !important;
  overflow: visible !important; transform-origin: 0 0;
  font-size: ${s.fontSize}px; line-height: ${s.lineHeight}; color: ${theme.fg};
  text-align: ${s.justify ? "justify" : "start"}; hyphens: ${s.justify ? "auto" : "manual"}; -webkit-hyphens: ${s.justify ? "auto" : "manual"};
  overflow-wrap: break-word; -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility;
}
.flow * { max-width: 100%; box-sizing: border-box; }
.flow img, .flow svg, .flow video, .flow picture { max-width: 100% !important; max-height: ${g.ch}px !important; height: auto; object-fit: contain; break-inside: avoid; }
.flow svg { width: auto; }
.flow figure, .flow table, .flow pre, .flow blockquote { break-inside: avoid-column; }
.flow p { orphans: 2; widows: 2; margin-top: 0; }
.flow h1, .flow h2, .flow h3, .flow h4 { break-after: avoid-column; line-height: 1.25; }
.flow a { color: ${theme.link}; }
.flow pre { white-space: pre-wrap; }
.flow table { border-collapse: collapse; }
${fontRule}
${forceColors ? `.flow, .flow * { color: ${theme.fg} !important; background-color: transparent !important; border-color: ${theme.muted} !important; } .flow a, .flow a * { color: ${theme.link} !important; }` : ""}
`;
}

/** Build the page DOM in a shadow root (replacing what was there). Returns the column strip. */
export function mountChapter(root: ShadowRoot, chapter: FlowChapter, css: string): HTMLDivElement {
  root.replaceChildren();
  const pub = document.createElement("style");
  pub.textContent = chapter.css;
  const ours = document.createElement("style");
  ours.textContent = css;
  const clip = document.createElement("div");
  clip.className = "clip";
  const flow = document.createElement("div");
  flow.className = `flow epub-body ${chapter.bodyClass}`.trim();
  flow.append(chapter.nodes.cloneNode(true));
  clip.append(flow);
  // Publisher CSS first, ours after so the pagination rules win.
  root.append(pub, ours, clip);
  return flow;
}

export function showColumn(flow: HTMLElement, col: number, g: FlowGeometry): void {
  flow.style.transform = col ? `translateX(${-col * (g.cw + g.gap)}px)` : "";
}

function waitForImages(root: ParentNode, ms = 1500): Promise<void> {
  const pending = Array.from(root.querySelectorAll("img")).filter((img) => !img.complete);
  if (!pending.length) return Promise.resolve();
  return Promise.race([
    Promise.all(pending.map((img) => img.decode().catch(() => undefined))).then(() => undefined),
    new Promise<void>((r) => setTimeout(r, ms)),
  ]);
}

/** Number of pages (columns) a mounted chapter takes. */
export function countColumns(flow: HTMLElement, g: FlowGeometry): number {
  const clip = flow.parentElement!;
  const width = Math.max(clip.scrollWidth, flow.scrollWidth);
  return Math.max(1, Math.round((width + g.gap) / (g.cw + g.gap)));
}

/** The column that holds element #id in a mounted chapter, or null. */
export function columnOf(flow: HTMLElement, id: string, g: FlowGeometry): number | null {
  const root = flow.getRootNode() as ShadowRoot;
  const el = root.getElementById?.(id) ?? flow.querySelector(`[id="${CSS.escape(id)}"]`);
  if (!el) return null;
  const prev = flow.style.transform;
  flow.style.transform = "";
  const x = el.getBoundingClientRect().left - flow.getBoundingClientRect().left;
  flow.style.transform = prev;
  return Math.max(0, Math.floor((x + 1) / (g.cw + g.gap)));
}

/** An off-screen page used only for measuring. */
export class FlowMeasurer {
  private host: HTMLDivElement;
  private root: ShadowRoot;

  constructor() {
    this.host = document.createElement("div");
    this.host.setAttribute("aria-hidden", "true");
    Object.assign(this.host.style, { position: "fixed", left: "-100000px", top: "0", visibility: "hidden", pointerEvents: "none" });
    document.body.append(this.host);
    this.root = this.host.attachShadow({ mode: "open" });
  }

  async measure(
    book: FlowBook,
    box: PageBox,
    s: ReaderSettings,
    theme: Theme,
    onProgress: (done: number, total: number) => void,
    signal: { cancelled: boolean }
  ): Promise<number[] | null> {
    const css = flowCss(box, s, theme);
    const g = geometry(box, s);
    const counts: number[] = [];
    let last = performance.now();
    for (let i = 0; i < book.chapters.length; i++) {
      if (signal.cancelled) return null;
      const flow = mountChapter(this.root, book.chapters[i], css);
      await waitForImages(flow);
      if (signal.cancelled) return null;
      counts.push(countColumns(flow, g));
      if (performance.now() - last > 30) {
        onProgress(i + 1, book.chapters.length);
        await new Promise((r) => setTimeout(r, 0));
        last = performance.now();
      }
    }
    this.root.replaceChildren();
    return counts;
  }

  async findFragment(chapter: FlowChapter, id: string, box: PageBox, s: ReaderSettings, theme: Theme): Promise<number | null> {
    const flow = mountChapter(this.root, chapter, flowCss(box, s, theme));
    await waitForImages(flow);
    const col = columnOf(flow, id, geometry(box, s));
    this.root.replaceChildren();
    return col;
  }

  dispose() {
    this.host.remove();
  }
}

/** Global page (1-based) ↔ chapter + column, from per-chapter page counts. */
export function offsetsOf(counts: number[]): number[] {
  const out: number[] = [];
  let acc = 0;
  for (const c of counts) {
    out.push(acc);
    acc += c;
  }
  return out;
}

export function locate(page: number, counts: number[], offsets: number[]): { chapter: number; col: number } {
  let lo = 0;
  let hi = counts.length - 1;
  const idx = page - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (offsets[mid] <= idx) lo = mid;
    else hi = mid - 1;
  }
  return { chapter: lo, col: Math.max(0, Math.min(counts[lo] - 1, idx - offsets[lo])) };
}

/** Where a page sits in its chapter, as 0–1, so it survives re-pagination. */
export function fracOf(page: number, counts: number[], offsets: number[]): { chapter: number; frac: number } {
  const { chapter, col } = locate(page, counts, offsets);
  return { chapter, frac: counts[chapter] > 1 ? col / (counts[chapter] - 1) : 0 };
}

export function pageFromFrac(chapter: number, frac: number, counts: number[], offsets: number[]): number {
  const c = Math.max(0, Math.min(counts.length - 1, chapter));
  return offsets[c] + Math.round(Math.max(0, Math.min(1, frac)) * (counts[c] - 1)) + 1;
}
