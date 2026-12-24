/**
 * Open an EPUB (2 or 3) in the browser: unzip with JSZip, read the OPF
 * package for metadata, reading order and contents, and prepare each chapter
 * as sanitized DOM. Images become blob: URLs and fonts data: URLs, so nothing
 * is fetched from anywhere.
 */
import { UserFacingError } from "../core/pdf-io";

import type { FlowBook, FlowChapter, TocEntry } from "./book-types";
import { extractFontFaces, guessMime, isExternal, resolveHref, rewriteCssUrls, scopeBookCss, splitFragment } from "./epub-paths";
import { collectRefs, sanitizeTree } from "./sanitize";
import { msg } from "@/i18n/msg";

const OPS = "http://www.idpf.org/2007/ops";
const FONT_OBFUSCATION = ["http://www.idpf.org/2008/embedding", "http://ns.adobe.com/pdf/enc#RC"];

type Zip = import("jszip");

interface ManifestItem {
  id: string;
  path: string;
  mediaType: string;
  properties: string;
}

function parseXml(text: string): Document {
  return new DOMParser().parseFromString(text, "application/xml");
}

function parseMarkup(text: string): Document {
  const xml = new DOMParser().parseFromString(text, "application/xhtml+xml");
  if (!xml.getElementsByTagName("parsererror").length && xml.documentElement) return xml;
  return new DOMParser().parseFromString(text, "text/html");
}

function byLocalName(root: Document | Element, name: string): Element[] {
  return Array.from(root.getElementsByTagNameNS("*", name));
}

function text(el: Element | undefined | null): string {
  return (el?.textContent ?? "").replace(/\s+/g, " ").trim();
}

async function readText(zip: Zip, path: string): Promise<string | null> {
  const f = zip.file(path) ?? zip.file(decodeURI(path));
  return f ? f.async("string") : null;
}

const yieldToBrowser = () => new Promise<void>((r) => setTimeout(r, 0));

