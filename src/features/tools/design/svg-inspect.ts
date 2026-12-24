/**
 * Static SVG inspection without a DOM: structure, sizes, colours, fonts and
 * safety flags (scripts, event handlers, external references). It reads the
 * markup as text, so it never executes anything in the file.
 */
import { parseColor, rgbToHex } from "./color";
import { svgSize } from "./canvas";
import { msg } from "@/i18n/msg";

export type SafetyFlag = { level: "danger" | "warning" | "info"; label: string; detail: string; vars?: Record<string, string | number> };

export type SvgReport = {
  bytes: number;
  width?: string;
  height?: string;
  viewBox?: string;
  /** Rendered size in CSS px, from width/height or viewBox. */
  size: { width: number; height: number } | null;
  aspect?: string;
  elements: { tag: string; count: number }[];
  totalElements: number;
  /** Colours as #rrggbb (or #rrggbbaa), most used first. */
  colors: { hex: string; count: number }[];
  fonts: string[];
  ids: number;
  title?: string;
  embeddedImages: number;
  flags: SafetyFlag[];
};

const COLOR_PROPS = "fill|stroke|stop-color|color|flood-color|lighting-color";

function gcd(a: number, b: number): number {
  return b < 1e-9 ? a : gcd(b, a % b);
}

/** "1920 × 1080" → "16:9" for whole-number sizes; otherwise a decimal ratio. */
export function aspectLabel(w: number, h: number): string {
  if (!(w > 0 && h > 0)) return "";
  if (Number.isInteger(w) && Number.isInteger(h)) {
    const g = gcd(w, h);
    const a = w / g;
    const b = h / g;
    if (a <= 64 && b <= 64) return `${a}:${b}`;
  }
  return `${Math.round((w / h) * 1000) / 1000}:1`;
}

/** Throws a readable error when the text clearly isn't SVG. */
export function assertSvg(markup: string) {
  if (!markup.trim()) throw new Error(msg("Paste SVG code or open an .svg file."));
  if (!/<svg[\s>]/i.test(markup)) throw new Error(msg("This doesn't look like SVG: no <svg> element was found."));
}

