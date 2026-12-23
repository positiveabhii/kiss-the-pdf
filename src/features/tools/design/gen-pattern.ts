/** Seamless SVG patterns (pure). */
import { svgDataUri } from "./gen-noise";
import { msg } from "@/i18n/msg";

export const PATTERN_KINDS = [
  { value: "dots", label: msg("Dots") },
  { value: "grid", label: msg("Grid") },
  { value: "stripes", label: msg("Stripes") },
  { value: "diagonal", label: msg("Diagonal") },
  { value: "checks", label: msg("Checks") },
  { value: "waves", label: msg("Waves") },
  { value: "zigzag", label: msg("Zigzag") },
  { value: "triangles", label: msg("Triangles") },
  { value: "crosses", label: msg("Crosses") },
  { value: "hexagons", label: msg("Hexagons") },
  { value: "diamonds", label: msg("Diamonds") },
  { value: "circles", label: msg("Rings") },
] as const;

export type PatternKind = (typeof PATTERN_KINDS)[number]["value"];

export type PatternOptions = {
  kind: PatternKind;
  /** Tile size in px. */
  size: number;
  /** Line width, or dot radius for dots. */
  stroke: number;
  fg: string;
  /** Background colour; "transparent" for none. */
  bg: string;
  /** Degrees. */
  rotation: number;
  /** 0–1 for the foreground. */
  opacity?: number;
};

const r2 = (v: number) => Math.round(v * 100) / 100;

/** One tile: its size and the shapes inside it. Shapes are drawn in `fg`. */
export function patternTile(o: PatternOptions): { w: number; h: number; body: string } {
  const s = Math.max(4, o.size);
  const w = Math.max(0.5, o.stroke);
  const fg = o.fg;
  const line = (d: string, extra = "") => `<path d="${d}" fill="none" stroke="${fg}" stroke-width="${r2(w)}"${extra}/>`;
  const fill = (d: string) => `<path d="${d}" fill="${fg}"/>`;
  const h2 = s / 2;
  switch (o.kind) {
    case "dots":
      return { w: s, h: s, body: `<circle cx="${r2(h2)}" cy="${r2(h2)}" r="${r2(Math.min(w, h2))}" fill="${fg}"/>` };
    case "grid":
      return { w: s, h: s, body: line(`M${s} 0H0V${s}`, ` stroke-linecap="square"`) };
    case "stripes":
      return { w: s, h: s, body: `<rect width="${s}" height="${r2(Math.min(w, s))}" fill="${fg}"/>` };
    case "diagonal":
      return { w: s, h: s, body: line(`M0 ${s}L${s} 0M${r2(-s / 2)} ${r2(s / 2)}L${r2(s / 2)} ${r2(-s / 2)}M${r2(s / 2)} ${r2(s * 1.5)}L${r2(s * 1.5)} ${r2(s / 2)}`) };
    case "checks":
      return { w: s, h: s, body: fill(`M0 0h${r2(h2)}v${r2(h2)}H0zM${r2(h2)} ${r2(h2)}h${r2(h2)}v${r2(h2)}h${r2(-h2)}z`) };
    case "waves": {
      const h = s / 2;
      return { w: s, h, body: line(`M0 ${r2(h / 2)}Q${r2(s / 4)} ${r2(-h / 4)} ${r2(s / 2)} ${r2(h / 2)}T${s} ${r2(h / 2)}`) };
    }
    case "zigzag": {
      const h = s / 2;
      return { w: s, h, body: line(`M0 ${r2(h * 0.75)}L${r2(s / 2)} ${r2(h * 0.25)}L${s} ${r2(h * 0.75)}`, ` stroke-linejoin="miter"`) };
    }
    case "triangles": {
      const h = r2((s * Math.sqrt(3)) / 2);
      return { w: s, h: r2(h * 2), body: fill(`M0 ${h}L${r2(h2)} 0L${s} ${h}zM${r2(-h2)} ${r2(h * 2)}L0 ${h}L${r2(h2)} ${r2(h * 2)}zM${r2(h2)} ${r2(h * 2)}L${s} ${h}L${r2(s * 1.5)} ${r2(h * 2)}z`) };
    }
    case "crosses": {
      const a = s * 0.18;
      return { w: s, h: s, body: line(`M${r2(h2 - a)} ${r2(h2)}H${r2(h2 + a)}M${r2(h2)} ${r2(h2 - a)}V${r2(h2 + a)}`, ` stroke-linecap="round"`) };
    }
    case "hexagons": {
      // Pointy-top honeycomb: side r, tile √3·r × 3r.
      const r = s / 2;
      const tw = r2(Math.sqrt(3) * r);
      const half = r2(tw / 2);
      return { w: tw, h: r2(3 * r), body: line(`M${half} 0L${tw} ${r2(r / 2)}V${r2(1.5 * r)}L${half} ${r2(2 * r)}L0 ${r2(1.5 * r)}V${r2(r / 2)}ZM${half} ${r2(2 * r)}V${r2(3 * r)}`) };
    }
    case "diamonds":
      return { w: s, h: s, body: line(`M${r2(h2)} 0L${s} ${r2(h2)}L${r2(h2)} ${s}L0 ${r2(h2)}Z`) };
    case "circles":
      return { w: s, h: s, body: `<circle cx="${r2(h2)}" cy="${r2(h2)}" r="${r2(Math.max(1, h2 - w / 2 - s * 0.08))}" fill="none" stroke="${fg}" stroke-width="${r2(w)}"/>` };
  }
}

