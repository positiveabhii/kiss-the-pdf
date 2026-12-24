/**
 * Drawing for the Social Media Post Maker and its templates. Pure canvas code
 * (no React) so the gallery thumbnails, the live preview and the export all
 * paint the same picture, and tests can run every template through a fake
 * context to check the text stays inside the platform's safe area.
 */

import { fitFontSize, wrapText } from "../design/img-og";
import { coverCrop, safeRect, type Rect } from "./image-core";
import type { ImageSize } from "./platforms";
import { cssFont } from "./tpl-visual-fonts";
import { drawPattern, type Pattern } from "./tpl-visual-patterns";
import { msg } from "@/i18n/msg";

export type PostLayout = "centered" | "left" | "band" | "quote" | "card" | "split" | "badge" | "frame" | "event" | "list" | "thumbnail" | "stat" | "review";
export type BgType = "solid" | "gradient" | "photo";

export const POST_LAYOUTS: { value: PostLayout; label: string; hint: string }[] = [
  { value: "centered", label: msg("Centred"), hint: msg("Headline in the middle") },
  { value: "left", label: msg("Bold left"), hint: msg("Big left-aligned headline with an accent bar") },
  { value: "band", label: msg("Bottom band"), hint: msg("Text on a colour band at the bottom") },
  { value: "quote", label: msg("Quote"), hint: msg("Large quote mark, italic quote, attribution") },
  { value: "card", label: msg("Card"), hint: msg("Text on a floating card") },
  { value: "split", label: msg("Split"), hint: msg("Colour block with a big label beside the text") },
  { value: "badge", label: msg("Offer badge"), hint: msg("Starburst badge with the offer") },
  { value: "frame", label: msg("Framed"), hint: msg("Thin double frame, centred text") },
  { value: "event", label: msg("Event"), hint: msg("Date tile, title, place and time") },
  { value: "list", label: msg("Numbered list"), hint: msg("Supporting text lines become numbered points") },
  { value: "thumbnail", label: msg("Thumbnail"), hint: msg("Huge outlined words and a sticker, for video covers") },
  { value: "stat", label: msg("Big number"), hint: msg("One large figure with a label") },
  { value: "review", label: msg("Review"), hint: msg("Stars, quote and name on a card") },
];

export const LAYOUT_SET = new Set(POST_LAYOUTS.map((l) => l.value));

/** Which optional text fields a layout shows. */
export const LAYOUT_FIELDS: Record<PostLayout, { eyebrow: boolean; cta: boolean; badge: false | string; subLabel: string; headLabel: string; multiline: boolean }> = {
  centered: { eyebrow: true, cta: true, badge: false, subLabel: msg("Supporting text"), headLabel: msg("Headline"), multiline: false },
  left: { eyebrow: true, cta: true, badge: false, subLabel: msg("Supporting text"), headLabel: msg("Headline"), multiline: false },
  band: { eyebrow: true, cta: true, badge: false, subLabel: msg("Supporting text"), headLabel: msg("Headline"), multiline: false },
  quote: { eyebrow: false, cta: false, badge: false, subLabel: msg("Attribution"), headLabel: msg("Quote"), multiline: false },
  card: { eyebrow: true, cta: true, badge: false, subLabel: msg("Supporting text"), headLabel: msg("Headline"), multiline: false },
  split: { eyebrow: true, cta: true, badge: msg("Block label (new line for a second line)"), subLabel: msg("Supporting text"), headLabel: msg("Headline"), multiline: false },
  badge: { eyebrow: true, cta: true, badge: msg("Offer on the badge"), subLabel: msg("Supporting text"), headLabel: msg("Headline"), multiline: false },
  frame: { eyebrow: true, cta: false, badge: false, subLabel: msg("Supporting text"), headLabel: msg("Headline"), multiline: false },
  event: { eyebrow: true, cta: true, badge: msg("Date (day on the first line)"), subLabel: msg("Place and time"), headLabel: msg("Event name"), multiline: false },
  list: { eyebrow: true, cta: false, badge: false, subLabel: msg("Points, one per line"), headLabel: msg("Headline"), multiline: true },
  thumbnail: { eyebrow: true, cta: false, badge: msg("Sticker text"), subLabel: msg("Supporting text"), headLabel: msg("Headline"), multiline: false },
  stat: { eyebrow: true, cta: true, badge: msg("The big number"), subLabel: msg("Supporting text"), headLabel: msg("Label"), multiline: false },
  review: { eyebrow: false, cta: false, badge: false, subLabel: msg("Name and role"), headLabel: msg("Review"), multiline: false },
};

