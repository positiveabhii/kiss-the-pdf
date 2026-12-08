// Copied from kissthepdf-web/src/features/tools/social/tpl-visual-meme.ts by scripts/sync-from-web.mjs (source sha256 e1e0130b7ad4).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Drawing for the Meme Generator and its original layouts: classic top and
 * bottom text, caption bars, two- and four-panel comparisons, a social post
 * card, a poster frame, an instant-photo frame, subtitles, a live banner and a
 * sticker. Picture slots without a photo are filled with an original pattern
 * drawn in code, so every layout works with no image at all.
 */

import { fitFontSize, wrapText } from "../design/img-og";
import { captionBarHeight, coverCrop, fitWithin, memeText } from "./image-core";
import { cssFont } from "./tpl-visual-fonts";
import { drawPattern, type Pattern } from "./tpl-visual-patterns";

export type MemeLayout = "classic" | "caption" | "compare" | "stack" | "grid4" | "post" | "poster" | "polaroid" | "subtitle" | "live" | "sticker";

export const MEME_LAYOUTS: { value: MemeLayout; label: string; slots: number }[] = [
  { value: "classic", label: "Top and bottom text", slots: 1 },
  { value: "caption", label: "Caption bar", slots: 1 },
  { value: "compare", label: "Two pictures side by side", slots: 2 },
  { value: "stack", label: "Two rows, picture and text", slots: 2 },
  { value: "grid4", label: "Four panels", slots: 4 },
  { value: "post", label: "Social post card", slots: 1 },
  { value: "poster", label: "Poster with title", slots: 1 },
  { value: "polaroid", label: "Instant photo", slots: 1 },
  { value: "subtitle", label: "Film subtitle", slots: 1 },
  { value: "live", label: "Live banner", slots: 1 },
  { value: "sticker", label: "Sticker caption", slots: 1 },
];
export const MEME_LAYOUT_SET = new Set(MEME_LAYOUTS.map((l) => l.value));
export const slotsFor = (l: MemeLayout) => MEME_LAYOUTS.find((x) => x.value === l)?.slots ?? 1;

export type Meme = {
  layout: MemeLayout;
  top: string;
  bottom: string;
  caption: string;
  /** Panel labels (compare, stack, four panels) or the banner tag (live). */
  labels: string[];
  /** Display name and handle for the post card. */
  name: string;
  handle: string;
  uppercase: boolean;
  fill: string;
  stroke: string;
  strokeScale: number;
  sizeScale: number;
  position: "above" | "below";
  /** Bar, card, frame or sticker colour, and the text on it. */
  bar: string;
  ink: string;
  font: string;
  captionSize: number;
  align: CanvasTextAlign;
  /** What fills a picture slot that has no photo. */
  blankColor: string;
  pattern: Pattern;
  patA: string;
  patB: string;
};

export const IMPACT = "Impact, 'KPT Anton', Anton, 'Haettenschweiler', 'Arial Narrow Bold', 'Arial Black', sans-serif";
export const MAX_SIDE = 2400;

type Img = CanvasImageSource & { naturalWidth: number; naturalHeight: number };
export type MemeSource = { imgs: (Img | null)[]; blankW: number; blankH: number };

type Ctx = CanvasRenderingContext2D;

/** The canvas font for the meme's chosen face; "impact" means the classic meme stack. */
const memeFont = (m: Meme, weight: number, size: number, italic = false) => (m.font === "impact" ? `${Math.round(size)}px ${IMPACT}` : cssFont(m.font, weight, size, italic));

/** A measureAt function for fitFontSize in the meme's font. */
function measurer(ctx: Ctx, m: Meme, weight: number) {
  return (size: number) => {
    ctx.font = memeFont(m, weight, size);
    return (t: string) => ctx.measureText(t).width;
  };
}

/** Size of the main picture area for single-picture layouts. */
function pictureSize(src: MemeSource) {
  const img = src.imgs[0];
  return img ? fitWithin(img.naturalWidth, img.naturalHeight, MAX_SIDE) : { width: src.blankW, height: src.blankH };
}

/** Width used by the multi-panel layouts. */
const panelWidth = (src: MemeSource) => Math.max(600, Math.min(1600, src.imgs[0] ? pictureSize(src).width : src.blankW));

