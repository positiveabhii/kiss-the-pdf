import { faceFamily, type FontKey } from "./fonts";
import type { Layout } from "./layout";

/**
 * Draws one laid-out page as an SVG string. Text positions and widths come
 * from the layout (font metrics), and `textLength` pins each run to exactly
 * that width, so the preview matches the PDF even if a browser shapes text
 * slightly differently.
 */

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const n = (v: number) => (Math.round(v * 100) / 100).toString();
const SAFE_IMG = /^data:image\/(png|jpe?g);base64,[A-Za-z0-9+/=]+$/;
const HEX = /^#[0-9a-f]{6}$/i;
const col = (c: string | undefined) => (c && HEX.test(c) ? c : "none");

export type SvgFonts = Record<FontKey, string>;

/** CSS font-family values for each key: the loaded face, then a generic fallback. */
export function svgFonts(l: Layout, generic?: { serif: boolean }): SvgFonts {
  const out = {} as SvgFonts;
  for (const k of Object.keys(l.plan) as FontKey[]) {
    const p = l.plan[k];
    out[k] = generic ? (generic.serif && k !== "fr" && k !== "fb" ? "Georgia, 'Times New Roman', serif" : "Arial, Helvetica, sans-serif") : `'${faceFamily(p.slug, p.weight)}', sans-serif`;
  }
  return out;
}

export function pageSvg(l: Layout, index: number, fonts: SvgFonts, opts: { label?: string; idPrefix?: string; bold?: boolean } = {}): string {
  const page = l.pages[index];
  if (!page) return "";
  const id = opts.idPrefix ?? `p${index}`;
  const parts: string[] = [];
  let clip = 0;
  for (const op of page.ops) {
    switch (op.k) {
      case "rect":
        parts.push(`<rect x="${n(op.x)}" y="${n(op.y)}" width="${n(op.w)}" height="${n(op.h)}"${op.r ? ` rx="${n(op.r)}"` : ""} fill="${col(op.fill)}"/>`);
        break;
      case "line":
        parts.push(`<line x1="${n(op.x1)}" y1="${n(op.y1)}" x2="${n(op.x2)}" y2="${n(op.y2)}" stroke="${col(op.c)}" stroke-width="${n(op.w)}"/>`);
        break;
      case "circle":
        parts.push(`<circle cx="${n(op.cx)}" cy="${n(op.cy)}" r="${n(op.r)}" fill="${col(op.fill)}"${op.stroke ? ` stroke="${col(op.stroke)}" stroke-width="${n(op.sw ?? 1)}"` : ""}/>`);
        break;
      case "image": {
        if (!SAFE_IMG.test(op.src)) break;
        const cid = `${id}c${clip++}`;
        if (op.round) parts.push(`<clipPath id="${cid}"><circle cx="${n(op.x + op.w / 2)}" cy="${n(op.y + op.h / 2)}" r="${n(op.w / 2)}"/></clipPath>`);
        else parts.push(`<clipPath id="${cid}"><rect x="${n(op.x)}" y="${n(op.y)}" width="${n(op.w)}" height="${n(op.h)}" rx="3"/></clipPath>`);
        parts.push(`<image href="${op.src}" x="${n(op.x)}" y="${n(op.y)}" width="${n(op.w)}" height="${n(op.h)}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${cid})"/>`);
        break;
      }
      case "text": {
        if (!op.s.trim()) break;
        const ls = op.ls ? ` letter-spacing="${n(op.ls)}"` : "";
        parts.push(
          `<text x="${n(op.x)}" y="${n(op.y)}" font-family="${esc(fonts[op.f])}" font-size="${n(op.size)}"${opts.bold && (op.f === "b" || op.f === "h" || op.f === "fb") ? ' font-weight="700"' : ""} fill="${col(op.c)}"${ls} textLength="${n(op.w - (op.ls ?? 0))}" lengthAdjust="spacingAndGlyphs">${esc(op.s)}</text>`
        );
        break;
      }
      case "link":
        break;
    }
  }
  const label = opts.label ? `<title>${esc(opts.label)}</title>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n(l.width)} ${n(l.height)}" width="100%" role="img" style="display:block;font-kerning:none;font-variant-ligatures:none;white-space:pre"${opts.label ? ` aria-label="${esc(opts.label)}"` : ""}><rect width="100%" height="100%" fill="#ffffff"/>${label}${parts.join("")}</svg>`;
}
