// Copied from kissthepdf-web/src/features/tools/resume/layout.ts by scripts/sync-from-web.mjs (source sha256 89801380cc99).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { fontPlan, type FaceMetrics, type FontKey, type FontPlan } from "./fonts";
import {
  contactItems,
  dateRange,
  displayUrl,
  formatDate,
  hasEntryContent,
  hrefFor,
  initials,
  KIND_INFO,
  visibleSections,
  type Entry,
  type Resume,
  type Section,
  type Settings,
} from "./model";
import { templateFor, type ResumeTemplate } from "./templates";

/**
 * Lays a resume out into pages of drawing operations, in points with the
 * origin at the top-left of the page. The preview (SVG), the template
 * thumbnails and the PDF export all draw these same operations, so the
 * preview is exactly the PDF, page breaks included.
 */

export type TextOp = { k: "text"; x: number; y: number; s: string; f: FontKey; size: number; c: string; w: number; ls: number };
export type RectOp = { k: "rect"; x: number; y: number; w: number; h: number; fill: string; r?: number };
export type LineOp = { k: "line"; x1: number; y1: number; x2: number; y2: number; c: string; w: number };
export type CircleOp = { k: "circle"; cx: number; cy: number; r: number; fill?: string; stroke?: string; sw?: number };
export type ImageOp = { k: "image"; x: number; y: number; w: number; h: number; src: string; round: boolean };
export type LinkOp = { k: "link"; x: number; y: number; w: number; h: number; url: string };
export type Op = TextOp | RectOp | LineOp | CircleOp | ImageOp | LinkOp;

export type PageLayout = { ops: Op[] };
export type Layout = {
  width: number;
  height: number;
  pages: PageLayout[];
  /** Characters no bundled font can draw (shown as "?"). */
  missing: string[];
  plan: FontPlan;
  template: ResumeTemplate;
};

export const PAGE_SIZES = { A4: [595.28, 841.89], Letter: [612, 792] } as const;

// ---------------------------------------------------------------------------
// Colour helpers
// ---------------------------------------------------------------------------

function rgbOf(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6), 16);
  if (Number.isNaN(n)) return [31, 78, 121];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const hex2 = (v: number) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0");