function fillSlot(ctx: Ctx, m: Meme, img: Img | null, x: number, y: number, w: number, h: number, seed: number) {
  if (img) {
    const c = coverCrop(img.naturalWidth, img.naturalHeight, w, h);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, c.x, c.y, c.w, c.h, x, y, w, h);
    return;
  }
  ctx.fillStyle = m.blankColor;
  ctx.fillRect(x, y, w, h);
  // Post cards and live banners use patA for the avatar or tag, so their pattern starts from patB.
  const own = m.layout === "post" || m.layout === "live";
  drawPattern(ctx, m.pattern, { x, y, w, h }, own ? m.patB : m.patA, own ? m.patA : m.patB, 1, seed);
}

/** Classic outlined meme text, fitted to maxW, at the top or bottom of a box. */
function outlined(ctx: Ctx, m: Meme, raw: string, box: { x: number; y: number; w: number; h: number }, where: "top" | "bottom", maxLines = 3, scale = 1) {
  const text = memeText(raw.trim(), m.uppercase);
  if (!text) return;
  const maxW = box.w * 0.92;
  const measureAt = (size: number) => {
    ctx.font = memeFont(m, 800, size);
    return (s: string) => ctx.measureText(s).width;
  };
  const size = Math.round(fitFontSize(text, maxW, maxLines, (Math.min(box.h, box.w * 1.2) / 7) * m.sizeScale * scale, Math.max(12, box.h / 28), measureAt));
  ctx.font = memeFont(m, 800, size);
  const lines = wrapText(text, maxW, (s) => ctx.measureText(s).width, maxLines).lines;
  const lh = size * 1.08;
  const margin = box.h * 0.03;
  const startY = where === "top" ? box.y + margin : box.y + box.h - margin - lines.length * lh;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.lineJoin = "round";
  ctx.miterLimit = 2;
  ctx.lineWidth = Math.max(2, (size / 7) * m.strokeScale);
  ctx.strokeStyle = m.stroke;
  ctx.fillStyle = m.fill;
  lines.forEach((l, i) => {
    if (m.strokeScale > 0) ctx.strokeText(l, box.x + box.w / 2, startY + i * lh);
    ctx.fillText(l, box.x + box.w / 2, startY + i * lh);
  });
}

/** Wrapped plain text in a box; returns lines and line height for measuring. */
function plain(ctx: Ctx, m: Meme, text: string, size: number, maxW: number, weight = 600, maxLines = Infinity, italic = false) {
  ctx.font = memeFont(m, weight, size, italic);
  const lines = text.trim() ? wrapText(text.trim(), maxW, (s) => ctx.measureText(s).width, maxLines).lines : [];
  return { lines, lh: size * 1.28, size };
}

function paint(ctx: Ctx, lines: string[], x: number, y: number, lh: number, size: number, color: string, align: CanvasTextAlign) {
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * lh + (lh - size) / 2));
}

/* ------------------------------------------------------------- Geometry */

type Geo = { width: number; height: number };

function captionLayout(ctx: Ctx, m: Meme, w: number) {
  const size = Math.max(12, (w * m.captionSize) / 100);
  const pad = Math.round(size * 0.9);
  const t = plain(ctx, m, m.caption, size, w - pad * 2);
  return { ...t, pad, bar: captionBarHeight(t.lines.length, size, 1.28, pad) };
}

function postLayout(ctx: Ctx, m: Meme, src: MemeSource) {
  const W = 1080;
  const pad = 56;
  const pic = pictureSize(src);
  const picW = W - pad * 2;
  const picH = Math.round(Math.min(picW * 1.25, (pic.height / pic.width) * picW));
  const t = plain(ctx, m, m.caption, 42 * (m.captionSize / 5), picW, 500);
  const head = 96;
  const textH = t.lines.length ? t.lines.length * t.lh + 28 : 0;
  return { W, pad, picW, picH, t, head, textH, H: pad + head + 24 + textH + picH + pad };
}

function posterLayout(ctx: Ctx, m: Meme, src: MemeSource) {
  const pic = pictureSize(src);
  const W = pic.width;
  const margin = Math.round(W * 0.08);
  const inner = W - margin * 2;
  const picH = Math.round((pic.height / pic.width) * inner);
  const titleSize = Math.max(16, W * 0.075 * m.sizeScale);
  const subSize = Math.max(12, W * 0.032 * m.sizeScale);
  const title = plain(ctx, m, m.uppercase ? m.top.toUpperCase() : m.top, titleSize, inner, 600, 2);
  const sub = plain(ctx, m, m.bottom, subSize, inner, 400, 3);
  const textH = margin * 0.7 + title.lines.length * titleSize * 1.15 + (sub.lines.length ? subSize * 0.8 + sub.lines.length * sub.lh : 0) + margin * 0.8;
  return { W, margin, inner, picH, title, sub, titleSize, subSize, H: margin + picH + textH };
}