export async function openEpub(bytes: Uint8Array, onProgress?: (done: number, total: number) => void): Promise<FlowBook> {
  const { default: JSZip } = await import("jszip");
  let zip: Zip;
  try {
    zip = await JSZip.loadAsync(bytes);
  } catch {
    throw new UserFacingError(msg("This file couldn't be opened as an EPUB. It may be damaged, or not really an EPUB."));
  }

  // Package document.
  let opfPath: string | null = null;
  const container = await readText(zip, "META-INF/container.xml");
  if (container) opfPath = byLocalName(parseXml(container), "rootfile")[0]?.getAttribute("full-path") ?? null;
  if (!opfPath) opfPath = Object.keys(zip.files).find((p) => p.toLowerCase().endsWith(".opf")) ?? null;
  const opfText = opfPath ? await readText(zip, opfPath) : null;
  if (!opfPath || !opfText) throw new UserFacingError(msg("This EPUB has no package file (content.opf), so its chapters can't be found."));
  const opf = parseXml(opfText);

  // DRM: anything encrypted other than obfuscated fonts can't be read.
  const obfuscatedFonts = new Set<string>();
  const encryption = await readText(zip, "META-INF/encryption.xml");
  if (encryption) {
    for (const data of byLocalName(parseXml(encryption), "EncryptedData")) {
      const alg = byLocalName(data, "EncryptionMethod")[0]?.getAttribute("Algorithm") ?? "";
      const uri = byLocalName(data, "CipherReference")[0]?.getAttribute("URI") ?? "";
      if (FONT_OBFUSCATION.includes(alg)) obfuscatedFonts.add(resolveHref("", uri) ?? uri);
      else
        throw new UserFacingError(
          msg("This EPUB is copy-protected (DRM), so its text is encrypted and can only be opened in the store's own reading app.")
        );
    }
  }

  const title = text(byLocalName(opf, "title")[0]) || "Untitled book";
  const author = text(byLocalName(opf, "creator")[0]) || null;
  const fixedLayout = byLocalName(opf, "meta").some(
    (m) => m.getAttribute("property") === "rendition:layout" && text(m) === "pre-paginated"
  );

  const manifest = new Map<string, ManifestItem>();
  for (const item of byLocalName(opf, "item")) {
    const id = item.getAttribute("id");
    const href = item.getAttribute("href");
    if (!id || !href) continue;
    const path = resolveHref(opfPath, href);
    if (!path) continue;
    manifest.set(id, {
      id,
      path,
      mediaType: item.getAttribute("media-type") ?? guessMime(path),
      properties: item.getAttribute("properties") ?? "",
    });
  }
  const mimeByPath = new Map(Array.from(manifest.values()).map((m) => [m.path, m.mediaType]));
  const spineEl = byLocalName(opf, "spine")[0];
  const spineItems = byLocalName(opf, "itemref")
    .map((r) => manifest.get(r.getAttribute("idref") ?? ""))
    .filter((m): m is ManifestItem => !!m && /html|xml/i.test(m.mediaType) && !/ncx/i.test(m.mediaType));
  if (spineItems.length === 0) throw new UserFacingError(msg("This EPUB lists no chapters to read."));

  // Resources.
  const blobUrls: string[] = [];
  const urlCache = new Map<string, Promise<string | null>>();
  const isFont = (path: string) => /font|opentype|truetype|woff/i.test(mimeByPath.get(path) ?? guessMime(path)) || /\.(ttf|otf|woff2?)$/i.test(path);
  const resourceUrl = (path: string): Promise<string | null> => {
    let p = urlCache.get(path);
    if (!p) {
      p = (async () => {
        const f = zip.file(path);
        if (!f || obfuscatedFonts.has(path)) return null;
        const mime = mimeByPath.get(path) ?? guessMime(path);
        if (isFont(path)) return `data:${mime};base64,${await f.async("base64")}`;
        if (/svg/i.test(mime)) {
          // SVG images can carry scripts; as <img> they don't run, but keep them out of blob documents anyway.
          const svg = (await f.async("string")).replace(/<script[\s\S]*?<\/script>/gi, "");
          const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
          blobUrls.push(url);
          return url;
        }
        const url = URL.createObjectURL(new Blob([await f.async("arraybuffer")], { type: mime }));
        blobUrls.push(url);
        return url;
      })().catch(() => null);
      urlCache.set(path, p);
    }
    return p;
  };

  const fontFaces = new Set<string>();
  const cssCache = new Map<string, Promise<string>>();
  async function processCss(css: string, basePath: string, depth = 0): Promise<string> {
    const wanted = new Set<string>();
    const first = rewriteCssUrls(css, (u) => {
      const p = isExternal(u) ? null : resolveHref(basePath, u);
      if (p) wanted.add(p);
      return null;
    });
    const resolved = new Map<string, string | null>();
    await Promise.all(Array.from(wanted).map(async (p) => resolved.set(p, await resourceUrl(p))));
    let out = rewriteCssUrls(css, (u) => {
      const p = isExternal(u) ? null : resolveHref(basePath, u);
      return p ? (resolved.get(p) ?? null) : null;
    }).css;
    if (depth < 3) {
      for (const imp of first.imports) {
        const p = resolveHref(basePath, imp);
        if (p) out = (await cssFile(p, depth + 1)) + "\n" + out;
      }
    }
    const split = extractFontFaces(out);
    split.fontFaces.forEach((f) => fontFaces.add(f));
    return scopeBookCss(split.css);
  }
  function cssFile(path: string, depth = 0): Promise<string> {
    let p = cssCache.get(path);
    if (!p) {
      p = readText(zip, path).then((t) => (t ? processCss(t, path, depth) : ""));
      cssCache.set(path, p);
    }
    return p;
  }

  // Chapters.
  const chapters: FlowChapter[] = [];
  for (let i = 0; i < spineItems.length; i++) {
    const item = spineItems[i];
    onProgress?.(i, spineItems.length);
    const markup = await readText(zip, item.path);
    if (markup === null) continue;
    const doc = parseMarkup(markup);
    const body = doc.getElementsByTagName("body")[0] ?? doc.documentElement;
    const cssParts: string[] = [];
    for (const link of Array.from(doc.getElementsByTagName("link"))) {
      if (!/stylesheet/i.test(link.getAttribute("rel") ?? "")) continue;
      const p = resolveHref(item.path, link.getAttribute("href") ?? "");
      if (p) cssParts.push(await cssFile(p));
    }
    for (const style of Array.from(doc.getElementsByTagName("style"))) cssParts.push(await processCss(style.textContent ?? "", item.path));

    const refs = collectRefs(body, item.path);
    const urls = new Map<string, string | null>();
    await Promise.all(Array.from(refs).map(async (p) => urls.set(p, await resourceUrl(p))));
    sanitizeTree(body, { basePath: item.path, resource: (p) => urls.get(p) ?? null });

    const nodes = document.createDocumentFragment();
    for (const child of Array.from(body.childNodes)) nodes.append(document.importNode(child, true));
    const chars = (body.textContent ?? "").replace(/\s+/g, " ").length;
    const heading = body.querySelector("h1, h2, h3");
    chapters.push({
      path: item.path,
      title: heading ? text(heading) || null : null,
      nodes,
      css: cssParts.join("\n"),
      bodyClass: (body.getAttribute("class") ?? "").replace(/[^\w\s-]/g, ""),
      chars,
    });
    if (i % 4 === 3) await yieldToBrowser();
  }
  onProgress?.(spineItems.length, spineItems.length);
  if (chapters.length === 0) throw new UserFacingError(msg("This EPUB's chapters couldn't be read. The file may be damaged."));

  // Contents: EPUB 3 nav document, else EPUB 2 NCX.
  const chapterOf = new Map(chapters.map((c, i) => [c.path, i]));
  const toc: TocEntry[] = [];
  const addEntry = (label: string, depth: number, basePath: string, href: string | null) => {
    if (!label || !href) return;
    const path = resolveHref(basePath, href);
    const target = path ? chapterOf.get(path) : undefined;
    if (target === undefined) return;
    toc.push({ label, depth, target, fragment: splitFragment(href).fragment });
  };
  const navItem = Array.from(manifest.values()).find((m) => /\bnav\b/.test(m.properties));
  const navText = navItem ? await readText(zip, navItem.path) : null;
  if (navItem && navText) {
    const navDoc = parseMarkup(navText);
    const navs = Array.from(navDoc.getElementsByTagName("nav"));
    const tocNav =
      navs.find((n) => (n.getAttributeNS(OPS, "type") ?? n.getAttribute("epub:type") ?? "").split(/\s+/).includes("toc")) ?? navs[0];
    const walk = (ol: Element, depth: number) => {
      for (const li of Array.from(ol.children).filter((c) => c.localName === "li")) {
        const a = Array.from(li.children).find((c) => c.localName === "a" || c.localName === "span");
        if (a) addEntry(text(a), depth, navItem.path, a.getAttribute("href"));
        const sub = Array.from(li.children).find((c) => c.localName === "ol");
        if (sub) walk(sub, depth + 1);
      }
    };
    const ol = tocNav ? Array.from(tocNav.getElementsByTagName("ol"))[0] : undefined;
    if (ol) walk(ol, 0);
  }
  if (toc.length === 0) {
    const ncxItem = manifest.get(spineEl?.getAttribute("toc") ?? "") ?? Array.from(manifest.values()).find((m) => /ncx/i.test(m.mediaType));
    const ncxText = ncxItem ? await readText(zip, ncxItem.path) : null;
    if (ncxItem && ncxText) {
      const walk = (parent: Element, depth: number) => {
        for (const np of Array.from(parent.children).filter((c) => c.localName === "navPoint")) {
          const label = text(byLocalName(np, "text")[0]);
          const src = byLocalName(np, "content")[0]?.getAttribute("src") ?? null;
          addEntry(label, depth, ncxItem.path, src);
          walk(np, depth + 1);
        }
      };
      const navMap = byLocalName(parseXml(ncxText), "navMap")[0];
      if (navMap) walk(navMap, 0);
    }
  }
  if (toc.length === 0) {
    chapters.forEach((c, i) => c.title && toc.push({ label: c.title, depth: 0, target: i, fragment: null }));
  }

  // @font-face rules don't apply inside shadow roots, so they go in the document while the book is open.
  let fontStyle: HTMLStyleElement | null = null;
  if (fontFaces.size) {
    fontStyle = document.createElement("style");
    fontStyle.dataset.ktpBookFonts = "";
    fontStyle.textContent = Array.from(fontFaces).join("\n");
    document.head.append(fontStyle);
  }

  return {
    kind: "flow",
    format: "epub",
    title,
    author,
    chapters,
    toc,
    fixedLayout,
    dispose() {
      blobUrls.forEach((u) => URL.revokeObjectURL(u));
      fontStyle?.remove();
    },
  };
}