export type PostDesign = {
  layout: PostLayout;
  headline: string;
  subtext: string;
  handle: string;
  eyebrow: string;
  cta: string;
  badge: string;
  bgType: BgType;
  bg: string;
  bg2: string;
  angle: number;
  dim: number;
  focusX: number;
  focusY: number;
  /** Text on the background. */
  fg: string;
  /** Pills, buttons, bands, badges. */
  accent: string;
  /** Text on the accent colour. */
  accentInk: string;
  /** Card and panel fill. */
  panel: string;
  /** Text on the panel. */
  panelInk: string;
  font: string;
  bodyFont: string;
  outline: boolean;
  uppercase: boolean;
  scale: number;
  deco: Pattern;
  decoA: string;
  decoB: string;
};

type Ctx = CanvasRenderingContext2D;

/** Draws text lines top-down; returns the height used. */
function paintLines(ctx: Ctx, list: string[], x: number, y: number, lh: number, size: number, color: string, align: CanvasTextAlign, strokeW = 0) {
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  const off = (lh - size) / 2;
  list.forEach((l, i) => {
    if (strokeW > 0) {
      ctx.lineJoin = "round";
      ctx.miterLimit = 2;
      ctx.lineWidth = strokeW;
      ctx.strokeStyle = "#000000";
      ctx.strokeText(l, x, y + off + i * lh);
    }
    ctx.fillStyle = color;
    ctx.fillText(l, x, y + off + i * lh);
  });
  return list.length * lh;
}

function starPath(ctx: Ctx, cx: number, cy: number, outer: number, inner: number, points: number, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const a = rot + (i * Math.PI) / points;
    if (i === 0) ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    else ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  ctx.closePath();
}

type BlockOpts = {
  maxW: number;
  maxH: number;
  align: CanvasTextAlign;
  headMax: number;
  headMin: number;
  headLines: number;
  headWeight: number;
  italic?: boolean;
  color: string;
  /** Pill and button colours (fill, text). */
  pill: [string, string];
  /** Eyebrow as a pill (true) or plain spaced text (false). */
  eyebrowPill?: boolean;
  showEyebrow?: boolean;
  showCta?: boolean;
  list?: boolean;
  stroke?: number;
  subLines?: number;
  lineHeight?: number;
  /** Text wrapped in quote marks. */
  quoteMarks?: boolean;
};

type Block = { w: number; h: number; headTop: number; headH: number; size: number; paint: (x: number, y: number) => void };

/**
 * Measures a stack of eyebrow, headline, supporting text (or list) and button,
 * shrinking the headline until the whole stack fits maxW × maxH.
 */