function polaroidLayout(ctx: Ctx, m: Meme, src: MemeSource) {
  const pic = pictureSize(src);
  const W = pic.width;
  const margin = Math.round(W * 0.06);
  const inner = W - margin * 2;
  const picH = Math.round(Math.min(inner * 1.2, (pic.height / pic.width) * inner));
  const size = Math.max(14, W * 0.065 * m.sizeScale);
  const t = plain(ctx, m, m.caption, size, inner, 600, 2);
  const bottom = Math.max(W * 0.2, t.lines.length * size * 1.15 + margin * 1.4);
  return { W, margin, inner, picH, t, size, H: margin + picH + bottom };
}

/** Output size for the current settings. */
export function memeSize(ctx: Ctx, m: Meme, src: MemeSource): Geo {
  const pic = pictureSize(src);
  switch (m.layout) {
    case "caption":
      return { width: pic.width, height: pic.height + captionLayout(ctx, m, pic.width).bar };
    case "compare": {
      const W = panelWidth(src);
      const title = m.caption.trim() ? captionLayout(ctx, { ...m, captionSize: 4.2 }, W).bar : 0;
      return { width: W, height: title + W / 2 + Math.round(W * 0.09) };
    }
    case "stack": {
      const W = panelWidth(src);
      return { width: W, height: Math.round(W * 0.5) * 2 };
    }
    case "grid4": {
      const W = panelWidth(src);
      const title = m.caption.trim() ? captionLayout(ctx, { ...m, captionSize: 4.2 }, W).bar : 0;
      return { width: W, height: title + W };
    }
    case "post": {
      const p = postLayout(ctx, m, src);
      return { width: p.W, height: p.H };
    }
    case "poster": {
      const p = posterLayout(ctx, m, src);
      return { width: p.W, height: Math.round(p.H) };
    }
    case "polaroid": {
      const p = polaroidLayout(ctx, m, src);
      return { width: p.W, height: Math.round(p.H) };
    }
    default:
      return pic;
  }
}

/* -------------------------------------------------------------- Drawing */

