import { makeTranslate, type Translate } from "@/i18n/format";
/**
 * HTML to PDF: sanitising pasted HTML and building the printable document.
 * The string passes here are pure (tested in node); `sanitizeWithDom` runs
 * in the browser as a second, structural pass.
 */

export type PageSize = "A4" | "Letter" | "Legal" | "A3" | "A5";
export type Orientation = "portrait" | "landscape";

export type PageOptions = {
  size: PageSize;
  orientation: Orientation;
  /** Margin in millimetres. */
  marginMm: number;
  /** Keep CSS backgrounds and colours when printing. */
  printBackgrounds: boolean;
  /** Let the preview load http(s) images, stylesheets and fonts. Off by default. */
  allowRemote: boolean;
};

export const DEFAULT_PAGE: PageOptions = { size: "A4", orientation: "portrait", marginMm: 15, printBackgrounds: true, allowRemote: false };

/** Fills {placeholders} only; callers pass their `t` to get the page's language. */
const english: Translate = makeTranslate(undefined);

const DANGEROUS_ELEMENTS = ["script", "iframe", "frame", "frameset", "object", "embed", "applet", "base", "portal", "noscript"];

/** True for URLs that execute code or smuggle documents: javascript:, vbscript:, data:text/html… */
export function isDangerousUrl(value: string): boolean {
  // Browsers ignore control characters and whitespace inside the scheme.
  const v = value.replace(/[\u0000- \u007f]+/g, "").toLowerCase();
  if (v.startsWith("javascript:") || v.startsWith("vbscript:")) return true;
  if (v.startsWith("data:")) return !/^data:image\/(png|jpe?g|gif|webp|avif|bmp|svg\+xml)[;,]/.test(v) && !/^data:font\//.test(v) && !/^data:application\/(font|x-font)/.test(v);
  return false;
}

export type SanitizeReport = { html: string; removed: string[] };

/**
 * String-level sanitiser: removes dangerous elements (with their content),
 * inline event handlers (on*=), javascript:/vbscript: URLs and
 * <meta http-equiv="refresh">. It is a first pass; the preview iframe also
 * runs without script permission, so nothing the user pastes can execute.
 */
export function sanitizeHtmlString(input: string, t: Translate = english): SanitizeReport {
  const removed = new Map<string, number>();
  const bump = (k: string) => removed.set(k, (removed.get(k) ?? 0) + 1);
  let html = input;

  for (const tag of DANGEROUS_ELEMENTS) {
    const paired = new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}\\s*>`, "gi");
    html = html.replace(paired, () => {
      bump(`<${tag}>`);
      return "";
    });
    const single = new RegExp(`<\\/?${tag}\\b[^>]*>`, "gi");
    html = html.replace(single, () => {
      bump(`<${tag}>`);
      return "";
    });
  }

  html = html.replace(/<meta\b[^>]*http-equiv\s*=\s*["']?refresh[^>]*>/gi, () => {
    bump(t("meta refresh"));
    return "";
  });

  // on*="…", on*='…' and unquoted on*=… inside tags.
  html = html.replace(/<[a-z][^>]*>/gi, (tag) =>
    tag
      .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, () => {
        bump(t("event handler attribute"));
        return "";
      })
      .replace(/(\s(?:href|src|action|formaction|xlink:href|data|poster|background)\s*=\s*)("[^"]*"|'[^']*'|[^\s>]+)/gi, (all, attr: string, raw: string) => {
        const value = raw.replace(/^["']|["']$/g, "").replace(/&#x?0*(58|3a);?/gi, ":").replace(/&colon;/gi, ":");
        if (isDangerousUrl(value)) {
          bump(t("javascript: URL"));
          return `${attr}"#"`;
        }
        return all;
      })
  );

  // CSS expression() and javascript: inside inline styles / style blocks.
  html = html.replace(/expression\s*\(|url\s*\(\s*["']?\s*javascript:/gi, () => {
    bump(t("CSS script URL"));
    return "blocked(";
  });

  return { html, removed: [...removed].map(([k, n]) => (n > 1 ? `${n} × ${k}` : k)) };
}

/** Browser-only structural pass over a parsed document (after the string pass). */
export function sanitizeWithDom(doc: Document): number {
  let count = 0;
  doc.querySelectorAll(DANGEROUS_ELEMENTS.join(",")).forEach((el) => {
    el.remove();
    count++;
  });
  doc.querySelectorAll("*").forEach((el) => {
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      if (name.startsWith("on") || (/(href|src|action|data|poster)$/.test(name) && isDangerousUrl(attr.value))) {
        el.removeAttribute(attr.name);
        count++;
      }
    }
  });
  return count;
}

const SIZES_MM: Record<PageSize, [number, number]> = {
  A4: [210, 297],
  Letter: [215.9, 279.4],
  Legal: [215.9, 355.6],
  A3: [297, 420],
  A5: [148, 210],
};

export function pageSizeMm(size: PageSize, orientation: Orientation): [number, number] {
  const [w, h] = SIZES_MM[size];
  return orientation === "landscape" ? [h, w] : [w, h];
}

/** The @page rule and print tweaks injected into the document. */
export function pageCss(o: PageOptions): string {
  const margin = Math.max(0, Math.min(50, Number.isFinite(o.marginMm) ? o.marginMm : 0));
  return [
    `@page { size: ${o.size} ${o.orientation}; margin: ${margin}mm; }`,
    o.printBackgrounds ? "html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }" : "",
    "img, svg, video, canvas { max-width: 100%; height: auto; }",
    "pre, code { white-space: pre-wrap; word-break: break-word; }",
    "table, figure, img, pre, blockquote { break-inside: avoid; }",
    "h1, h2, h3, h4 { break-after: avoid; }",
  ]
    .filter(Boolean)
    .join("\n");
}

/**
 * Content-Security-Policy for the preview: no scripts ever; remote assets only
 * if allowed. Fonts may also come from this site ('self'), so the built-in
 * templates can use the bundled font library (/fonts/library).
 */
export function previewCsp(allowRemote: boolean): string {
  const remote = allowRemote ? " https: http:" : "";
  return [
    "default-src 'none'",
    `img-src data: blob:${remote}`,
    `style-src 'unsafe-inline'${remote}`,
    `font-src 'self' data:${remote}`,
    `media-src data: blob:${remote}`,
    "script-src 'none'",
    "form-action 'none'",
  ].join("; ");
}

function escapeAttr(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

/**
 * Wraps sanitised HTML into a full document with the CSP and @page CSS.
 * Works for fragments and for full documents (the head bits are inserted
 * right after <head>, or a head is created).
 */
export function buildPrintDocument(cleanHtml: string, o: PageOptions, title = "document"): string {
  const headBits = `<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${escapeAttr(previewCsp(o.allowRemote))}"><title>${title.replace(/</g, "&lt;")}</title><style data-kp-page>${pageCss(o)}</style>`;
  if (/<html[\s>]/i.test(cleanHtml)) {
    if (/<head[\s>]/i.test(cleanHtml)) return cleanHtml.replace(/<head([^>]*)>/i, `<head$1>${headBits}`);
    return cleanHtml.replace(/<html([^>]*)>/i, `<html$1><head>${headBits}</head>`);
  }
  return `<!doctype html><html><head>${headBits}<style>body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;line-height:1.5;color:#111;margin:0}</style></head><body>${cleanHtml}</body></html>`;
}

/** File name for the PDF: the <title> of the HTML, else "document". */
export function guessTitle(html: string): string {
  const m = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const t = (m?.[1] ?? "").replace(/\s+/g, " ").trim();
  return t.slice(0, 80) || "document";
}