function buildBlock(ctx: Ctx, d: PostDesign, u: number, o: BlockOpts): Block {
  const eyebrow = o.showEyebrow === false ? "" : d.eyebrow.trim();
  const cta = o.showCta === false ? "" : d.cta.trim();
  let headText = d.headline.trim();
  if (d.uppercase) headText = headText.toUpperCase();
  if (o.quoteMarks && headText) headText = `“${headText}”`;
  const subRaw = d.subtext.trim();
  const eyeSize = 24 * u;
  const eyeH = o.eyebrowPill === false ? eyeSize * 1.3 : eyeSize * 2;
  const eyeGap = eyebrow ? 26 * u : 0;
  const ctaSize = 28 * u;
  const ctaH = ctaSize * 2.3;
  const ctaGap = cta ? 40 * u : 0;
  const lhK = o.lineHeight ?? (o.italic ? 1.22 : 1.1);
  const measureAt = (weight: number, italic = false, font = d.font) => (size: number) => {
    ctx.font = cssFont(font, weight, size, italic);
    return (s: string) => ctx.measureText(s).width;
  };
  const listItems = o.list ? subRaw.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 6) : [];

  const measureRest = (size: number) => {
    const subSize = Math.min(38 * u, Math.max(26 * u, size * 0.42));
    let subH = 0;
    let subLines: string[] = [];
    const items: { num: number; lines: string[] }[] = [];
    if (o.list) {
      const dot = subSize * 1.55;
      const tw = o.maxW - dot - 22 * u;
      const lh = subSize * 1.3;
      for (const [i, it] of listItems.entries()) {
        const l = wrapText(it, tw, measureAt(500, false, d.bodyFont)(subSize), 2).lines;
        items.push({ num: i + 1, lines: l });
        subH += Math.max(dot, l.length * lh) + (i ? 20 * u : 0);
      }
      if (items.length) subH += 34 * u;
    } else if (subRaw) {
      subLines = wrapText(subRaw, o.maxW, measureAt(500, false, d.bodyFont)(subSize), o.subLines ?? 3).lines;
      subH = 24 * u + subLines.length * subSize * 1.32;
    }
    return { subSize, subH, subLines, items };
  };

  const headWords = headText.split(/\s+/).filter(Boolean);
  const step = Math.max(1, (o.headMax - o.headMin) / 36);
  let size = o.headMin;
  for (let s = o.headMax; s > o.headMin; s -= step) {
    const m = measureAt(o.headWeight, o.italic)(s);
    const wr = headText ? wrapText(headText, o.maxW, m, o.headLines) : { lines: [], truncated: false };
    // Never split a word across lines: the widest word must fit on its own.
    const wordsFit = headWords.every((wd) => m(wd) <= o.maxW);
    const rest = measureRest(s);
    const total = (eyebrow ? eyeH + eyeGap : 0) + wr.lines.length * s * lhK + rest.subH + (cta ? ctaGap + ctaH : 0);
    if (!wr.truncated && wordsFit && total <= o.maxH) {
      size = s;
      break;
    }
  }
  if (size === o.headMin && headText) size = fitFontSize(headText, o.maxW, o.headLines, o.headMin, o.headMin * 0.8, measureAt(o.headWeight, o.italic));
  const head = headText ? wrapText(headText, o.maxW, measureAt(o.headWeight, o.italic)(size), o.headLines).lines : [];
  const rest = measureRest(size);
  const headTop = eyebrow ? eyeH + eyeGap : 0;
  const headH = head.length * size * lhK;
  const h = headTop + headH + rest.subH + (cta ? ctaGap + ctaH : 0);

  let w = 0;
  ctx.font = cssFont(d.font, o.headWeight, size, o.italic);
  for (const l of head) w = Math.max(w, ctx.measureText(l).width);

  const paint = (x: number, y0: number) => {
    let y = y0;
    const anchor = (bw: number) => (o.align === "center" ? x - bw / 2 : o.align === "right" ? x - bw : x);
    if (eyebrow) {
      ctx.font = cssFont(d.bodyFont, 800, eyeSize);
      const label = eyebrow.toUpperCase();
      const tw = ctx.measureText(label).width;
      if (o.eyebrowPill === false) {
        ctx.fillStyle = o.color;
        ctx.textAlign = o.align;
        ctx.textBaseline = "top";
        ctx.fillText(label, x, y + (eyeH - eyeSize) / 2);
      } else {
        const bw = Math.min(o.maxW, tw + eyeSize * 1.6);
        const bx = anchor(bw);
        ctx.fillStyle = o.pill[0];
        ctx.beginPath();
        ctx.roundRect(bx, y, bw, eyeH, eyeH / 2);
        ctx.fill();
        ctx.fillStyle = o.pill[1];
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillText(label, bx + bw / 2, y + (eyeH - eyeSize) / 2, bw - eyeSize);
      }
      y += eyeH + eyeGap;
    }
    ctx.font = cssFont(d.font, o.headWeight, size, o.italic);
    y += paintLines(ctx, head, x, y, size * lhK, size, o.color, o.align, o.stroke ?? 0);
    if (rest.items.length) {
      y += 34 * u;
      const dot = rest.subSize * 1.55;
      const lh = rest.subSize * 1.3;
      const left = o.align === "center" ? x - o.maxW / 2 : x;
      rest.items.forEach((it, i) => {
        if (i) y += 20 * u;
        const rowH = Math.max(dot, it.lines.length * lh);
        ctx.fillStyle = o.pill[0];
        ctx.beginPath();
        ctx.arc(left + dot / 2, y + dot / 2, dot / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = cssFont(d.bodyFont, 800, rest.subSize * 0.8);
        ctx.fillStyle = o.pill[1];
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillText(String(it.num), left + dot / 2, y + (dot - rest.subSize * 0.8) / 2);
        ctx.font = cssFont(d.bodyFont, 500, rest.subSize);
        const textTop = y + Math.max(0, (dot - it.lines.length * lh) / 2);
        paintLines(ctx, it.lines, left + dot + 22 * u, textTop, lh, rest.subSize, o.color, "left");
        y += rowH;
      });
    } else if (rest.subLines.length) {
      y += 24 * u;
      ctx.font = cssFont(d.bodyFont, 500, rest.subSize);
      y += paintLines(ctx, rest.subLines, x, y, rest.subSize * 1.32, rest.subSize, o.color, o.align, o.stroke ? o.stroke * 0.55 : 0);
    }
    if (cta) {
      y += ctaGap;
      ctx.font = cssFont(d.bodyFont, 800, ctaSize);
      const tw = ctx.measureText(cta).width;
      const bw = Math.min(o.maxW, tw + ctaSize * 2.2);
      const bx = anchor(bw);
      ctx.fillStyle = o.pill[0];
      ctx.beginPath();
      ctx.roundRect(bx, y, bw, ctaH, ctaH / 2);
      ctx.fill();
      ctx.fillStyle = o.pill[1];
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(cta, bx + bw / 2, y + (ctaH - ctaSize) / 2, bw - ctaSize);
    }
  };
  return { w, h, headTop, headH, size, paint };
}