export function drawMeme(ctx: Ctx, m: Meme, src: MemeSource) {
  const pic = pictureSize(src);
  const size = memeSize(ctx, m, src);
  const W = size.width;
  const H = size.height;
  ctx.clearRect(0, 0, W, H);
  const img0 = src.imgs[0] ?? null;

  switch (m.layout) {
    case "caption": {
      const c = captionLayout(ctx, m, W);
      const imgY = m.position === "above" ? c.bar : 0;
      fillSlot(ctx, m, img0, 0, imgY, W, pic.height, 1);
      if (!c.bar) return;
      const barY = m.position === "above" ? 0 : pic.height;
      ctx.fillStyle = m.bar;
      ctx.fillRect(0, barY, W, c.bar);
      ctx.font = memeFont(m, 600, c.size);
      const x = m.align === "center" ? W / 2 : m.align === "right" ? W - c.pad : c.pad;
      paint(ctx, c.lines, x, barY + c.pad, c.lh, c.size, m.ink, m.align);
      return;
    }

    case "compare":
    case "grid4": {
      const title = m.caption.trim() ? captionLayout(ctx, { ...m, captionSize: 4.2 }, W) : null;
      let y0 = 0;
      if (title) {
        ctx.fillStyle = m.bar;
        ctx.fillRect(0, 0, W, title.bar);
        ctx.font = memeFont(m, 700, title.size);
        paint(ctx, title.lines, W / 2, title.pad, title.lh, title.size, m.ink, "center");
        y0 = title.bar;
      }
      const gap = Math.max(4, Math.round(W * 0.008));
      if (m.layout === "compare") {
        const cell = (W - gap) / 2;
        const labelH = Math.round(W * 0.09);
        ctx.fillStyle = m.bar;
        ctx.fillRect(0, y0, W, H - y0);
        for (let i = 0; i < 2; i += 1) {
          const x = i * (cell + gap);
          fillSlot(ctx, m, src.imgs[i] ?? null, x, y0, cell, W / 2, i + 1);
          const label = (m.labels[i] ?? "").trim();
          if (!label) continue;
          const fs = fitFontSize(m.uppercase ? label.toUpperCase() : label, cell * 0.86, 1, labelH * 0.55, 12, measurer(ctx, m, 800));
          ctx.font = memeFont(m, 800, fs);
          paint(ctx, [m.uppercase ? label.toUpperCase() : label], x + cell / 2, y0 + W / 2 + (labelH - fs * 1.28) / 2, fs * 1.28, fs, m.ink, "center");
        }
      } else {
        const cell = (W - gap) / 2;
        ctx.fillStyle = m.bar;
        ctx.fillRect(0, y0, W, H - y0);
        for (let i = 0; i < 4; i += 1) {
          const x = (i % 2) * (cell + gap);
          const y = y0 + Math.floor(i / 2) * (cell + gap);
          fillSlot(ctx, m, src.imgs[i] ?? null, x, y, cell, cell, i + 1);
          outlined(ctx, m, m.labels[i] ?? "", { x, y, w: cell, h: cell }, "bottom", 2, 1.1);
        }
      }
      return;
    }

    case "stack": {
      const rowH = Math.round(W * 0.5);
      for (let i = 0; i < 2; i += 1) {
        const y = i * rowH;
        fillSlot(ctx, m, src.imgs[i] ?? null, 0, y, W / 2, rowH, i + 1);
        ctx.fillStyle = m.bar;
        ctx.fillRect(W / 2, y, W / 2, rowH);
        const label = (m.labels[i] ?? "").trim();
        if (!label) continue;
        const pad = W * 0.04;
        const text = m.uppercase ? label.toUpperCase() : label;
        const fs = fitFontSize(text, W / 2 - pad * 2, 5, W * 0.06 * m.sizeScale, 12, measurer(ctx, m, 700));
        const t = plain(ctx, m, text, fs, W / 2 - pad * 2, 700, 5);
        paint(ctx, t.lines, W / 2 + pad, y + (rowH - t.lines.length * t.lh) / 2, t.lh, fs, m.ink, "left");
      }
      ctx.fillStyle = m.ink;
      ctx.globalAlpha = 0.25;
      ctx.fillRect(0, rowH - 1, W, 2);
      ctx.globalAlpha = 1;
      return;
    }

    case "post": {
      const p = postLayout(ctx, m, src);
      ctx.fillStyle = m.bar;
      ctx.fillRect(0, 0, W, H);
      const ax = p.pad + 44;
      const ay = p.pad + 44;
      ctx.fillStyle = m.patA;
      ctx.beginPath();
      ctx.arc(ax, ay, 44, 0, Math.PI * 2);
      ctx.fill();
      const initial = (m.name.trim()[0] ?? "?").toUpperCase();
      ctx.font = cssFont("inter", 800, 40);
      paint(ctx, [initial], ax, ay - 26, 52, 40, m.bar, "center");
      ctx.font = cssFont("inter", 800, 36);
      paint(ctx, [m.name.trim() || "Your Name"], p.pad + 112, p.pad + 6, 44, 36, m.ink, "left");
      ctx.globalAlpha = 0.72;
      ctx.font = cssFont("inter", 500, 30);
      paint(ctx, [m.handle.trim() || "@yourname"], p.pad + 112, p.pad + 52, 38, 30, m.ink, "left");
      ctx.globalAlpha = 1;
      let y = p.pad + p.head + 24;
      if (p.t.lines.length) {
        ctx.font = memeFont(m, 500, p.t.size);
        paint(ctx, p.t.lines, p.pad, y, p.t.lh, p.t.size, m.ink, "left");
        y += p.textH;
      }
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(p.pad, y, p.picW, p.picH, 28);
      ctx.clip();
      fillSlot(ctx, m, img0, p.pad, y, p.picW, p.picH, 1);
      ctx.restore();
      return;
    }

    case "poster": {
      const p = posterLayout(ctx, m, src);
      ctx.fillStyle = m.bar;
      ctx.fillRect(0, 0, W, H);
      fillSlot(ctx, m, img0, p.margin, p.margin, p.inner, p.picH, 1);
      ctx.strokeStyle = m.ink;
      ctx.lineWidth = Math.max(2, W * 0.004);
      const o = Math.max(4, W * 0.01);
      ctx.strokeRect(p.margin - o, p.margin - o, p.inner + 2 * o, p.picH + 2 * o);
      let y = p.margin + p.picH + p.margin * 0.7;
      ctx.font = memeFont(m, 600, p.titleSize);
      paint(ctx, p.title.lines, W / 2, y, p.titleSize * 1.15, p.titleSize, m.ink, "center");
      y += p.title.lines.length * p.titleSize * 1.15 + p.subSize * 0.8;
      ctx.font = memeFont(m, 400, p.subSize);
      paint(ctx, p.sub.lines, W / 2, y, p.sub.lh, p.subSize, m.ink, "center");
      return;
    }

    case "polaroid": {
      const p = polaroidLayout(ctx, m, src);
      ctx.fillStyle = m.bar;
      ctx.fillRect(0, 0, W, H);
      fillSlot(ctx, m, img0, p.margin, p.margin, p.inner, p.picH, 1);
      ctx.font = memeFont(m, 600, p.size);
      const y = p.margin + p.picH + (H - p.margin - p.picH - p.t.lines.length * p.size * 1.15) / 2;
      paint(ctx, p.t.lines, W / 2, y, p.size * 1.15, p.size, m.ink, "center");
      return;
    }

    case "subtitle": {
      fillSlot(ctx, m, img0, 0, 0, W, H, 1);
      const size = Math.max(14, (W * m.captionSize) / 100);
      const t = plain(ctx, m, m.caption, size, W * 0.86, 600, 3);
      const y = H - H * 0.07 - t.lines.length * t.lh;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.lineJoin = "round";
      ctx.lineWidth = Math.max(2, size * 0.16 * m.strokeScale);
      ctx.strokeStyle = m.stroke;
      ctx.font = memeFont(m, 600, size);
      t.lines.forEach((l, i) => {
        if (m.strokeScale > 0) ctx.strokeText(l, W / 2, y + i * t.lh);
        ctx.fillStyle = m.fill;
        ctx.fillText(l, W / 2, y + i * t.lh);
      });
      return;
    }

    case "live": {
      fillSlot(ctx, m, img0, 0, 0, W, H, 1);
      const size = Math.max(14, (W * m.captionSize) / 100);
      const pad = size * 0.7;
      const t = plain(ctx, m, m.caption, size, W * 0.84 - pad * 2, 700, 2);
      const barH = t.lines.length * t.lh + pad * 1.4;
      const barY = H - H * 0.08 - barH;
      const x0 = W * 0.05;
      const tag = (m.labels[0] ?? "").trim().toUpperCase();
      if (tag) {
        const ts = size * 0.72;
        ctx.font = cssFont("inter", 800, ts);
        const tw = ctx.measureText(tag).width + ts * 1.4;
        ctx.fillStyle = m.patA;
        ctx.fillRect(x0, barY - ts * 1.7, tw, ts * 1.7);
        paint(ctx, [tag], x0 + tw / 2, barY - ts * 1.7 + ts * 0.35, ts, ts, m.fill, "center");
      }
      if (t.lines.length) {
        ctx.fillStyle = m.bar;
        ctx.fillRect(x0, barY, W * 0.9, barH);
        ctx.fillStyle = m.patA;
        ctx.fillRect(x0, barY, Math.max(4, size * 0.22), barH);
        ctx.font = memeFont(m, 700, size);
        paint(ctx, t.lines, x0 + pad + size * 0.3, barY + pad * 0.7, t.lh, size, m.ink, "left");
      }
      return;
    }

    case "sticker": {
      fillSlot(ctx, m, img0, 0, 0, W, H, 1);
      const size = Math.max(14, (W * m.captionSize) / 100);
      const t = plain(ctx, m, m.uppercase ? m.caption.toUpperCase() : m.caption, size, W * 0.62, 800, 3);
      if (!t.lines.length) return;
      ctx.font = memeFont(m, 800, size);
      const tw = Math.max(...t.lines.map((l) => ctx.measureText(l).width));
      const pad = size * 0.6;
      const bw = tw + pad * 2;
      const bh = t.lines.length * t.lh + pad * 1.4;
      ctx.save();
      ctx.translate(W * 0.06 + bw / 2, H - H * 0.08 - bh / 2);
      ctx.rotate(-0.05);
      ctx.fillStyle = m.stroke;
      ctx.beginPath();
      ctx.roundRect(-bw / 2 - size * 0.18, -bh / 2 - size * 0.18, bw + size * 0.36, bh + size * 0.36, size * 0.6);
      ctx.fill();
      ctx.fillStyle = m.bar;
      ctx.beginPath();
      ctx.roundRect(-bw / 2, -bh / 2, bw, bh, size * 0.5);
      ctx.fill();
      paint(ctx, t.lines, 0, -bh / 2 + pad * 0.7, t.lh, size, m.ink, "center");
      ctx.restore();
      return;
    }

    default: {
      fillSlot(ctx, m, img0, 0, 0, W, H, 1);
      outlined(ctx, m, m.top, { x: 0, y: 0, w: W, h: H }, "top");
      outlined(ctx, m, m.bottom, { x: 0, y: 0, w: W, h: H }, "bottom");
    }
  }
}

/** Fonts a meme needs before it can be drawn exactly. */
export const memeFonts = (m: Pick<Meme, "font">) => [m.font === "impact" ? "anton" : m.font, "inter"];
