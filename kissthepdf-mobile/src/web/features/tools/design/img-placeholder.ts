// Copied from kissthepdf-web/src/features/tools/design/img-placeholder.ts by scripts/sync-from-web.mjs (source sha256 65ad24278ad0).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/** Placeholder image logic (pure): default label, auto font size, SVG markup. */

export type PlaceholderOptions = {
  width: number;
  height: number;
  bg: string;
  fg: string;
  /** Empty = "W×H". */
  text: string;
  /** 0 = automatic. */
  fontSize: number;
  font: string;
  weight: number;
  border: boolean;
  /** Wireframe-style diagonal cross behind the label. */
  cross?: boolean;
};

export const PLACEHOLDER_PRESETS: { label: string; w: number; h: number }[] = [
  { label: "Open Graph", w: 1200, h: 630 },
  { label: "Full HD", w: 1920, h: 1080 },
  { label: "Square post", w: 1080, h: 1080 },
  { label: "Story", w: 1080, h: 1920 },
  { label: "4:3", w: 800, h: 600 },
  { label: "Avatar", w: 256, h: 256 },
  { label: "Medium rectangle ad", w: 300, h: 250 },
  { label: "Leaderboard ad", w: 728, h: 90 },
  { label: "Skyscraper ad", w: 160, h: 600 },
];

export function placeholderLabel(o: Pick<PlaceholderOptions, "width" | "height" | "text">): string {
  return o.text.trim() || `${o.width}×${o.height}`;
}

/** Font size that fits the longest line in ~80% of the width and a sensible share of the height. */
export function autoFontSize(width: number, height: number, text: string): number {
  const lines = text.split("\n");
  const longest = Math.max(1, ...lines.map((l) => [...l].length));
  const byWidth = (width * 0.8) / (longest * 0.6);
  const byHeight = (height * 0.6) / lines.length / 1.2;
  return Math.max(6, Math.floor(Math.min(byWidth, byHeight, height * 0.3)));
}

export function escapeXml(s: string): string {
  return s.replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[c]!);
}

export function placeholderSvg(o: PlaceholderOptions): string {
  const w = Math.round(o.width);
  const h = Math.round(o.height);
  const label = placeholderLabel(o);
  const fs = o.fontSize > 0 ? o.fontSize : autoFontSize(w, h, label);
  const lines = label.split("\n");
  const lh = fs * 1.2;
  const top = h / 2 - ((lines.length - 1) * lh) / 2;
  const tspans = lines
    .map((l, i) => `<tspan x="50%" y="${+(top + i * lh).toFixed(2)}">${escapeXml(l)}</tspan>`)
    .join("");
  const border = o.border ? `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" fill="none" stroke="${o.fg}" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="8 6"/>` : "";
  const sw = Math.max(1, Math.round(Math.min(w, h) / 300));
  const cross = o.cross ? `<path d="M0 0L${w} ${h}M${w} 0L0 ${h}" stroke="${o.fg}" stroke-opacity="0.22" stroke-width="${sw}"/>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="${o.bg}"/>${cross}${border}<text fill="${o.fg}" font-family="${escapeXml(o.font)}" font-size="${fs}" font-weight="${o.weight}" text-anchor="middle" dominant-baseline="central">${tspans}</text></svg>`;
}

/** Compact data URI for <img src> (URL-encoded, smaller than base64 for SVG). */
export function svgDataUri(svg: string): string {
  return `data:image/svg+xml,${encodeURIComponent(svg).replace(/%20/g, " ").replace(/%3D/g, "=").replace(/%3A/g, ":").replace(/%2F/g, "/").replace(/%22/g, "'")}`;
}