export function inspectSvg(markup: string): SvgReport {
  assertSvg(markup);
  const bytes = new TextEncoder().encode(markup).length;
  const clean = markup.replace(/<!--[\s\S]*?-->/g, "");
  const rootTag = /<svg\b[^>]*>/i.exec(clean)?.[0] ?? "";
  const attr = (tag: string, n: string) => new RegExp(`\\s${n}\\s*=\\s*(["'])([\\s\\S]*?)\\1`, "i").exec(tag)?.[2];

  // Elements by tag name.
  const counts = new Map<string, number>();
  for (const m of clean.matchAll(/<([a-zA-Z][\w:.-]*)/g)) {
    const t = m[1];
    counts.set(t, (counts.get(t) ?? 0) + 1);
  }
  const elements = [...counts].map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));

  // Colours from attributes and CSS declarations.
  const colorCounts = new Map<string, number>();
  const addColor = (raw: string) => {
    const v = raw.trim().replace(/\s*!important$/i, "");
    if (!v || /^(none|currentcolor|inherit|transparent|url\()/i.test(v)) return;
    const c = parseColor(v);
    if (!c) return;
    const hex = rgbToHex(c);
    colorCounts.set(hex, (colorCounts.get(hex) ?? 0) + 1);
  };
  for (const m of clean.matchAll(new RegExp(`\\s(?:${COLOR_PROPS})\\s*=\\s*(["'])(.*?)\\1`, "gi"))) addColor(m[2]);
  for (const m of clean.matchAll(new RegExp(`(?:^|[\\s;{"'])(?:${COLOR_PROPS})\\s*:\\s*([^;"'}<]+)`, "gi"))) addColor(m[1]);
  const colors = [...colorCounts].map(([hex, count]) => ({ hex, count })).sort((a, b) => b.count - a.count);

  // Fonts.
  const fonts = new Set<string>();
  const addFonts = (v: string) =>
    v
      .split(",")
      .map((f) => f.trim().replace(/^['"]|['"]$/g, ""))
      .filter(Boolean)
      .forEach((f) => fonts.add(f));
  for (const m of clean.matchAll(/\sfont-family\s*=\s*(["'])(.*?)\1/gi)) addFonts(m[2]);
  for (const m of clean.matchAll(/font-family\s*:\s*([^;}<>]+)/gi)) addFonts(m[1].replace(/&quot;/g, '"').replace(/["']\s*(?:[\w:-]+\s*=.*|\/?\s*)$/, ""));

  // Safety.
  const flags: SafetyFlag[] = [];
  const scripts = (clean.match(/<script\b/gi) ?? []).length;
  if (scripts) flags.push({ level: "danger", label: msg("Script elements"), detail: scripts > 1 ? msg("{count} <script> elements. Scripts run if the SVG is opened directly or inlined into a page.") : msg("{count} <script> element. Scripts run if the SVG is opened directly or inlined into a page."), vars: { count: scripts } });
  const handlers = new Set<string>();
  for (const m of clean.matchAll(/<[a-zA-Z][^>]*?\s(on[a-z]+)\s*=/gi)) handlers.add(m[1].toLowerCase());
  if (handlers.size) flags.push({ level: "danger", label: msg("Event handlers"), detail: msg("Inline handlers: {list}. They run JavaScript when the SVG is inlined or opened."), vars: { list: [...handlers].join(", ") } });
  if (/(?:href|src|action|values|to|from)\s*=\s*(["'])\s*(?:javascript|vbscript):/i.test(clean) || /url\(\s*['"]?\s*javascript:/i.test(clean))
    flags.push({ level: "danger", label: msg("javascript: URL"), detail: msg("A link or attribute uses a javascript: URL.") });
  if (/<foreignObject\b/i.test(clean)) flags.push({ level: "warning", label: "foreignObject", detail: msg("Embeds HTML inside the SVG. Legitimate in some charts, but it can carry forms, iframes or scripts.") });
  if (/<(?:iframe|embed|object)\b/i.test(clean)) flags.push({ level: "danger", label: msg("Embedded frames"), detail: msg("Contains <iframe>, <embed> or <object>, which can load other documents.") });
  const external = new Set<string>();
  for (const m of clean.matchAll(/\s(?:xlink:)?href\s*=\s*(["'])(.*?)\1/gi)) if (/^(?:https?:)?\/\//i.test(m[2].trim())) external.add(m[2].trim());
  for (const m of clean.matchAll(/url\(\s*['"]?((?:https?:)?\/\/[^'")\s]+)/gi)) external.add(m[1]);
  for (const m of clean.matchAll(/@import\s+(?:url\()?\s*['"]?([^'");\s]+)/gi)) external.add(m[1]);
  if (external.size)
    flags.push({
      level: "warning",
      label: msg("External references"),
      detail: external.size > 1 ? msg("Loads {count} outside resources ({list}). These can track views and won't load inside <img>.") : msg("Loads {count} outside resource ({list}). These can track views and won't load inside <img>."),
      vars: { count: external.size, list: [...external].slice(0, 3).join(", ") + (external.size > 3 ? "…" : "") },
    });
  if (/<!ENTITY/i.test(clean)) flags.push({ level: "warning", label: msg("XML entities"), detail: msg("Declares XML entities, which some parsers expand dangerously (entity expansion attacks).") });
  if (/<(?:set|animate)\b[^>]*attributeName\s*=\s*["'](?:xlink:)?href["']/i.test(clean))
    flags.push({ level: "warning", label: msg("Animated links"), detail: msg("An animation changes a link target, a trick used to sneak in javascript: URLs.") });
  const embeddedImages = (clean.match(/href\s*=\s*["']\s*data:image\//gi) ?? []).length;
  if (embeddedImages) flags.push({ level: "info", label: msg("Embedded raster images"), detail: embeddedImages > 1 ? msg("{count} bitmap images embedded as data URIs. These don't scale like vectors and add weight.") : msg("{count} bitmap image embedded as data URIs. These don't scale like vectors and add weight."), vars: { count: embeddedImages } });
  if (/<text\b/i.test(clean) && fonts.size) flags.push({ level: "info", label: msg("Text uses fonts"), detail: msg("Text renders with the viewer's installed fonts, so it may look different elsewhere. Convert text to paths for exact output.") });

  const width = attr(rootTag, "width");
  const height = attr(rootTag, "height");
  const viewBox = attr(rootTag, "viewBox");
  const size = svgSize(clean);
  const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(clean)?.[1]?.trim();

  return {
    bytes,
    width,
    height,
    viewBox,
    size,
    aspect: size ? aspectLabel(Math.round(size.width * 1000) / 1000, Math.round(size.height * 1000) / 1000) : undefined,
    elements,
    totalElements: elements.reduce((s, e) => s + e.count, 0),
    colors,
    fonts: [...fonts],
    ids: (clean.match(/\sid\s*=/gi) ?? []).length,
    title: title || undefined,
    embeddedImages,
    flags,
  };
}

/** A sample with a bit of everything, used by the Sample buttons. */
export const SAMPLE_SVG = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Created with a vector editor -->
<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
  <title>Sample badge</title>
  <metadata>Editor metadata that isn't needed on the web</metadata>
  <defs>
    <linearGradient id="grad1" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#5B3DF5"/>
      <stop offset="100%" stop-color="#FF9CCF"/>
    </linearGradient>
  </defs>
  <g fill="none" stroke="#1A1A1A" stroke-width="6.000000">
    <circle cx="120.000" cy="120.000" r="100.000" fill="url(#grad1)"/>
    <path d="M 70.000 125.000 L 105.000 160.000 L 172.000 88.000" stroke="#FFFFFF" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  <rect x="0" y="0" width="0" height="0" fill="#ffd45c"/>
</svg>`;
