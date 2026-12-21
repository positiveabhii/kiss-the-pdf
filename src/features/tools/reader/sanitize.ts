/**
 * Make EPUB chapter markup safe to show inside the site: EPUBs are untrusted
 * files, so scripts, event handlers, frames, forms and plug-ins are removed,
 * links are neutralised, and every resource reference is either resolved to a
 * blob:/data: URL from inside the book or dropped, so a book can never make
 * the page request anything from the internet.
 */
import { isExternal, resolveHref, rewriteCssUrls, splitFragment } from "./epub-paths";

const DROP_TAGS = new Set([
  "script", "iframe", "frame", "frameset", "object", "embed", "applet", "form", "input", "button", "select",
  "textarea", "option", "link", "meta", "base", "noscript", "template", "style", "audio", "video", "source",
  "track", "portal", "dialog", "canvas", "foreignobject", "set", "animate", "animatemotion", "animatetransform",
  "handler", "listener", "head", "title",
]);

const URL_ATTRS = new Set(["src", "href", "xlink:href", "poster", "srcset", "action", "formaction", "data", "background", "lowsrc", "dynsrc", "ping", "longdesc", "usemap"]);

/** Resource references a chapter needs, as zip paths (images in markup and inline styles). */
export function collectRefs(root: Element, basePath: string): Set<string> {
  const refs = new Set<string>();
  const add = (href: string | null) => {
    if (!href) return;
    const p = resolveHref(basePath, href);
    if (p) refs.add(p);
  };
  for (const el of Array.from(root.getElementsByTagName("*"))) {
    const tag = el.localName.toLowerCase();
    if (tag === "img") add(el.getAttribute("src"));
    if (tag === "image") add(el.getAttribute("href") ?? el.getAttribute("xlink:href") ?? el.getAttributeNS("http://www.w3.org/1999/xlink", "href"));
    const style = el.getAttribute("style");
    if (style) rewriteCssUrls(style, (u) => (add(u), null));
  }
  return refs;
}

export interface SanitizeContext {
  basePath: string;
  /** Resolved URL (blob:/data:) for a zip path, or null if unavailable. */
  resource: (path: string) => string | null;
}

function mapUrl(ctx: SanitizeContext, raw: string): string | null {
  if (!raw || isExternal(raw)) return null;
  const p = resolveHref(ctx.basePath, raw);
  return p ? ctx.resource(p) : null;
}

/** Sanitize `root` in place. */
export function sanitizeTree(root: Element, ctx: SanitizeContext): void {
  sanitizeAttributes(root, ctx);
  // Pictures that can't be shown (outside the book, or missing): keep their description as text.
  for (const img of Array.from(root.querySelectorAll("img[data-ktp-missing]"))) {
    const alt = img.getAttribute("alt")?.trim();
    if (alt) {
      const span = img.ownerDocument.createElementNS(img.namespaceURI, "span");
      span.textContent = `[${alt}]`;
      img.replaceWith(span);
    } else img.remove();
  }
}

function sanitizeAttributes(root: Element, ctx: SanitizeContext): void {
  const all = Array.from(root.getElementsByTagName("*"));
  for (const el of all) {
    const tag = el.localName.toLowerCase();
    if (DROP_TAGS.has(tag)) {
      el.remove();
      continue;
    }
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      const value = attr.value;
      if (name.startsWith("on")) {
        el.removeAttribute(attr.name);
        continue;
      }
      if (name === "style") {
        const css = rewriteCssUrls(value, (u) => mapUrl(ctx, u)).css.replace(/position\s*:\s*fixed/gi, "position:static");
        el.setAttribute("style", css);
        continue;
      }
      if (!URL_ATTRS.has(name)) {
        if (/^\s*(javascript|vbscript|data):/i.test(value)) el.removeAttribute(attr.name);
        continue;
      }
      // URL-bearing attributes.
      if (tag === "a" && (name === "href" || name === "xlink:href")) {
        el.removeAttribute(attr.name);
        const v = value.trim();
        if (/^(https?:|mailto:)/i.test(v)) {
          el.setAttribute("href", v);
          el.setAttribute("target", "_blank");
          el.setAttribute("rel", "noopener noreferrer");
        } else if (v && !isExternal(v)) {
          const path = v.startsWith("#") ? ctx.basePath : resolveHref(ctx.basePath, v);
          if (path) {
            const { fragment } = splitFragment(v);
            el.setAttribute("href", "#");
            el.setAttribute("data-ktp-link", fragment ? `${path}#${fragment}` : path);
          }
        }
        continue;
      }
      if ((tag === "img" && name === "src") || (tag === "image" && (name === "href" || name === "xlink:href"))) {
        const url = mapUrl(ctx, value);
        el.removeAttribute(attr.name);
        if (url) el.setAttribute(tag === "image" ? "href" : "src", url);
        else if (tag === "img") el.setAttribute("data-ktp-missing", "");
        continue;
      }
      if (tag === "use" && (name === "href" || name === "xlink:href") && value.trim().startsWith("#")) continue;
      el.removeAttribute(attr.name);
    }
  }
}