const hasBg = (bg: string) => bg && bg !== "transparent" && bg !== "none";

/**
 * SVG that fills `width`×`height` (or 100% × 100% when omitted, for CSS
 * backgrounds) with the rotated pattern.
 */
export function patternSvg(o: PatternOptions, width?: number, height?: number): string {
  const t = patternTile(o);
  const op = o.opacity !== undefined && o.opacity < 1 ? ` opacity="${r2(o.opacity)}"` : "";
  const rot = o.rotation % 360 ? ` patternTransform="rotate(${r2(o.rotation)})"` : "";
  const size = width && height ? ` width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"` : ` width="100%" height="100%"`;
  const bg = hasBg(o.bg) ? `<rect width="100%" height="100%" fill="${o.bg}"/>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg"${size}><defs><pattern id="p" width="${t.w}" height="${t.h}" patternUnits="userSpaceOnUse"${rot}><g${op}>${t.body}</g></pattern></defs>${bg}<rect width="100%" height="100%" fill="url(#p)"/></svg>`;
}

/** A single repeatable tile (no rotation), for background-repeat. */
export function tileSvg(o: PatternOptions): string {
  const t = patternTile(o);
  const op = o.opacity !== undefined && o.opacity < 1 ? ` opacity="${r2(o.opacity)}"` : "";
  const bg = hasBg(o.bg) ? `<rect width="100%" height="100%" fill="${o.bg}"/>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${t.w}" height="${t.h}" viewBox="0 0 ${t.w} ${t.h}">${bg}<g${op}>${t.body}</g></svg>`;
}

/**
 * CSS background. Without rotation it repeats a small tile; with rotation it
 * uses a full-size SVG that contains the rotated pattern.
 */
export function patternCss(o: PatternOptions): string {
  const lines: string[] = [];
  if (hasBg(o.bg)) lines.push(`background-color: ${o.bg};`);
  if (o.rotation % 360) {
    lines.push(`background-image: url("${svgDataUri(patternSvg({ ...o, bg: "transparent" }))}");`);
  } else {
    const t = patternTile(o);
    lines.push(`background-image: url("${svgDataUri(tileSvg({ ...o, bg: "transparent" }))}");`);
    lines.push(`background-size: ${t.w}px ${t.h}px;`);
  }
  return lines.join("\n");
}