export function mix(a: string, b: string, t: number): string {
  const [r1, g1, b1] = rgbOf(a);
  const [r2, g2, b2] = rgbOf(b);
  return `#${hex2(r1 + (r2 - r1) * t)}${hex2(g1 + (g2 - g1) * t)}${hex2(b1 + (b2 - b1) * t)}`;
}
export function luminance(hex: string): number {
  const ch = rgbOf(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

type Pal = { text: string; strong: string; muted: string; accent: string; heading: string; rule: string; tint: string; tagFill: string; tagText: string; track: string; bar: string; bullet: string };

const INK = "#16181d";
const TEXT = "#30333a";
const MUTED = "#62666f";

function lightPal(accent: string, onTint = false): Pal {
  // Very light accents would be unreadable as text: darken them for text use.
  const acc = luminance(accent) > 0.45 ? mix(accent, "#000000", 0.45) : accent;
  return {
    text: TEXT,
    strong: INK,
    muted: MUTED,
    accent: acc,
    heading: acc,
    rule: onTint ? mix(acc, "#ffffff", 0.62) : mix(acc, "#d9dce2", 0.72),
    tint: onTint ? mix(acc, "#ffffff", 0.8) : mix(acc, "#ffffff", 0.9),
    tagFill: onTint ? "#ffffff" : mix(acc, "#ffffff", 0.89),
    tagText: mix(acc, INK, 0.35),
    track: onTint ? mix(acc, "#ffffff", 0.72) : mix(acc, "#ffffff", 0.82),
    bar: acc,
    bullet: mix(acc, TEXT, 0.35),
  };
}

function darkPal(bg: string): Pal {
  return {
    text: mix("#ffffff", bg, 0.12),
    strong: "#ffffff",
    muted: mix("#ffffff", bg, 0.32),
    accent: "#ffffff",
    heading: "#ffffff",
    rule: mix("#ffffff", bg, 0.62),
    tint: mix("#ffffff", bg, 0.84),
    tagFill: mix("#ffffff", bg, 0.82),
    tagText: "#ffffff",
    track: mix("#ffffff", bg, 0.7),
    bar: "#ffffff",
    bullet: mix("#ffffff", bg, 0.25),
  };
}

// ---------------------------------------------------------------------------
// Measuring text with font fallback
// ---------------------------------------------------------------------------

/** Scripts that need shaping (Indic, Arabic, Hebrew, Thai…), which pdf-lib can't lay out correctly. */
function isComplex(cp: number): boolean {
  return (cp >= 0x0590 && cp < 0x1000) || (cp >= 0x1780 && cp < 0x18b0) || (cp >= 0x1cd0 && cp < 0x1d00) || (cp >= 0xa8e0 && cp < 0xa900) || cp === 0x200c || cp === 0x200d;
}

export class Measurer {
  readonly missing = new Set<string>();
  constructor(private faces: Record<FontKey, FaceMetrics>) {}

  face(f: FontKey): FaceMetrics {
    return this.faces[f];
  }

  /** Splits text into runs drawable by one face: the chosen font, else Noto Sans, else "?". */
  runs(s: string, key: FontKey): { s: string; f: FontKey }[] {
    const fb: FontKey = key === "r" ? "fr" : "fb";
    const out: { s: string; f: FontKey }[] = [];
    for (const raw of s) {
      const cp = raw.codePointAt(0)!;
      let ch = raw;
      let f: FontKey = key;
      if (cp < 32 || cp === 0xa0) ch = " ";
      else if (cp === 0xfe0f || cp === 0xfe0e || cp === 0xad) continue;
      else if (isComplex(cp)) {
        this.missing.add(raw);
        ch = "?";
      } else if (this.faces[key].advance(cp) !== undefined) f = key;
      else if (this.faces[fb].advance(cp) !== undefined) f = fb;
      else {
        this.missing.add(raw);
        ch = "?";
      }
      const last = out[out.length - 1];
      if (last && last.f === f) last.s += ch;
      else out.push({ s: ch, f });
    }
    return out;
  }

  runWidth(s: string, f: FontKey, size: number): number {
    const face = this.faces[f];
    let w = 0;
    for (const ch of s) w += face.advance(ch.codePointAt(0)!) ?? face.advance(63) ?? 0.5;
    return w * size;
  }

  width(s: string, f: FontKey, size: number, ls = 0): number {
    let w = 0;
    for (const r of this.runs(s, f)) w += this.runWidth(r.s, r.f, size) + ls * [...r.s].length;
    return w;
  }
}

// ---------------------------------------------------------------------------
// Context, chunks and rich text
// ---------------------------------------------------------------------------

type Ctx = {
  m: Measurer;
  t: ResumeTemplate;
  st: Settings;
  r: Resume;
  pw: number;
  ph: number;
  M: number;
  scale: number;
  body: number;
  lh: number;
  gap: { section: number; entry: number; head: number; bullet: number };
  accent: string;
  asc: number;
  desc: number;
};

type Col = { x: number; w: number; pal: Pal; narrow: boolean };
type Chunk = { h: number; ops: Op[]; gap: number; keep: boolean };

class Blk {
  ops: Op[] = [];
  h = 0;
  constructor(
    public gap = 0,
    public keep = false
  ) {}
  done(): Chunk {
    return { ops: this.ops, h: this.h, gap: this.gap, keep: this.keep };
  }
}

type Piece = { t: string; f: FontKey; c: string; link?: string; ls?: number };

/** Baseline offset inside a line box of `size * lh`. */
function base(ctx: Ctx, size: number, lh = ctx.lh): number {
  return size * ((lh - (ctx.asc + ctx.desc)) / 2 + ctx.asc);
}

/** Draws `s` (with fallback runs) with its left edge at x; returns the width. */
function emit(ctx: Ctx, ops: Op[], s: string, x: number, y: number, f: FontKey, size: number, c: string, ls = 0, link?: string): number {
  let cx = x;
  for (const run of ctx.m.runs(s, f)) {
    const w = ctx.m.runWidth(run.s, run.f, size) + ls * [...run.s].length;
    // Text ops never start or end with spaces (SVG would collapse them); the gap is kept as position.
    const core = run.s.trim();
    if (core) {
      const lead = run.s.length - run.s.trimStart().length;
      const lw = lead ? ctx.m.runWidth(run.s.slice(0, lead), run.f, size) + ls * lead : 0;
      ops.push({ k: "text", x: cx + lw, y, s: core, f: run.f, size, c, w: ctx.m.runWidth(core, run.f, size) + ls * [...core].length, ls });
    }
    cx += w;
  }
  if (link && cx > x) ops.push({ k: "link", x, y: y - size * 0.82, w: cx - x, h: size * 1.08, url: link });
  return cx - x;
}

/** "**bold** text" → pieces. An unmatched ** is ignored. */
function rich(s: string, c: string, strong: string, baseBold = false): Piece[] {
  const parts = s.split("**");
  const balanced = parts.length % 2 === 1;
  return parts
    .map((t, i) => ({ t, bold: baseBold || (i % 2 === 1 && (balanced || i < parts.length - 1)) }))
    .filter((p) => p.t)
    .map((p) => ({ t: p.t, f: (p.bold ? "b" : "r") as FontKey, c: p.bold ? strong : c }));
}

function toWords(pieces: Piece[]): Piece[][] {
  const words: Piece[][] = [];
  let cur: Piece[] = [];
  for (const p of pieces) {
    for (const tok of p.t.replace(/\s+/g, " ").split(/( )/)) {
      if (tok === " ") {
        if (cur.length) words.push(cur);
        cur = [];
      } else if (tok) cur.push({ ...p, t: tok });
    }
  }
  if (cur.length) words.push(cur);
  return words;
}

function wordWidth(ctx: Ctx, w: Piece[], size: number): number {
  return w.reduce((a, p) => a + ctx.m.width(p.t, p.f, size, p.ls ?? 0), 0);
}

/** Greedy line breaking; words longer than the line are split. */
function wrap(ctx: Ctx, words: Piece[][], size: number, maxW: number, firstW = maxW): Piece[][][] {
  const lines: Piece[][][] = [];
  let line: Piece[][] = [];
  let lw = 0;
  const space = ctx.m.width(" ", "r", size);
  const limit = () => (lines.length === 0 ? firstW : maxW);
  for (let word of words) {
    let ww = wordWidth(ctx, word, size);
    while (ww > limit() && word.length === 1 && [...word[0].t].length > 1) {
      // Break a long URL or token across lines.
      const chars = [...word[0].t];
      const avail = line.length ? limit() - lw - space : limit();
      let k = chars.length - 1;
      while (k > 1 && ctx.m.width(chars.slice(0, k).join(""), word[0].f, size) > avail) k--;
      if (line.length && ctx.m.width(chars.slice(0, k).join(""), word[0].f, size) > avail) {
        lines.push(line);
        line = [];
        lw = 0;
        continue;
      }
      line.push([{ ...word[0], t: chars.slice(0, k).join("") }]);
      lines.push(line);
      line = [];
      lw = 0;
      word = [{ ...word[0], t: chars.slice(k).join("") }];
      ww = wordWidth(ctx, word, size);
    }
    if (line.length && lw + space + ww > limit()) {
      lines.push(line);
      line = [];
      lw = 0;
    }
    lw += (line.length ? space : 0) + ww;
    line.push(word);
  }
  if (line.length) lines.push(line);
  return lines;
}

/** Draws one wrapped line; consecutive pieces with the same style become one text run. */
function emitLine(ctx: Ctx, ops: Op[], line: Piece[][], x: number, y: number, size: number): number {
  const segs: Piece[] = [];
  line.forEach((word, wi) =>
    word.forEach((p, pi) => {
      const lead = wi > 0 && pi === 0;
      const last = segs[segs.length - 1];
      if (last && last.f === p.f && last.c === p.c && last.link === p.link && (last.ls ?? 0) === (p.ls ?? 0)) last.t += (lead ? " " : "") + p.t;
      else {
        if (lead && last) last.t += " ";
        segs.push({ ...p });
      }
    })
  );
  let cx = x;
  for (const s of segs) {
    const trimmed = s.t.replace(/ +$/, "");
    const w = emit(ctx, ops, trimmed, cx, y, s.f, size, s.c, s.ls ?? 0, s.link);
    cx += w + (s.t.length > trimmed.length ? ctx.m.width(s.t.slice(trimmed.length), s.f, size) : 0);
  }
  return cx - x;
}

function lineWidth(ctx: Ctx, line: Piece[][], size: number): number {
  const space = ctx.m.width(" ", "r", size);
  return line.reduce((a, w, i) => a + wordWidth(ctx, w, size) + (i ? space : 0), 0);
}

/** A paragraph as one chunk per line (so it can break across pages). */
function paraChunks(ctx: Ctx, pieces: Piece[], x: number, w: number, size: number, gap: number, align: "left" | "center" = "left"): Chunk[] {
  const lines = wrap(ctx, toWords(pieces), size, w);
  return lines.map((ln, i) => {
    const b = new Blk(i === 0 ? gap : 0);
    const lx = align === "center" ? x + (w - lineWidth(ctx, ln, size)) / 2 : x;
    emitLine(ctx, b.ops, ln, lx, base(ctx, size), size);
    b.h = size * ctx.lh;
    return b.done();
  });
}

/** Writes wrapped pieces into a block at its current height; returns the line count. */
function blkPara(ctx: Ctx, b: Blk, pieces: Piece[], x: number, w: number, size: number, lh = ctx.lh): number {
  const lines = wrap(ctx, toWords(pieces), size, w);
  for (const ln of lines) {
    emitLine(ctx, b.ops, ln, x, b.h + base(ctx, size, lh), size);
    b.h += size * lh;
  }
  return lines.length;
}

/** Left pieces (wrapping) with a right-aligned piece on the first line. */
function blkRow(ctx: Ctx, b: Blk, left: Piece[], right: Piece | null, x: number, w: number, size: number, rightSize = size * 0.94) {
  const rw = right?.t ? ctx.m.width(right.t, right.f, rightSize) : 0;
  const lines = left.some((p) => p.t.trim()) ? wrap(ctx, toWords(left), size, w, w - (rw ? rw + 10 : 0)) : [];
  if (!lines.length && rw) lines.push([]);
  lines.forEach((ln, i) => {
    const y = b.h + base(ctx, size);
    if (ln.length) emitLine(ctx, b.ops, ln, x, y, size);
    if (i === 0 && right && rw) emit(ctx, b.ops, right.t, x + w - rw, y, right.f, rightSize, right.c, 0, right.link);
    b.h += size * ctx.lh;
  });
}

// ---------------------------------------------------------------------------
// Bullets and section headings
// ---------------------------------------------------------------------------

function bulletMark(ctx: Ctx, ops: Op[], x: number, cy: number, size: number, color: string) {
  const s = size * 0.19;
  switch (ctx.t.bullet) {
    case "dash":
      ops.push({ k: "rect", x, y: cy - 0.45, w: s * 2.6, h: 0.9, fill: color });
      break;
    case "square":
      ops.push({ k: "rect", x: x + 0.3, y: cy - s * 0.85, w: s * 1.7, h: s * 1.7, fill: color });
      break;
    case "triangle":
      // A small right-pointing chevron drawn with two strokes.
      ops.push({ k: "line", x1: x + 0.4, y1: cy - s * 1.1, x2: x + s * 1.5, y2: cy, c: color, w: 1.1 });
      ops.push({ k: "line", x1: x + s * 1.5, y1: cy, x2: x + 0.4, y2: cy + s * 1.1, c: color, w: 1.1 });
      break;
    case "ring":
      ops.push({ k: "circle", cx: x + s, cy, r: s * 0.95, stroke: color, sw: 0.9 });
      break;
    default:
      ops.push({ k: "circle", cx: x + s, cy, r: s * 0.95, fill: color });
  }
}

function bulletChunks(ctx: Ctx, col: Col, bullets: string[], x: number, w: number, gap0: number, lastKeep = false): Chunk[] {
  const size = ctx.body;
  const indent = size * 1.15;
  const list = bullets.map((b) => b.trim()).filter(Boolean);
  return list.map((text, i) => {
    const b = new Blk(i === 0 ? gap0 : ctx.gap.bullet, false);
    const lines = wrap(ctx, toWords(rich(text.replace(/^[-•*·▪●]\s+/, ""), col.pal.text, col.pal.strong)), size, w - indent);
    lines.forEach((ln, li) => {
      const y = b.h + base(ctx, size);
      if (li === 0) bulletMark(ctx, b.ops, x + size * 0.12, y - size * 0.32, size, col.pal.bullet);
      emitLine(ctx, b.ops, ln, x + indent, y, size);
      b.h += size * ctx.lh;
    });
    if (i === list.length - 1) b.keep = lastKeep;
    return b.done();
  });
}

function headingText(ctx: Ctx, title: string): string {
  return ctx.t.headingCase === "upper" ? title.toUpperCase() : title;
}

/** A section heading as one chunk (kept with what follows). */
function headingChunk(ctx: Ctx, col: Col, title: string, gap: number): Chunk {
  const t = ctx.t;
  const size = t.headingSize * ctx.scale;
  const label = headingText(ctx, title);
  const ls = t.tracking * size;
  const b = new Blk(gap, true);
  const { x, w, pal } = col;
  const tw = ctx.m.width(label, "h", size, ls);
  const style = col.narrow && (t.heading === "label" || t.heading === "center-rules") ? "underline" : t.heading;
  const cap = size * 0.7;
  switch (style) {
    case "rule": {
      emit(ctx, b.ops, label, x, size, "h", size, pal.strong, ls);
      b.ops.push({ k: "line", x1: x, y1: size + 3.6, x2: x + w, y2: size + 3.6, c: pal.accent, w: 0.8 });
      b.h = size + 5;
      break;
    }
    case "caps":
      emit(ctx, b.ops, label, x, size, "h", size, pal.heading, ls);
      b.h = size + 2.5;
      break;
    case "bar":
      b.ops.push({ k: "rect", x, y: size - cap - 1.5, w: 3, h: cap + 3, fill: pal.accent });
      emit(ctx, b.ops, label, x + 9, size, "h", size, pal.strong, ls);
      b.h = size + 2.5;
      break;
    case "band": {
      const bh = size + 9;
      b.ops.push({ k: "rect", x, y: 0, w, h: bh, fill: pal.tint });
      emit(ctx, b.ops, label, x + 6, bh / 2 + cap / 2, "h", size, mix(pal.accent, INK, 0.25), ls);
      b.h = bh + 1;
      break;
    }
    case "underline":
      emit(ctx, b.ops, label, x, size, "h", size, pal.heading, ls);
      b.ops.push({ k: "rect", x, y: size + 3.5, w: Math.min(26, tw), h: 2, fill: pal.accent });
      b.h = size + 6.5;
      break;
    case "rule-after": {
      emit(ctx, b.ops, label, x, size, "h", size, pal.heading, ls);
      const y = size - cap / 2;
      if (x + tw + 8 < x + w) b.ops.push({ k: "line", x1: x + tw + 8, y1: y, x2: x + w, y2: y, c: pal.rule, w: 0.8 });
      b.h = size + 2.5;
      break;
    }
    case "rule-above":
      b.ops.push({ k: "line", x1: x, y1: 0.5, x2: x + w, y2: 0.5, c: pal.rule, w: 0.8 });
      emit(ctx, b.ops, label, x, 6 + size, "h", size, pal.heading, ls);
      b.h = 6 + size + 2.5;
      break;
    case "center-rules": {
      const cx = x + w / 2;
      emit(ctx, b.ops, label, cx - tw / 2, size, "h", size, pal.strong, ls);
      const y = size - cap / 2;
      b.ops.push({ k: "line", x1: x, y1: y, x2: cx - tw / 2 - 10, y2: y, c: pal.accent, w: 0.6 });
      b.ops.push({ k: "line", x1: cx + tw / 2 + 10, y1: y, x2: x + w, y2: y, c: pal.accent, w: 0.6 });
      b.h = size + 3;
      break;
    }
    default:
      emit(ctx, b.ops, label, x, size, "h", size, pal.heading, ls);
      b.h = size + 2.5;
  }
  return b.done();
}

// ---------------------------------------------------------------------------
// Entries
// ---------------------------------------------------------------------------

const dateOf = (ctx: Ctx, e: Entry) => dateRange(e, ctx.st.dateFormat);
const single = (ctx: Ctx, e: Entry) => formatDate(e.end || e.start, ctx.st.dateFormat);

function linkPiece(col: Col, link: string): Piece[] {
  const href = hrefFor("url", link);
  return link.trim() ? [{ t: `  ${displayUrl(link)}`, f: "r", c: col.pal.accent, link: href || undefined }] : [];
}

type EntryOpts = { timeline?: { first: boolean; last: boolean } };

/** Experience-like entry (jobs, education, projects, volunteering, custom). */
function richEntry(ctx: Ctx, col: Col, kind: Section["kind"], e: Entry, gap: number, opts: EntryOpts = {}): Chunk[] {
  const { pal } = col;
  const size = ctx.body;
  const small = size * 0.94;
  const tSize = size * 1.04;
  const dates = kind === "certifications" || kind === "awards" || kind === "publications" ? single(ctx, e) : dateOf(ctx, e);
  const subC = ctx.t.subtitleAccent ? pal.accent : pal.text;
  const style = col.narrow ? "stacked" : ctx.t.entry;
  const link = linkPiece(col, e.link);
  const b = new Blk(gap, true);
  let x = col.x;
  let w = col.w;

  const tl = style === "timeline" && opts.timeline ? opts.timeline : null;
  const lineC = mix(ctx.accent, "#ffffff", 0.6);
  let lx = 0;
  if (style === "date-left" || style === "timeline") {
    const gw = Math.max(70, Math.min(96, col.w * 0.17));
    // "Apr 2021 –" / "Present": break a range after the dash rather than mid-date.
    const parts = dates.includes(" – ") ? [`${dates.split(" – ")[0]} –`, dates.split(" – ")[1]] : [dates];
    const dl = parts.flatMap((p) => wrap(ctx, toWords([{ t: p, f: "r", c: pal.muted }]), small, gw - 12));
    dl.forEach((ln, i) => emitLine(ctx, b.ops, ln, col.x, base(ctx, tSize) + i * small * ctx.lh, small));
    x = col.x + gw;
    w = col.w - gw;
    if (tl) {
      lx = col.x + gw - 9;
      const cy = base(ctx, tSize) - tSize * 0.33;
      b.ops.push({ k: "circle", cx: lx, cy, r: 2.6, fill: pal.accent });
      if (!tl.first) b.ops.push({ k: "line", x1: lx, y1: -gap, x2: lx, y2: cy - 4.5, c: lineC, w: 1 });
    }
    blkRow(ctx, b, [{ t: e.title, f: "b", c: pal.strong }, ...link], null, x, w, tSize);
    const second = [e.subtitle, e.location].filter((s) => s.trim()).join(" · ");
    if (second) blkPara(ctx, b, [{ t: second, f: "r", c: subC }], x, w, size);
    if (e.meta.trim()) blkPara(ctx, b, [{ t: e.meta, f: "r", c: pal.muted }], x, w, small);
    b.h = Math.max(b.h, dl.length * small * ctx.lh + 2);
  } else if (style === "stacked") {
    blkPara(ctx, b, [{ t: e.title || e.subtitle, f: "b", c: pal.strong }], x, w, tSize);
    if (e.title && e.subtitle) blkPara(ctx, b, [{ t: e.subtitle, f: "r", c: subC }], x, w, size);
    const m = [dates, e.location].filter((s) => s.trim()).join(" · ");
    if (m) blkPara(ctx, b, [{ t: m, f: "r", c: pal.muted }], x, w, small);
    if (e.meta.trim()) blkPara(ctx, b, [{ t: e.meta, f: "r", c: pal.muted }], x, w, small);
    if (e.link.trim()) blkPara(ctx, b, [{ t: displayUrl(e.link), f: "r", c: pal.accent, link: hrefFor("url", e.link) || undefined }], x, w, small);
  } else if (style === "inline") {
    const left: Piece[] = [{ t: e.title || e.subtitle, f: "b", c: pal.strong }];
    if (e.title && e.subtitle) left.push({ t: `, ${e.subtitle}`, f: "r", c: subC });
    blkRow(ctx, b, [...left, ...link], dates ? { t: dates, f: "r", c: pal.muted } : null, x, w, tSize, small);
    const m = [e.location, e.meta].filter((s) => s.trim()).join(" · ");
    if (m) blkPara(ctx, b, [{ t: m, f: "r", c: pal.muted }], x, w, small);
  } else if (style === "company-first" && e.subtitle.trim() && (kind === "experience" || kind === "volunteering" || kind === "custom")) {
    blkRow(ctx, b, [{ t: e.subtitle, f: "b", c: pal.strong }], e.location ? { t: e.location, f: "r", c: pal.muted } : null, x, w, tSize, small);
    blkRow(ctx, b, [{ t: e.title, f: "r", c: ctx.t.subtitleAccent ? pal.accent : pal.text }, ...link], dates ? { t: dates, f: "r", c: pal.muted } : null, x, w, size, small);
    if (e.meta.trim()) blkPara(ctx, b, [{ t: e.meta, f: "r", c: pal.muted }], x, w, small);
  } else {
    blkRow(ctx, b, [{ t: e.title || e.subtitle, f: "b", c: pal.strong }, ...link], dates ? { t: dates, f: "r", c: pal.muted } : null, x, w, tSize, small);
    const sub = e.title ? e.subtitle.trim() : "";
    // The score / tech line rides on the school or company line when there is one.
    const meta: Piece[] = e.meta.trim() && sub ? [{ t: `  ·  ${e.meta.trim()}`, f: "r", c: pal.muted }] : [];
    if (sub || e.location.trim()) {
      blkRow(ctx, b, sub ? [{ t: sub, f: "r", c: subC }, ...meta] : [{ t: e.location, f: "r", c: pal.muted }], sub && e.location.trim() ? { t: e.location, f: "r", c: pal.muted } : null, x, w, size, small);
    }
    if (e.meta.trim() && !sub) blkPara(ctx, b, [{ t: e.meta, f: "r", c: pal.muted }], x, w, small);
  }

  const bullets = e.bullets.filter((s) => s.trim());
  const cyDot = base(ctx, tSize) - tSize * 0.33;
  if (!bullets.length) {
    b.keep = false;
    if (tl && !tl.last) b.ops.push({ k: "line", x1: lx, y1: cyDot + 4.5, x2: lx, y2: b.h, c: lineC, w: 1 });
    return [b.done()];
  }
  b.h += 1.5;
  if (tl) b.ops.push({ k: "line", x1: lx, y1: cyDot + 4.5, x2: lx, y2: b.h, c: lineC, w: 1 });
  const rest = bulletChunks(ctx, col, bullets, x, w, 0.5);
  if (tl) for (const c of rest) c.ops.push({ k: "line", x1: lx, y1: -c.gap, x2: lx, y2: c.h, c: lineC, w: 1 });
  return [b.done(), ...rest];
}

function simpleEntry(ctx: Ctx, col: Col, e: Entry, gap: number): Chunk[] {
  // Certifications and awards: one line with the date on the right, details below.
  const { pal } = col;
  const size = ctx.body;
  const small = size * 0.94;
  const b = new Blk(gap, false);
  const date = single(ctx, e);
  const link = e.link.trim() ? hrefFor("url", e.link) : "";
  if (col.narrow) {
    blkPara(ctx, b, [{ t: e.title, f: "b", c: pal.strong, link: link || undefined }], col.x, col.w, size);
    const m = [e.subtitle, date].filter((s) => s.trim()).join(" · ");
    if (m) blkPara(ctx, b, [{ t: m, f: "r", c: pal.muted }], col.x, col.w, small);
    if (e.meta.trim()) blkPara(ctx, b, [{ t: e.meta, f: "r", c: pal.muted }], col.x, col.w, small);
    return [b.done()];
  }
  const left: Piece[] = [{ t: e.title, f: "b", c: pal.strong, link: link || undefined }];
  if (e.subtitle.trim()) left.push({ t: ` — ${e.subtitle}`, f: "r", c: pal.text });
  blkRow(ctx, b, left, date ? { t: date, f: "r", c: pal.muted } : null, col.x, col.w, size, small);
  if (e.meta.trim()) blkPara(ctx, b, [{ t: e.meta, f: "r", c: pal.muted }], col.x, col.w, small);
  return [b.done()];
}

function publicationEntry(ctx: Ctx, col: Col, e: Entry, gap: number, n: number): Chunk[] {
  const { pal } = col;
  const size = ctx.body;
  const b = new Blk(gap, false);
  const pieces: Piece[] = [];
  if (e.meta.trim()) pieces.push({ t: `${e.meta.trim().replace(/\.$/, "")}. `, f: "r", c: pal.text });
  pieces.push({ t: `${e.title.trim().replace(/\.$/, "")}.`, f: "b", c: pal.strong });
  const venue = [e.subtitle.trim(), single(ctx, e)].filter(Boolean).join(", ");
  if (venue) pieces.push({ t: ` ${venue}.`, f: "r", c: pal.text });
  if (e.link.trim()) pieces.push({ t: ` ${displayUrl(e.link)}`, f: "r", c: pal.accent, link: hrefFor("url", e.link) || undefined });
  const num = `${n}.`;
  const nw = ctx.m.width("00.", "r", size) + 3;
  const lines = wrap(ctx, toWords(pieces), size, col.w - nw);
  lines.forEach((ln, i) => {
    const y = b.h + base(ctx, size);
    if (i === 0) emit(ctx, b.ops, num, col.x, y, "r", size, pal.muted);
    emitLine(ctx, b.ops, ln, col.x + nw, y, size);
    b.h += size * ctx.lh;
  });
  return [b.done()];
}

function skillsChunks(ctx: Ctx, col: Col, s: Section, gap: number): Chunk[] {
  const { pal } = col;
  const size = ctx.body;
  const small = size * 0.92;
  const style = ctx.st.skillStyle === "auto" ? ctx.t.skills : ctx.st.skillStyle;
  const items = s.items.filter(hasEntryContent);
  const out: Chunk[] = [];
  items.forEach((e, i) => {
    const g = i === 0 ? gap : style === "inline" || (style === "bars" && e.level === 0) ? ctx.gap.bullet + 1.5 : ctx.gap.entry * 0.6;
    const list = e.subtitle.trim();
    if (style === "bars" && e.level > 0) {
      const b = new Blk(g);
      const name = e.title || list;
      if (col.narrow) {
        blkPara(ctx, b, [{ t: name, f: "r", c: pal.text }], col.x, col.w, size);
        b.ops.push({ k: "rect", x: col.x, y: b.h + 1, w: col.w, h: 3.2, fill: pal.track, r: 1.6 });
        b.ops.push({ k: "rect", x: col.x, y: b.h + 1, w: (col.w * e.level) / 5, h: 3.2, fill: pal.bar, r: 1.6 });
        b.h += 6;
      } else {
        const lw = Math.min(170, col.w * 0.38);
        blkRow(ctx, b, [{ t: name, f: "r", c: pal.text }], null, col.x, lw - 8, size);
        const y = b.h - size * ctx.lh / 2 - 1.6;
        b.ops.push({ k: "rect", x: col.x + lw, y, w: 120, h: 3.2, fill: pal.track, r: 1.6 });
        b.ops.push({ k: "rect", x: col.x + lw, y, w: (120 * e.level) / 5, h: 3.2, fill: pal.bar, r: 1.6 });
      }
      out.push(b.done());
      return;
    }
    if (style === "tags") {
      const b = new Blk(g);
      if (e.title.trim() && list) blkPara(ctx, b, [{ t: e.title, f: "b", c: pal.strong }], col.x, col.w, small);
      const tags = (list || e.title).split(/\s*[,;|]\s*/).map((t) => t.trim()).filter(Boolean);
      const th = small * 1.75;
      const pad = small * 0.62;
      let cx = col.x;
      let cy = b.h + (b.h ? 2 : 0);
      for (const tag of tags) {
        const tw = Math.min(col.w - pad * 2, ctx.m.width(tag, "r", small));
        if (cx > col.x && cx + tw + pad * 2 > col.x + col.w) {
          cx = col.x;
          cy += th + 3.5;
        }
        b.ops.push({ k: "rect", x: cx, y: cy, w: tw + pad * 2, h: th, fill: pal.tagFill, r: th / 2 });
        emit(ctx, b.ops, tag, cx + pad, cy + th / 2 + small * 0.34, "r", small, pal.tagText);
        cx += tw + pad * 2 + 4;
      }
      b.h = cy + th + 1;
      out.push(b.done());
      return;
    }
    // Inline: "Group: a, b, c"
    const b = new Blk(g);
    if (col.narrow) {
      if (e.title.trim() && list) blkPara(ctx, b, [{ t: e.title, f: "b", c: pal.strong }], col.x, col.w, size);
      blkPara(ctx, b, [{ t: list || e.title, f: "r", c: pal.text }], col.x, col.w, size);
    } else {
      const pieces: Piece[] = e.title.trim() && list ? [{ t: `${e.title.trim().replace(/:$/, "")}: `, f: "b", c: pal.strong }, { t: list, f: "r", c: pal.text }] : [{ t: list || e.title, f: "r", c: pal.text }];
      blkPara(ctx, b, pieces, col.x, col.w, size);
    }
    out.push(b.done());
  });
  return out;
}

function levelDots(b: Blk, x: number, cy: number, level: number, pal: Pal) {
  for (let i = 0; i < 5; i++) b.ops.push({ k: "circle", cx: x + i * 8 + 2.6, cy, r: 2.6, fill: i < level ? pal.bar : pal.track });
}

function languageChunks(ctx: Ctx, col: Col, s: Section, gap: number): Chunk[] {
  const { pal } = col;
  const size = ctx.body;
  const items = s.items.filter(hasEntryContent);
  if (!col.narrow && !(ctx.st.skillStyle === "bars" || (ctx.st.skillStyle === "auto" && ctx.t.skills === "bars"))) {
    const pieces: Piece[] = [];
    items.forEach((e, i) => {
      if (i) pieces.push({ t: "  ·  ", f: "r", c: pal.muted });
      pieces.push({ t: e.title, f: "b", c: pal.strong });
      if (e.subtitle.trim()) pieces.push({ t: ` (${e.subtitle.trim()})`, f: "r", c: pal.text });
    });
    const b = new Blk(gap);
    blkPara(ctx, b, pieces, col.x, col.w, size);
    return [b.done()];
  }
  return items.map((e, i) => {
    const b = new Blk(i === 0 ? gap : ctx.gap.entry * 0.5);
    const showDots = e.level > 0 && (ctx.st.skillStyle === "bars" || (ctx.st.skillStyle === "auto" && ctx.t.skills === "bars"));
    if (showDots) {
      blkRow(ctx, b, [{ t: e.title, f: "r", c: pal.text }], null, col.x, col.w - 44, size);
      levelDots(b, col.x + col.w - 38, b.h - (size * ctx.lh) / 2, e.level, pal);
    } else blkRow(ctx, b, [{ t: e.title, f: "b", c: pal.strong }], e.subtitle ? { t: e.subtitle, f: "r", c: pal.muted } : null, col.x, col.w, size);
    return b.done();
  });
}

function detailsChunks(ctx: Ctx, col: Col, s: Section, gap: number): Chunk[] {
  const { pal } = col;
  const size = ctx.body;
  const lw = col.narrow ? 0 : Math.min(120, col.w * 0.26);
  return s.items.filter(hasEntryContent).map((e, i) => {
    const b = new Blk(i === 0 ? gap : ctx.gap.bullet + 0.5);
    if (col.narrow) {
      blkPara(ctx, b, [{ t: e.title, f: "r", c: pal.muted }], col.x, col.w, size * 0.9);
      blkPara(ctx, b, [{ t: e.subtitle, f: "r", c: pal.text }], col.x, col.w, size);
    } else {
      const y = base(ctx, size);
      emit(ctx, b.ops, e.title, col.x, y, "b", size, pal.strong);
      const lines = wrap(ctx, toWords([{ t: e.subtitle, f: "r", c: pal.text }]), size, col.w - lw);
      lines.forEach((ln, li) => emitLine(ctx, b.ops, ln, col.x + lw, base(ctx, size) + li * size * ctx.lh, size));
      b.h = Math.max(1, lines.length) * size * ctx.lh;
    }
    return b.done();
  });
}

function listChunks(ctx: Ctx, col: Col, s: Section, gap: number): Chunk[] {
  const items = s.items.map((e) => e.title.trim()).filter(Boolean);
  const style = ctx.st.skillStyle === "auto" ? ctx.t.skills : ctx.st.skillStyle;
  if (style === "tags" || col.narrow) {
    if (style === "tags") return skillsChunks(ctx, col, { ...s, items: [{ ...s.items[0], title: "", subtitle: items.join(", "), level: 0 }] }, gap);
    const b = new Blk(gap);
    for (const it of items) blkPara(ctx, b, [{ t: it, f: "r", c: col.pal.text }], col.x, col.w, ctx.body);
    return [b.done()];
  }
  // Long items (sentences) read better as a bulleted list; short ones run inline.
  if (items.some((it) => it.length > 32)) return bulletChunks(ctx, col, items, col.x, col.w, gap);
  const b = new Blk(gap);
  blkPara(ctx, b, [{ t: items.join("  ·  "), f: "r", c: col.pal.text }], col.x, col.w, ctx.body);
  return [b.done()];
}

/** Every chunk of one section, heading included. */
function sectionChunks(ctx: Ctx, col0: Col, s: Section, first: boolean): Chunk[] {
  const labelMode = ctx.t.heading === "label" && !col0.narrow;
  const sGap = first ? 0 : ctx.gap.section;
  const labelW = labelMode ? Math.max(84, Math.min(118, col0.w * 0.2)) : 0;
  const col: Col = labelMode ? { ...col0, x: col0.x + labelW, w: col0.w - labelW } : col0;
  const head = labelMode ? null : headingChunk(ctx, col0, s.title || KIND_INFO[s.kind].title, sGap);
  const g0 = labelMode ? sGap : ctx.gap.head;
  let body: Chunk[] = [];
  const info = KIND_INFO[s.kind];
  if (info.text) {
    const paras = s.text.split(/\n+/).map((p) => p.trim()).filter(Boolean);
    paras.forEach((p, i) => {
      const gap = i === 0 ? g0 : ctx.gap.bullet + 2;
      // "Place: Chennai<tab or 3+ spaces>Name" puts the second part on the right (declarations, signatures).
      const split = /^(.*?\S)(?:\t+| {3,})(\S.*)$/.exec(p);
      if (split && !col.narrow) {
        const b = new Blk(gap);
        blkRow(ctx, b, rich(split[1], col.pal.text, col.pal.strong), { t: split[2].replace(/\*\*/g, ""), f: "b", c: col.pal.strong }, col.x, col.w, ctx.body, ctx.body);
        body.push(b.done());
      } else body.push(...paraChunks(ctx, rich(p.replace(/\s+/g, " "), col.pal.text, col.pal.strong), col.x, col.w, ctx.body, gap));
    });
  } else if (s.kind === "skills") body = skillsChunks(ctx, col, s, g0);
  else if (s.kind === "languages") body = languageChunks(ctx, col, s, g0);
  else if (s.kind === "details") body = detailsChunks(ctx, col, s, g0);
  else if (s.kind === "list") body = listChunks(ctx, col, s, g0);
  else {
    const items = s.items.filter(hasEntryContent);
    items.forEach((e, i) => {
      const g = i === 0 ? g0 : ctx.gap.entry;
      if (s.kind === "publications") body.push(...publicationEntry(ctx, col, e, g, i + 1));
      else if ((s.kind === "certifications" || s.kind === "awards") && !e.bullets.some((x) => x.trim())) body.push(...simpleEntry(ctx, col, e, g));
      else body.push(...richEntry(ctx, col, s.kind, e, g, { timeline: { first: i === 0, last: i === items.length - 1 } }));
    });
  }
  if (!body.length) return [];
  if (labelMode) {
    // Draw the section name in the label column beside the first block.
    const size = ctx.t.headingSize * ctx.scale;
    const first0 = body[0];
    const lines = wrap(ctx, toWords([{ t: headingText(ctx, s.title || info.title), f: "h", c: col0.pal.heading, ls: ctx.t.tracking * size }]), size, labelW - 12);
    const y0 = base(ctx, info.text ? ctx.body : ctx.body * 1.04);
    lines.forEach((ln, i) => emitLine(ctx, first0.ops, ln, col0.x, y0 + i * size * 1.25, size));
    // The label may be taller than the first block: keep the blocks it spans together and pad the last one if needed.
    let need = y0 + (lines.length - 1) * size * 1.25 + size * 0.45;
    for (let i = 0; i < body.length && need > 0; i++) {
      const used = (i ? body[i].gap : 0) + body[i].h;
      if (need > used && i + 1 < body.length) body[i].keep = true;
      else if (need > used) body[i].h += need - used;
      need -= used;
    }
    if (!first) first0.ops.push({ k: "line", x1: col0.x, y1: -sGap / 2, x2: col0.x + col0.w, y2: -sGap / 2, c: col0.pal.rule, w: 0.6 });
    return body;
  }
  return [head!, ...body];
}

// ---------------------------------------------------------------------------
// Headers
// ---------------------------------------------------------------------------

type HeaderOut = { ops: Op[]; h: number };

function contactPieces(ctx: Ctx, color: string, linkColor: string): Piece[][] {
  return contactItems(ctx.r.contact).map((it) => [{ t: it.text, f: "r" as FontKey, c: it.href && it.key !== "phone" && it.key !== "email" ? linkColor : color, link: it.href || undefined }]);
}

/** Contact items laid out on lines, never splitting an item unless it is wider than the line. */
function contactLines(ctx: Ctx, ops: Op[], y0: number, x: number, w: number, size: number, align: "left" | "center" | "right", color: string, sepColor: string, linkColor = color): number {
  const items = contactPieces(ctx, color, linkColor);
  const sep = "   |   ";
  const sepW = ctx.m.width(sep, "r", size);
  const lines: Piece[][][] = [];
  let line: Piece[][] = [];
  let lw = 0;
  for (const it of items) {
    const iw = wordWidth(ctx, it, size);
    if (line.length && lw + sepW + iw > w) {
      lines.push(line);
      line = [];
      lw = 0;
    }
    lw += (line.length ? sepW : 0) + iw;
    line.push(it);
  }
  if (line.length) lines.push(line);
  let y = y0;
  for (const ln of lines) {
    const total = ln.reduce((a, it, i) => a + wordWidth(ctx, it, size) + (i ? sepW : 0), 0);
    let cx = align === "center" ? x + (w - total) / 2 : align === "right" ? x + w - total : x;
    const by = y + base(ctx, size);
    ln.forEach((it, i) => {
      if (i) cx += emit(ctx, ops, sep, cx, by, "r", size, sepColor);
      cx += emit(ctx, ops, it[0].t, cx, by, "r", size, it[0].c, 0, it[0].link);
    });
    y += size * ctx.lh;
  }
  return y - y0;
}

function photoOp(ctx: Ctx, x: number, y: number, size: number, shape: "circle" | "square" | "none"): ImageOp | null {
  if (!ctx.r.contact.photo || !ctx.st.showPhoto || shape === "none") return null;
  return { k: "image", x, y, w: size, h: size, src: ctx.r.contact.photo, round: shape === "circle" };
}

function nameText(ctx: Ctx): string {
  const n = ctx.r.contact.name.trim() || "Your Name";
  return ctx.t.nameCase === "upper" ? n.toUpperCase() : n;
}

function headerBlock(ctx: Ctx, x: number, w: number, top: number): HeaderOut {
  const t = ctx.t;
  const c = ctx.r.contact;
  const ops: Op[] = [];
  const pal = lightPal(ctx.accent);
  const nSize = t.nameSize * ctx.scale;
  const tSize = ctx.body * 1.2;
  const cSize = ctx.body * 0.93;
  const nameLs = t.nameCase === "upper" ? nSize * 0.05 : 0;
  const nameColor = t.nameColor === "accent" ? pal.accent : INK;
  const titleColor = t.titleColor === "accent" ? pal.accent : t.titleColor === "muted" ? MUTED : TEXT;

  if (t.header === "banner") {
    const fill = t.headerFill === "dark" ? mix(ctx.accent, "#0b0f19", 0.5) : ctx.accent;
    const onDark = luminance(fill) < 0.45;
    const fg = onDark ? "#ffffff" : INK;
    const sub = onDark ? mix("#ffffff", fill, 0.18) : TEXT;
    const padT = ctx.M * 0.85;
    const ph = 72;
    const photo = photoOp(ctx, x, padT, ph, t.photo);
    const tx = photo ? x + ph + 18 : x;
    const tw = w - (tx - x);
    let y = padT;
    const nameLines = wrap(ctx, toWords([{ t: nameText(ctx), f: "h", c: fg, ls: nameLs }]), nSize, tw);
    for (const ln of nameLines) {
      emitLine(ctx, ops, ln, tx, y + nSize * 0.86, nSize);
      y += nSize * 1.12;
    }
    if (c.title.trim()) {
      y += 1;
      y += blkLines(ctx, ops, [{ t: c.title, f: "r", c: sub }], tx, tw, tSize, y);
    }
    y += 4;
    y += contactLines(ctx, ops, y, tx, tw, cSize, "left", sub, onDark ? mix("#ffffff", fill, 0.45) : MUTED, onDark ? "#ffffff" : pal.accent);
    const h = Math.max(y, photo ? padT + ph : 0) + ctx.M * 0.6;
    ops.unshift({ k: "rect", x: 0, y: 0, w: ctx.pw, h, fill });
    if (photo) {
      photo.y = (h - ph) / 2;
      ops.push(photo);
    }
    return { ops, h: h + ctx.gap.section };
  }

  let y = top;
  if (t.header === "center") {
    const photo = photoOp(ctx, x, y, 62, t.photo);
    if (photo) ops.push(photo);
    const lines = wrap(ctx, toWords([{ t: nameText(ctx), f: "h", c: nameColor, ls: nameLs }]), nSize, w - (photo ? 150 : 0));
    for (const ln of lines) {
      emitLine(ctx, ops, ln, x + (w - lineWidth(ctx, ln, nSize)) / 2, y + nSize * 0.86, nSize);
      y += nSize * 1.15;
    }
    if (c.title.trim()) {
      const tl = wrap(ctx, toWords([{ t: c.title, f: "r", c: titleColor }]), tSize, w - (photo ? 150 : 0));
      for (const ln of tl) {
        emitLine(ctx, ops, ln, x + (w - lineWidth(ctx, ln, tSize)) / 2, y + base(ctx, tSize), tSize);
        y += tSize * ctx.lh;
      }
    }
    y += 3;
    y += contactLines(ctx, ops, y, x + (photo ? 75 : 0), w - (photo ? 150 : 0), cSize, "center", MUTED, mix(MUTED, "#ffffff", 0.45), pal.accent);
    return { ops, h: Math.max(y, photo ? top + 62 : 0) + ctx.gap.section * 0.9 };
  }

  if (t.header === "split") {
    const lw = w * 0.56;
    let ly = y;
    const lines = wrap(ctx, toWords([{ t: nameText(ctx), f: "h", c: nameColor, ls: nameLs }]), nSize, lw);
    for (const ln of lines) {
      emitLine(ctx, ops, ln, x, ly + nSize * 0.86, nSize);
      ly += nSize * 1.15;
    }
    if (c.title.trim()) ly += blkLines(ctx, ops, [{ t: c.title, f: "r", c: titleColor }], x, lw, tSize, ly);
    let ry = y + 1;
    for (const it of contactPieces(ctx, TEXT, pal.accent)) {
      const tw = Math.min(w * 0.42, wordWidth(ctx, it, cSize));
      emit(ctx, ops, it[0].t, x + w - tw, ry + base(ctx, cSize), "r", cSize, it[0].c, 0, it[0].link);
      ry += cSize * ctx.lh;
    }
    const h = Math.max(ly, ry);
    ops.push({ k: "line", x1: x, y1: h + 4, x2: x + w, y2: h + 4, c: pal.accent, w: 1.2 });
    return { ops, h: h + 6 + ctx.gap.section };
  }

  if (t.header === "monogram") {
    const d = 56;
    const photo = photoOp(ctx, x, y, d, "circle");
    if (photo) ops.push(photo);
    else {
      ops.push({ k: "circle", cx: x + d / 2, cy: y + d / 2, r: d / 2, fill: pal.accent });
      const ini = initials(ctx.r.contact.name) || "CV";
      const is = 20 * ctx.scale;
      const iw = ctx.m.width(ini, "h", is, is * 0.04);
      emit(ctx, ops, ini, x + d / 2 - iw / 2, y + d / 2 + is * 0.36, "h", is, "#ffffff", is * 0.04);
    }
    const tx = x + d + 16;
    const tw = w - d - 16;
    let ty = y + 2;
    const lines = wrap(ctx, toWords([{ t: nameText(ctx), f: "h", c: nameColor, ls: nameLs }]), nSize, tw);
    for (const ln of lines) {
      emitLine(ctx, ops, ln, tx, ty + nSize * 0.86, nSize);
      ty += nSize * 1.12;
    }
    if (c.title.trim()) ty += blkLines(ctx, ops, [{ t: c.title, f: "r", c: titleColor }], tx, tw, tSize, ty);
    ty += 2;
    ty += contactLines(ctx, ops, ty, tx, tw, cSize, "left", MUTED, mix(MUTED, "#ffffff", 0.45), pal.accent);
    return { ops, h: Math.max(ty, y + d) + ctx.gap.section };
  }

  // "left" (default)
  const ps = 66;
  const photo = photoOp(ctx, x + w - ps, y, ps, t.photo);
  if (photo) ops.push(photo);
  const tw = w - (photo ? ps + 16 : 0);
  const lines = wrap(ctx, toWords([{ t: nameText(ctx), f: "h", c: nameColor, ls: nameLs }]), nSize, tw);
  for (const ln of lines) {
    emitLine(ctx, ops, ln, x, y + nSize * 0.86, nSize);
    y += nSize * 1.13;
  }
  if (c.title.trim()) y += blkLines(ctx, ops, [{ t: c.title, f: "r", c: titleColor }], x, tw, tSize, y + 1) + 1;
  y += 3;
  y += contactLines(ctx, ops, y, x, tw, cSize, "left", MUTED, mix(MUTED, "#ffffff", 0.45), pal.accent);
  return { ops, h: Math.max(y, photo ? top + ps : 0) + ctx.gap.section * 0.9 };
}

/** Wrapped lines into an op list at y; returns the height. */
function blkLines(ctx: Ctx, ops: Op[], pieces: Piece[], x: number, w: number, size: number, y: number): number {
  const lines = wrap(ctx, toWords(pieces), size, w);
  lines.forEach((ln, i) => emitLine(ctx, ops, ln, x, y + i * size * ctx.lh + base(ctx, size), size));
  return lines.length * size * ctx.lh;
}

/** Photo, name, title and contact at the top of a sidebar. */
function sidebarHeader(ctx: Ctx, col: Col): Chunk[] {
  const c = ctx.r.contact;
  const out: Chunk[] = [];
  const ps = Math.min(96, col.w * 0.62);
  const photo = photoOp(ctx, col.x + (col.w - ps) / 2, 0, ps, ctx.t.photo);
  if (photo) {
    const b = new Blk(0);
    b.ops.push(photo);
    b.h = ps + 12;
    out.push(b.done());
  }
  const b = new Blk(0);
  const nSize = ctx.t.nameSize * ctx.scale;
  const lines = wrap(ctx, toWords([{ t: nameText(ctx), f: "h", c: col.pal.strong }]), nSize, col.w);
  for (const ln of lines) {
    emitLine(ctx, b.ops, ln, col.x, b.h + nSize * 0.88, nSize);
    b.h += nSize * 1.13;
  }
  if (c.title.trim()) {
    b.h += 1;
    blkPara(ctx, b, [{ t: c.title, f: "r", c: col.pal.accent }], col.x, col.w, ctx.body * 1.1);
  }
  out.push(b.done());
  const items = contactItems(c);
  if (items.length) {
    out.push(headingChunk(ctx, col, "Contact", ctx.gap.section));
    items.forEach((it, i) => {
      const cb = new Blk(i === 0 ? ctx.gap.head : 1.5);
      blkPara(ctx, cb, [{ t: it.text, f: "r", c: col.pal.text, link: it.href || undefined }], col.x, col.w, ctx.body * 0.92);
      out.push(cb.done());
    });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Pagination and assembly
// ---------------------------------------------------------------------------

type Placed = { page: number; y: number; c: Chunk };

function paginate(chunks: Chunk[], top: (page: number) => number, bottom: number): Placed[] {
  const out: Placed[] = [];
  let page = 0;
  let y = top(0);
  let atTop = true;
  for (let i = 0; i < chunks.length; i++) {
    const c = chunks[i];
    let need = c.h;
    // Keep headings and job headers with what follows them.
    for (let j = i; chunks[j].keep && j + 1 < chunks.length && j - i < 3; j++) need += chunks[j + 1].gap + chunks[j + 1].h;
    const gap = atTop ? 0 : c.gap;
    const fitsSelf = y + gap + c.h <= bottom;
    const fitsChain = y + gap + need <= bottom;
    if (!atTop && (!fitsSelf || (!fitsChain && need <= bottom - top(page + 1)))) {
      page++;
      y = top(page);
      out.push({ page, y, c });
      y += c.h;
      continue;
    }
    out.push({ page, y: y + gap, c });
    y += gap + c.h;
    atTop = false;
  }
  return out;
}

function shift(op: Op, dy: number): Op {
  switch (op.k) {
    case "text":
    case "rect":
    case "image":
    case "link":
      return { ...op, y: op.y + dy };
    case "line":
      return { ...op, y1: op.y1 + dy, y2: op.y2 + dy };
    case "circle":
      return { ...op, cy: op.cy + dy };
  }
}

const DENSITY = {
  compact: { M: 32, lh: 1.27, section: 9, entry: 5.5, head: 4, bullet: 0.8 },
  normal: { M: 40, lh: 1.34, section: 13, entry: 8, head: 5.5, bullet: 1.4 },
  relaxed: { M: 48, lh: 1.42, section: 17, entry: 10.5, head: 7, bullet: 2.2 },
} as const;

/** Which font files a resume needs (body, bold, heading, fallback). */
export function planFor(r: Resume): FontPlan {
  const t = templateFor(r.settings.template);
  return fontPlan(r.settings.font, r.settings.headingFont || t.headingFont || r.settings.font);
}

export function layoutResume(r: Resume, faces: Record<FontKey, FaceMetrics>): Layout {
  const t = templateFor(r.settings.template);
  const st = r.settings;
  const [pw, ph] = PAGE_SIZES[st.pageSize];
  const d = DENSITY[st.density];
  const scale = st.fontScale;
  const m = new Measurer(faces);
  const ctx: Ctx = {
    m,
    t,
    st,
    r,
    pw,
    ph,
    M: d.M + (t.marginAdd ?? 0),
    scale,
    body: t.bodySize * scale,
    lh: d.lh,
    gap: { section: d.section * scale, entry: d.entry * scale, head: d.head * scale, bullet: d.bullet * scale },
    accent: /^#[0-9a-f]{6}$/i.test(st.accent) ? st.accent : t.accent,
    asc: faces.r.ascent,
    desc: faces.r.descent,
  };
  const M = ctx.M;
  const main = lightPal(ctx.accent);
  const secs = visibleSections(r);
  const two = t.columns !== "one";
  const sideKinds = two ? (t.sideKinds ?? []) : [];
  const sideSecs = secs.filter((s) => sideKinds.includes(s.kind));
  const mainSecs = secs.filter((s) => !sideKinds.includes(s.kind));
  const bottom = ph - M - 8;

  // Geometry
  let mainCol: Col = { x: M, w: pw - 2 * M, pal: main, narrow: false };
  let sideCol: Col | null = null;
  let sideBg = "";
  let sideTopN = M;
  const sw = Math.round(pw * (t.side ?? 0.3));
  if (t.columns === "sidebar-left" || t.columns === "sidebar-right") {
    const fill = t.sideFill === "dark" ? mix(ctx.accent, "#0b0f19", 0.45) : t.sideFill === "accent" ? ctx.accent : mix(ctx.accent, "#ffffff", 0.92);
    sideBg = fill;
    const pal = luminance(fill) < 0.45 ? darkPal(fill) : lightPal(ctx.accent, true);
    const pad = Math.max(20, M * 0.6);
    if (t.columns === "sidebar-left") {
      sideCol = { x: pad, w: sw - pad * 2, pal, narrow: true };
      mainCol = { x: sw + Math.max(22, M * 0.65), w: pw - M - (sw + Math.max(22, M * 0.65)), pal: main, narrow: false };
    } else {
      sideCol = { x: pw - sw + pad, w: sw - pad * 2, pal, narrow: true };
      mainCol = { x: M, w: pw - sw - Math.max(22, M * 0.65) - M, pal: main, narrow: false };
    }
    sideTopN = Math.max(M, 34);
  } else if (t.columns === "rail-right") {
    const railW = Math.round((pw - 2 * M) * (t.side ?? 0.3));
    sideCol = { x: pw - M - railW, w: railW, pal: main, narrow: true };
    mainCol = { x: M, w: pw - 2 * M - railW - 26, pal: main, narrow: false };
  }

  // Header
  const fullHeader = t.header === "banner" || t.columns === "one" || t.columns === "rail-right";
  let header: HeaderOut = { ops: [], h: M };
  if (t.header !== "sidebar") header = fullHeader ? headerBlock(ctx, M, pw - 2 * M, M) : headerBlock(ctx, mainCol.x, mainCol.w, M);
  const mainTop0 = t.header === "sidebar" ? M : header.h;
  const sideTop0 = t.header === "sidebar" ? sideTopN : fullHeader ? header.h : sideTopN;

  const mainChunks = mainSecs.flatMap((s, i) => sectionChunks(ctx, mainCol, s, i === 0));
  const sideChunks = sideCol ? [...(t.header === "sidebar" ? sidebarHeader(ctx, sideCol) : []), ...sideSecs.flatMap((s, i) => sectionChunks(ctx, sideCol!, s, i === 0 && t.header !== "sidebar"))] : [];

  const placedMain = paginate(mainChunks, (p) => (p === 0 ? mainTop0 : M), bottom);
  const placedSide = sideCol ? paginate(sideChunks, (p) => (p === 0 ? sideTop0 : sideTopN), ph - sideTopN - 8) : [];
  const count = Math.max(1, ...placedMain.map((p) => p.page + 1), ...placedSide.map((p) => p.page + 1));

  const pages: PageLayout[] = Array.from({ length: count }, () => ({ ops: [] as Op[] }));
  pages.forEach((p, i) => {
    if (sideCol && sideBg) {
      const x = t.columns === "sidebar-left" ? 0 : pw - sw;
      const y = i === 0 && t.header === "banner" ? header.h - ctx.gap.section : 0;
      p.ops.push({ k: "rect", x, y, w: sw, h: ph - y, fill: sideBg });
    }
    if (t.topStripe) p.ops.push({ k: "rect", x: 0, y: 0, w: pw, h: 5, fill: ctx.accent });
    if (t.leftStripe) p.ops.push({ k: "rect", x: 0, y: 0, w: 8, h: ph, fill: ctx.accent });
    if (t.columns === "rail-right" && sideCol) {
      const y0 = i === 0 ? header.h - 2 : M;
      p.ops.push({ k: "line", x1: sideCol.x - 13, y1: y0, x2: sideCol.x - 13, y2: ph - M, c: main.rule, w: 0.7 });
    }
    if (i === 0) p.ops.push(...header.ops);
  });
  for (const pl of [...placedSide, ...placedMain]) for (const op of pl.c.ops) pages[pl.page].ops.push(shift(op, pl.y));

  if (count > 1) {
    const fs = 7.5;
    pages.forEach((p, i) => {
      const label = `${r.contact.name.trim() ? `${r.contact.name.trim()} · ` : ""}Page ${i + 1} of ${count}`;
      const w = m.width(label, "r", fs);
      const cx = sideCol && sideBg ? mainCol.x + mainCol.w / 2 : pw / 2;
      emit(ctx, p.ops, label, cx - w / 2, ph - M / 2 + 2, "r", fs, mix(MUTED, "#ffffff", 0.25));
    });
  }

  return { width: pw, height: ph, pages, missing: [...m.missing], plan: planFor(r), template: t };
}

/**
 * Smallest change that fits the resume on `target` pages: first tighter
 * spacing, then slightly smaller type (never below 85%). Returns null when
 * even the tightest setting doesn't fit.
 */
export function fitSettings(r: Resume, faces: Record<FontKey, FaceMetrics>, target: number): Partial<Settings> | null {
  const tries: Partial<Settings>[] = [];
  const densities: Settings["density"][] = r.settings.density === "relaxed" ? ["relaxed", "normal", "compact"] : r.settings.density === "normal" ? ["normal", "compact"] : ["compact"];
  for (const density of densities) for (const fontScale of [1, 0.97, 0.94, 0.91, 0.88, 0.85].filter((s) => s <= r.settings.fontScale + 1e-9)) tries.push({ density, fontScale });
  for (const t of tries) if (layoutResume({ ...r, settings: { ...r.settings, ...t } }, faces).pages.length <= target) return t;
  return null;
}