/** Text fitted to a box, for badges and big numbers. Lines split on "\n". */
function fitLines(ctx: Ctx, text: string, font: string, weight: number, maxW: number, maxH: number, maxSize: number, lh = 1.0) {
  const lines = text.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 3);
  if (!lines.length) return { lines, size: 0 };
  let size = maxSize;
  for (; size > 8; size *= 0.94) {
    ctx.font = cssFont(font, weight, size);
    const wide = Math.max(...lines.map((l) => ctx.measureText(l).width));
    if (wide <= maxW && lines.length * size * lh <= maxH) break;
  }
  return { lines, size };
}

/** Paints the background: photo, gradient or colour, then the decoration. */
function paintBackground(ctx: Ctx, w: number, h: number, d: PostDesign, photo: CanvasImageSource & { naturalWidth: number; naturalHeight: number } | null) {
  if (d.bgType === "photo" && photo) {
    const c = coverCrop(photo.naturalWidth, photo.naturalHeight, w, h, d.focusX, d.focusY);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(photo, c.x, c.y, c.w, c.h, 0, 0, w, h);
    if (d.dim > 0) {
      ctx.fillStyle = `rgba(0,0,0,${d.dim})`;
      ctx.fillRect(0, 0, w, h);
    }
    return;
  }
  if (d.bgType === "gradient") {
    const rad = ((d.angle - 90) * Math.PI) / 180;
    const len = Math.abs(w * Math.cos(rad)) + Math.abs(h * Math.sin(rad));
    const g = ctx.createLinearGradient(w / 2 - (Math.cos(rad) * len) / 2, h / 2 - (Math.sin(rad) * len) / 2, w / 2 + (Math.cos(rad) * len) / 2, h / 2 + (Math.sin(rad) * len) / 2);
    g.addColorStop(0, d.bg);
    g.addColorStop(1, d.bg2);
    ctx.fillStyle = g;
  } else ctx.fillStyle = d.bg;
  ctx.fillRect(0, 0, w, h);
  drawPattern(ctx, d.deco, { x: 0, y: 0, w, h }, d.decoA, d.decoB);
}

