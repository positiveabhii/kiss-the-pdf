import { cssLengthToPt } from "./ops/docx-inspect";

/**
 * Browser side of Word to PDF: docx-preview draws one <section class="docx">
 * per run of content between explicit page or section breaks, at the page's
 * width but growing as tall as the content. A printed page has a fixed
 * height, so this pass splits each section into real pages: the content
 * that overflows moves to a new section with the same size, margins, header
 * and footer. Tables split between rows. A single block taller than a whole
 * page stays in one piece and is counted in `oversize` (the browser breaks it
 * when printing).
 */

const PT_TO_PX = 96 / 72;

export interface PaginateResult {
  pages: number;
  oversize: number;
  sizes: { width: number; height: number }[];
}

/** Content children that flow on a page (articles hold the body). */
function flowChildren(section: HTMLElement): HTMLElement[] {
  return [...section.querySelectorAll<HTMLElement>(":scope > article")].flatMap((a) => [...a.children] as HTMLElement[]);
}

function pageHeightPx(section: HTMLElement): number {
  const pt = cssLengthToPt(section.style.minHeight);
  return Number.isFinite(pt) && pt > 0 ? pt * PT_TO_PX : 0;
}

/** Bottom edge (relative to the section's top) that body content must stay above. */
function contentLimit(section: HTMLElement, pageH: number): number {
  const style = section.ownerDocument.defaultView!.getComputedStyle(section);
  const padBottom = parseFloat(style.paddingBottom) || 0;
  const footer = section.querySelector<HTMLElement>(":scope > footer");
  // The footer sits in the bottom margin (negative margin); only what sticks out of the margin takes body space.
  let footerExtra = 0;
  if (footer) {
    const fs = section.ownerDocument.defaultView!.getComputedStyle(footer);
    footerExtra = Math.max(0, footer.offsetHeight + (parseFloat(fs.marginBottom) || 0) + (parseFloat(fs.marginTop) || 0));
  }
  const notes = [...section.children].filter((c) => c.tagName === "OL" || c.classList.toString().includes("footnote")) as HTMLElement[];
  const notesH = notes.reduce((h, el) => h + el.offsetHeight, 0);
  return pageH - padBottom - footerExtra - notesH;
}

/** Move `from` and everything after it (in its article and later articles) into a new page after `section`. */
function splitAt(section: HTMLElement, from: HTMLElement): HTMLElement {
  const next = section.cloneNode(false) as HTMLElement;
  const header = section.querySelector(":scope > header");
  if (header) next.appendChild(header.cloneNode(true));
  const articles = [...section.querySelectorAll<HTMLElement>(":scope > article")];
  const startArticle = from.parentElement as HTMLElement;
  let moving = false;
  for (const article of articles) {
    if (article === startArticle) {
      moving = true;
      const fresh = article.cloneNode(false) as HTMLElement;
      let el: Element | null = from;
      while (el) {
        const after: Element | null = el.nextElementSibling;
        fresh.appendChild(el);
        el = after;
      }
      next.appendChild(fresh);
    } else if (moving) {
      next.appendChild(article);
    }
  }
  // Footnotes follow the text they belong to; the footer goes on every page.
  for (const c of [...section.children]) {
    if (c.tagName !== "HEADER" && c.tagName !== "FOOTER" && c.tagName !== "ARTICLE") next.appendChild(c);
  }
  const footer = section.querySelector(":scope > footer");
  if (footer) next.appendChild(footer.cloneNode(true));
  section.after(next);
  return next;
}

/** Split a table so the rows that fit stay; returns the new table holding the rest, or null if no row fits. */
function splitTable(table: HTMLTableElement, limitBottom: number, top: number): HTMLTableElement | null {
  const rows = [...table.rows];
  let cut = -1;
  for (let i = 0; i < rows.length; i++) {
    if (rows[i].getBoundingClientRect().bottom - top > limitBottom) {
      cut = i;
      break;
    }
  }
  if (cut <= 0) return null;
  const rest = table.cloneNode(false) as HTMLTableElement;
  const colgroup = table.querySelector(":scope > colgroup");
  if (colgroup) rest.appendChild(colgroup.cloneNode(true));
  const body = rows[cut].parentElement !== table ? (rows[cut].parentElement!.cloneNode(false) as HTMLElement) : null;
  const into = body ?? rest;
  if (body) rest.appendChild(body);
  for (const r of rows.slice(cut)) into.appendChild(r);
  table.after(rest);
  return rest;
}

/** Split one rendered page if its content is taller than the page. Returns the new page, if any. */
function splitPage(section: HTMLElement, onOversize: () => void): HTMLElement | null {
  const pageH = pageHeightPx(section);
  if (!pageH || section.scrollHeight <= pageH + 1) return null;
  const top = section.getBoundingClientRect().top;
  const limit = contentLimit(section, pageH);
  const children = flowChildren(section);
  for (let i = 0; i < children.length; i++) {
    const el = children[i];
    const rect = el.getBoundingClientRect();
    if (rect.bottom - top <= limit + 0.5) continue;
    if (el instanceof HTMLTableElement) {
      const rest = splitTable(el, limit, top);
      if (rest) return splitAt(section, rest);
    }
    if (i === 0) {
      // Taller than a page on its own: keep it whole and carry on after it.
      onOversize();
      return children[1] ? splitAt(section, children[1]) : null;
    }
    return splitAt(section, el);
  }
  return null;
}

/** Paginate every rendered section in `root`, fix each page's height and return the page sizes. */
export function paginate(root: HTMLElement): PaginateResult {
  let oversize = 0;
  const sections = [...root.querySelectorAll<HTMLElement>("section.docx")];
  for (const first of sections) {
    let current: HTMLElement | null = first;
    for (let guard = 0; current && guard < 2000; guard++) current = splitPage(current, () => oversize++);
  }
  const pages = [...root.querySelectorAll<HTMLElement>("section.docx")];
  const sizes = pages.map((p) => {
    const width = cssLengthToPt(p.style.width) || 612;
    const height = cssLengthToPt(p.style.minHeight) || 792;
    // A page whose content fits gets exactly the page height, so printing can't spill onto a blank page.
    if (p.scrollHeight <= height * PT_TO_PX + 1) p.style.height = `${height}pt`;
    return { width, height };
  });
  return { pages: pages.length, oversize, sizes };
}

/**
 * Fonts the document asks for that this device can't show: neither
 * installed nor embedded. Measured on a canvas against two fallbacks, the
 * usual way to detect a local font without any network request.
 */
export function missingFonts(doc: Document, fonts: string[], embedded: string[]): string[] {
  const canvas = doc.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return [];
  const sample = "mmmmmmmmmmlli1WQ@#";
  const width = (family: string) => {
    ctx.font = `72px ${family}`;
    return ctx.measureText(sample).width;
  };
  const fallbacks = ["monospace", "serif", "sans-serif"].map((f) => ({ f, w: width(f) }));
  const embeddedSet = new Set(embedded.map((e) => e.toLowerCase()));
  return fonts.filter((name) => {
    if (embeddedSet.has(name.toLowerCase())) return false;
    // Generic family names and symbol fonts don't matter here.
    if (/^(symbol|wingdings|webdings|ms mincho|ms gothic)$/i.test(name)) return false;
    return fallbacks.every(({ f, w }) => width(`"${name.replace(/"/g, "")}", ${f}`) === w);
  });
}
