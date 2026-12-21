/**
 * Path and CSS helpers for EPUB files (pure string work, no DOM).
 * Paths inside the zip are "/"-separated and relative to the zip root.
 */

/** Folder of a zip path, with a trailing slash ("" for the root). */
export function dirname(path: string): string {
  const i = path.lastIndexOf("/");
  return i < 0 ? "" : path.slice(0, i + 1);
}

export function splitFragment(href: string): { path: string; fragment: string | null } {
  const i = href.indexOf("#");
  return i < 0 ? { path: href, fragment: null } : { path: href.slice(0, i), fragment: href.slice(i + 1) || null };
}

/** True for URLs that point outside the book (or are otherwise not a zip path). */
export function isExternal(url: string): boolean {
  return /^[a-z][a-z0-9+.-]*:/i.test(url.trim()) || url.trim().startsWith("//");
}

function safeDecode(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

/**
 * Resolve `href` (relative, "./", "../", or "/"-rooted) against the file at
 * `basePath`. Returns the zip path without query or fragment, or null for
 * external URLs and paths that climb out of the zip.
 */
export function resolveHref(basePath: string, href: string): string | null {
  const raw = href.trim();
  if (!raw || isExternal(raw)) return null;
  const noFrag = splitFragment(raw).path.split("?")[0];
  if (!noFrag) return basePath.split("#")[0];
  const joined = noFrag.startsWith("/") ? noFrag.slice(1) : dirname(basePath) + noFrag;
  const parts: string[] = [];
  for (const seg of joined.split("/")) {
    if (seg === "" || seg === ".") continue;
    if (seg === "..") {
      if (parts.length === 0) return null;
      parts.pop();
    } else parts.push(safeDecode(seg));
  }
  return parts.join("/");
}

/**
 * Rewrite every url(…) in a stylesheet. `map` gets the raw URL and returns a
 * replacement URL, or null to drop it (replaced by `none`, so no request is
 * made). @import rules are removed and their URLs returned for the caller to
 * inline.
 */
export function rewriteCssUrls(css: string, map: (url: string) => string | null): { css: string; imports: string[] } {
  const imports: string[] = [];
  let out = css.replace(/\/\*[\s\S]*?\*\//g, "");
  out = out.replace(/@import\s+(?:url\(\s*)?(["']?)([^"')\s;]+)\1\s*\)?[^;]*;?/gi, (_m, _q, url: string) => {
    imports.push(url);
    return "";
  });
  out = out.replace(/url\(\s*(["']?)([^"')]*)\1\s*\)/gi, (_m, _q, url: string) => {
    const next = url.trim() ? map(url.trim()) : null;
    return next ? `url("${next.replace(/"/g, "%22")}")` : "none";
  });
  return { css: out, imports };
}

/**
 * Publisher stylesheets target `html` and `body`, which don't exist where the
 * chapter is shown. Point those selectors at the chapter wrapper instead, and
 * drop rules that would fight the pagination (fixed positioning, columns,
 * viewport units for heights are left alone).
 */
export function scopeBookCss(css: string, bodyClass = "epub-body"): string {
  return css
    .replace(/(^|[\s,{}>+~(])(html|body)(?=[\s,.:#[{>+~)])/gi, (_m, pre: string) => `${pre}.${bodyClass}`)
    .replace(/position\s*:\s*fixed/gi, "position:static")
    .replace(/(^|[;{\s])(-webkit-|-moz-)?column-(count|width|gap|fill|rule)\s*:[^;}]*;?/gi, "$1")
    .replace(/(^|[;{\s])columns\s*:[^;}]*;?/gi, "$1");
}

/** Split @font-face rules out of a stylesheet (they must live in the document, not a shadow root). */
export function extractFontFaces(css: string): { css: string; fontFaces: string[] } {
  const fontFaces: string[] = [];
  const rest = css.replace(/@font-face\s*\{[^}]*\}/gi, (m) => {
    fontFaces.push(m);
    return "";
  });
  return { css: rest, fontFaces };
}

/** MIME type for a zip path when the manifest doesn't say. */
export function guessMime(path: string): string {
  const ext = path.toLowerCase().split(".").pop() ?? "";
  const map: Record<string, string> = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    gif: "image/gif",
    webp: "image/webp",
    svg: "image/svg+xml",
    avif: "image/avif",
    css: "text/css",
    ttf: "font/ttf",
    otf: "font/otf",
    woff: "font/woff",
    woff2: "font/woff2",
    xhtml: "application/xhtml+xml",
    html: "text/html",
    htm: "text/html",
  };
  return map[ext] ?? "application/octet-stream";
}