/** Paints a whole post image at w×h, keeping text inside the preset's safe area. */
export function drawPost(ctx: Ctx, w: number, h: number, d: PostDesign, photo: (CanvasImageSource & { naturalWidth: number; naturalHeight: number }) | null, preset: ImageSize | undefined) {
  ctx.clearRect(0, 0, w, h);
  paintBackground(ctx, w, h, d, photo);

  const unit = Math.sqrt(w * h) / 1080;
  const u = unit * d.scale;
  const pad = 64 * unit;
  const safe: Rect = preset?.safe ? safeRect(w, h, preset.safe, preset.width, preset.height) : { x: 0, y: 0, w, h };
  const area: Rect = { x: safe.x + pad, y: safe.y + pad, w: Math.max(40, safe.w - 2 * pad), h: Math.max(40, safe.h - 2 * pad) };
  const wide = area.w > area.h * 1.25;
  const stroke = d.outline ? Math.max(3, 10 * u) : 0;
  const handleSize = 30 * u;
  const hasHandle = Boolean(d.handle.trim());
  const handleRoom = hasHandle ? handleSize + 34 * u : 0;
  const pill: [string, string] = [d.accent, d.accentInk];

  const drawHandle = (x: number, y: number, align: CanvasTextAlign, color: string, maxW = area.w) => {
    if (!hasHandle) return;
    ctx.font = cssFont(d.bodyFont, 700, handleSize);
    ctx.textAlign = align;
    ctx.textBaseline = "top";
    ctx.fillStyle = color;
    ctx.fillText(d.handle.trim(), x, y, maxW);
  };
  const base = { headMin: 22 * u, pill, color: d.fg };

  switch (d.layout) {
    case "band": {
      const b = buildBlock(ctx, d, u, { ...base, maxW: area.w, maxH: area.h * 0.62, align: "left", headMax: 84 * u, headLines: 3, headWeight: 800, color: d.accentInk, pill: [d.accentInk, d.accent] });
      const bandTop = Math.min(h - pad, safe.y + safe.h) - b.h - 2 * pad * 0.8;
      ctx.fillStyle = d.accent;
      ctx.fillRect(0, bandTop, w, h - bandTop);
      b.paint(area.x, bandTop + pad * 0.8);
      if (hasHandle) {
        ctx.font = cssFont(d.bodyFont, 700, handleSize);
        const tw = Math.min(area.w, ctx.measureText(d.handle.trim()).width + 36 * u);
        ctx.fillStyle = d.accent;
        ctx.beginPath();
        ctx.roundRect(area.x, area.y, tw, handleSize + 24 * u, (handleSize + 24 * u) / 2);
        ctx.fill();
        drawHandle(area.x + 18 * u, area.y + 12 * u, "left", d.accentInk, tw - 36 * u);
      }
      return;
    }

    case "quote": {
      const cx = area.x + area.w / 2;
      const markSize = 180 * u;
      const attributed = { ...d, subtext: d.subtext.trim() ? `— ${d.subtext.trim()}` : "" };
      const b = buildBlock(ctx, attributed, u, { ...base, maxW: area.w, maxH: area.h - handleRoom - markSize * 0.55, align: "center", headMax: 72 * u, headLines: 6, headWeight: 600, italic: true, lineHeight: 1.25, stroke, showCta: false, showEyebrow: false, subLines: 1 });
      const total = markSize * 0.55 + b.h;
      const y = area.y + Math.max(0, (area.h - handleRoom - total) / 2);
      ctx.font = `900 ${Math.round(markSize)}px Georgia, 'Times New Roman', serif`;
      ctx.fillStyle = d.accent;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText("“", cx, y);
      b.paint(cx, y + markSize * 0.55);
      drawHandle(cx, area.y + area.h - handleSize, "center", d.fg);
      return;
    }

    case "card":
    case "review": {
      const review = d.layout === "review";
      const ip = 60 * u;
      const shadow = 18 * u;
      const cardW = Math.min(area.w - shadow, 940 * u);
      const starsH = review ? 54 * u : 0;
      const b = buildBlock(ctx, review && d.subtext.trim() ? { ...d, subtext: `— ${d.subtext.trim()}` } : d, u, {
        ...base,
        maxW: cardW - 2 * ip,
        maxH: area.h - handleRoom - 2 * ip - shadow - starsH,
        align: review ? "left" : "center",
        headMax: (review ? 60 : 78) * u,
        headLines: review ? 7 : 5,
        headWeight: review ? 600 : 800,
        italic: review,
        lineHeight: review ? 1.3 : undefined,
        quoteMarks: review,
        color: d.panelInk,
        showEyebrow: !review,
        showCta: !review,
        subLines: review ? 2 : 3,
      });
      const cardH = b.h + 2 * ip + starsH;
      const cx = area.x + (area.w - shadow) / 2;
      const x0 = cx - cardW / 2;
      const y0 = area.y + Math.max(0, (area.h - handleRoom - cardH - shadow) / 2);
      ctx.fillStyle = d.accent;
      ctx.beginPath();
      ctx.roundRect(x0 + shadow, y0 + shadow, cardW, cardH, 34 * u);
      ctx.fill();
      ctx.fillStyle = d.panel;
      ctx.beginPath();
      ctx.roundRect(x0, y0, cardW, cardH, 34 * u);
      ctx.fill();
      if (review) {
        ctx.fillStyle = d.accent;
        for (let i = 0; i < 5; i += 1) {
          starPath(ctx, x0 + ip + 20 * u + i * 48 * u, y0 + ip + 18 * u, 20 * u, 8.5 * u, 5);
          ctx.fill();
        }
        b.paint(x0 + ip, y0 + ip + starsH);
      } else b.paint(cx, y0 + ip);
      drawHandle(area.x + area.w / 2, area.y + area.h - handleSize, "center", d.fg);
      return;
    }

    case "split": {
      const wideSplit = w > h * 1.15;
      const block: Rect = wideSplit ? { x: 0, y: 0, w: w * 0.42, h } : { x: 0, y: 0, w, h: h * 0.42 };
      ctx.fillStyle = d.accent;
      ctx.fillRect(block.x, block.y, block.w, block.h);
      drawPattern(ctx, "dots", block, d.accentInk, d.accentInk, 0.7, 3);
      // Label inside the block, clipped to the safe area.
      const lx0 = Math.max(block.x, area.x);
      const ly0 = Math.max(block.y, area.y);
      const lx1 = Math.min(block.x + block.w - pad, area.x + area.w);
      const ly1 = Math.min(block.y + block.h - pad * 0.6, area.y + area.h);
      const lab = fitLines(ctx, d.badge, d.font, 900, lx1 - lx0, ly1 - ly0, 170 * u, 1.02);
      if (lab.lines.length) {
        ctx.font = cssFont(d.font, 900, lab.size);
        const lh = lab.size * 1.02;
        const ty = wideSplit ? ly0 + (ly1 - ly0 - lab.lines.length * lh) / 2 : ly1 - lab.lines.length * lh;
        paintLines(ctx, lab.lines, lx0, ty, lh, lab.size, d.accentInk, "left");
      }
      const rest: Rect = wideSplit
        ? { x: Math.max(area.x, block.w + pad), y: area.y, w: area.x + area.w - Math.max(area.x, block.w + pad), h: area.h }
        : { x: area.x, y: Math.max(area.y, block.h + pad * 0.8), w: area.w, h: area.y + area.h - Math.max(area.y, block.h + pad * 0.8) };
      const b = buildBlock(ctx, d, u, { ...base, maxW: rest.w, maxH: rest.h - handleRoom, align: "left", headMax: 88 * u, headLines: 4, headWeight: 800, stroke });
      b.paint(rest.x, rest.y + Math.max(0, (rest.h - handleRoom - b.h) / 2));
      drawHandle(rest.x, rest.y + rest.h - handleSize, "left", d.fg, rest.w);
      return;
    }

    case "badge": {
      const R = Math.min(area.w, area.h) * (wide ? 0.34 : 0.21);
      const cx = area.x + area.w - R;
      const cy = area.y + R;
      ctx.fillStyle = d.accent;
      starPath(ctx, cx, cy, R, R * 0.86, 18, 0);
      ctx.fill();
      ctx.strokeStyle = d.accentInk;
      ctx.lineWidth = 3 * u;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.74, 0, Math.PI * 2);
      ctx.stroke();
      const lab = fitLines(ctx, d.badge, d.font, 900, R * 1.2, R * 1.05, 150 * u, 1.0);
      if (lab.lines.length) {
        ctx.font = cssFont(d.font, 900, lab.size);
        paintLines(ctx, lab.lines, cx, cy - (lab.lines.length * lab.size) / 2, lab.size, lab.size, d.accentInk, "center");
      }
      const rest: Rect = wide ? { x: area.x, y: area.y, w: area.w - 2 * R - 40 * u, h: area.h } : { x: area.x, y: area.y + 2 * R + 30 * u, w: area.w, h: area.h - 2 * R - 30 * u };
      const b = buildBlock(ctx, d, u, { ...base, maxW: rest.w, maxH: rest.h - handleRoom, align: "left", headMax: 100 * u, headLines: 4, headWeight: 900, stroke });
      b.paint(rest.x, rest.y + Math.max(0, (rest.h - handleRoom - b.h) / 2));
      drawHandle(rest.x, area.y + area.h - handleSize, "left", d.fg, rest.w);
      return;
    }

    case "frame": {
      const m = pad * 0.45;
      ctx.strokeStyle = d.accent;
      ctx.lineWidth = 5 * u;
      ctx.strokeRect(safe.x + m, safe.y + m, safe.w - 2 * m, safe.h - 2 * m);
      ctx.lineWidth = 2 * u;
      ctx.strokeRect(safe.x + m + 14 * u, safe.y + m + 14 * u, safe.w - 2 * m - 28 * u, safe.h - 2 * m - 28 * u);
      const inner: Rect = { x: area.x + 30 * u, y: area.y + 30 * u, w: area.w - 60 * u, h: area.h - 60 * u };
      const b = buildBlock(ctx, d, u, { ...base, maxW: inner.w, maxH: inner.h - handleRoom, align: "center", headMax: 92 * u, headLines: 5, headWeight: 600, eyebrowPill: false, showCta: false, lineHeight: 1.12, stroke });
      const y = inner.y + Math.max(0, (inner.h - handleRoom - b.h) / 2);
      b.paint(inner.x + inner.w / 2, y);
      // Small divider under the eyebrow.
      if (d.eyebrow.trim() && b.headTop) {
        ctx.fillStyle = d.accent;
        ctx.fillRect(inner.x + inner.w / 2 - 40 * u, y + b.headTop - 18 * u, 80 * u, 3 * u);
      }
      drawHandle(inner.x + inner.w / 2, inner.y + inner.h - handleSize, "center", d.fg, inner.w);
      return;
    }

    case "event": {
      const parts = d.badge.split("\n").map((s) => s.trim()).filter(Boolean);
      const small = parts.length > 1 ? parts[0] : "";
      const big = parts.length > 1 ? parts.slice(1).join(" ") : (parts[0] ?? "");
      let tileW = 0;
      let tileH = 0;
      let bigSize = 0;
      const smallSize = 30 * u;
      if (big) {
        const maxTileW = wide ? area.w * 0.36 : area.w * 0.7;
        bigSize = fitLines(ctx, big, d.font, 900, maxTileW - 60 * u, (wide ? area.h * 0.5 : area.h * 0.22) - (small ? smallSize * 1.6 : 0) - 40 * u, 120 * u).size;
        ctx.font = cssFont(d.font, 900, bigSize);
        const bw = ctx.measureText(big).width;
        ctx.font = cssFont(d.bodyFont, 800, smallSize);
        const sw = small ? ctx.measureText(small.toUpperCase()).width : 0;
        tileW = Math.max(bw, sw) + 60 * u;
        tileH = bigSize + (small ? smallSize * 1.6 : 0) + 44 * u;
      }
      const drawTile = (x: number, y: number) => {
        if (!big) return;
        ctx.fillStyle = d.accent;
        ctx.beginPath();
        ctx.roundRect(x, y, tileW, tileH, 24 * u);
        ctx.fill();
        let ty = y + 22 * u;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillStyle = d.accentInk;
        if (small) {
          ctx.font = cssFont(d.bodyFont, 800, smallSize);
          ctx.fillText(small.toUpperCase(), x + tileW / 2, ty);
          ty += smallSize * 1.6;
        }
        ctx.font = cssFont(d.font, 900, bigSize);
        ctx.fillText(big, x + tileW / 2, ty);
      };
      if (wide) {
        const rest: Rect = { x: area.x + tileW + (tileW ? 50 * u : 0), y: area.y, w: area.w - tileW - (tileW ? 50 * u : 0), h: area.h };
        drawTile(area.x, area.y + (area.h - handleRoom - tileH) / 2);
        const b = buildBlock(ctx, d, u, { ...base, maxW: rest.w, maxH: rest.h - handleRoom, align: "left", headMax: 96 * u, headLines: 4, headWeight: 800, stroke });
        b.paint(rest.x, rest.y + Math.max(0, (rest.h - handleRoom - b.h) / 2));
      } else {
        const gap = tileH ? 44 * u : 0;
        const b = buildBlock(ctx, d, u, { ...base, maxW: area.w, maxH: area.h - handleRoom - tileH - gap, align: "left", headMax: 96 * u, headLines: 4, headWeight: 800, stroke });
        const y = area.y + Math.max(0, (area.h - handleRoom - tileH - gap - b.h) / 2);
        drawTile(area.x, y);
        b.paint(area.x, y + tileH + gap);
      }
      drawHandle(area.x, area.y + area.h - handleSize, "left", d.fg);
      return;
    }

    case "list": {
      const b = buildBlock(ctx, d, u, { ...base, maxW: area.w, maxH: area.h - handleRoom, align: "left", headMax: 84 * u, headLines: 3, headWeight: 800, list: true, showCta: false, stroke });
      b.paint(area.x, area.y + Math.max(0, (area.h - handleRoom - b.h) / 2));
      drawHandle(area.x, area.y + area.h - handleSize, "left", d.fg);
      return;
    }

    case "thumbnail": {
      const sticker = d.badge.trim();
      const R = Math.min(area.w, area.h) * (wide ? 0.2 : 0.16);
      const textRect: Rect = wide ? { x: area.x, y: area.y, w: area.w - (sticker ? 2 * R + 30 * u : 0), h: area.h } : { x: area.x, y: area.y + (sticker ? 2 * R + 20 * u : 0), w: area.w, h: area.h - (sticker ? 2 * R + 20 * u : 0) };
      const b = buildBlock(ctx, d, u, { ...base, maxW: textRect.w, maxH: textRect.h - handleRoom, align: "left", headMax: 150 * u, headLines: 3, headWeight: 900, stroke: Math.max(stroke, d.outline ? 14 * u : 0), lineHeight: 1.02, showCta: false, subLines: 2 });
      b.paint(textRect.x, textRect.y + Math.max(0, (textRect.h - handleRoom - b.h) / 2));
      if (sticker) {
        const cx = area.x + area.w - R;
        const cy = area.y + R;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-0.14);
        ctx.fillStyle = d.accentInk;
        ctx.beginPath();
        ctx.roundRect(-R - 8 * u, -R * 0.62 - 8 * u, 2 * R + 16 * u, R * 1.24 + 16 * u, 22 * u);
        ctx.fill();
        ctx.fillStyle = d.accent;
        ctx.beginPath();
        ctx.roundRect(-R, -R * 0.62, 2 * R, R * 1.24, 18 * u);
        ctx.fill();
        const lab = fitLines(ctx, sticker, d.font, 900, R * 1.7, R * 1.0, 110 * u);
        ctx.font = cssFont(d.font, 900, lab.size);
        paintLines(ctx, lab.lines, 0, -(lab.lines.length * lab.size) / 2, lab.size, lab.size, d.accentInk, "center");
        ctx.restore();
      }
      drawHandle(area.x, area.y + area.h - handleSize, "left", d.fg);
      return;
    }

    case "stat": {
      const num = d.badge.trim();
      const numFit = num ? fitLines(ctx, num, d.font, 900, area.w, area.h * 0.36, 260 * u, 1.0) : { lines: [], size: 0 };
      const numH = numFit.lines.length ? numFit.lines.length * numFit.size + 36 * u : 0;
      const b = buildBlock(ctx, d, u, { ...base, maxW: area.w, maxH: area.h - handleRoom - numH - 30 * u, align: "left", headMax: 64 * u, headLines: 3, headWeight: 700, stroke });
      const total = numH + b.h + (num ? 30 * u : 0);
      let y = area.y + Math.max(0, (area.h - handleRoom - total) / 2);
      // Eyebrow first, then the number, then the rest of the block (painted without its eyebrow).
      if (num) {
        if (d.eyebrow.trim()) {
          const eb = buildBlock(ctx, { ...d, headline: "", subtext: "", cta: "" }, u, { ...base, maxW: area.w, maxH: 200 * u, align: "left", headMax: 40 * u, headLines: 1, headWeight: 700 });
          eb.paint(area.x, y);
          y += eb.h + 22 * u;
        }
        ctx.font = cssFont(d.font, 900, numFit.size);
        paintLines(ctx, numFit.lines, area.x, y, numFit.size, numFit.size, d.fg, "left", stroke);
        y += numFit.lines.length * numFit.size + 14 * u;
        ctx.fillStyle = d.accent;
        ctx.fillRect(area.x, y, Math.min(area.w, 180 * u), 12 * u);
        y += 52 * u;
        buildBlock(ctx, { ...d, eyebrow: "" }, u, { ...base, maxW: area.w, maxH: area.y + area.h - handleRoom - y, align: "left", headMax: 64 * u, headLines: 3, headWeight: 700, stroke }).paint(area.x, y);
      } else b.paint(area.x, y);
      drawHandle(area.x, area.y + area.h - handleSize, "left", d.fg);
      return;
    }

    case "left": {
      const maxW = area.w * (w > h * 1.3 ? 0.72 : 1) - 22 * u;
      const b = buildBlock(ctx, d, u, { ...base, maxW, maxH: area.h - handleRoom, align: "left", headMax: 120 * u, headLines: 4, headWeight: 900, stroke });
      const y = area.y + Math.max(0, (area.h - handleRoom - b.h) / 2);
      if (b.headH) {
        ctx.fillStyle = d.accent;
        ctx.fillRect(area.x, y + b.headTop + b.size * 0.08, 10 * u, b.headH - b.size * 0.16);
      }
      b.paint(area.x + 26 * u, y);
      drawHandle(area.x, area.y + area.h - handleSize, "left", d.fg);
      return;
    }

    default: {
      const b = buildBlock(ctx, d, u, { ...base, maxW: area.w, maxH: area.h - handleRoom, align: "center", headMax: 96 * u, headLines: 5, headWeight: 900, stroke });
      b.paint(area.x + area.w / 2, area.y + Math.max(0, (area.h - handleRoom - b.h) / 2));
      drawHandle(area.x + area.w / 2, area.y + area.h - handleSize, "center", d.fg);
    }
  }
}

/** Fonts a design needs before it can be drawn exactly. */
export const postFonts = (d: Pick<PostDesign, "font" | "bodyFont">) => [d.font, d.bodyFont];
