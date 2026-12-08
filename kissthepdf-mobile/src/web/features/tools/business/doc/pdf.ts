// Copied from kissthepdf-web/src/features/tools/business/doc/pdf.ts by scripts/sync-from-web.mjs (source sha256 6643d19c666d).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import type { PDFFont, PDFImage, PDFPage, RGB } from "@cantoo/pdf-lib";
import { amountToWords } from "../words/words";
import { KINDS, round2, stateName, type DocData, type Totals } from "./model";
import { EXTRA_FIELDS, getTemplate, templateFields, type FontSet, type TemplateStyle } from "./templates";

/**
 * Lays out a business document as a real PDF with pdf-lib. The same bytes
 * drive the on-screen preview (rendered with pdf.js), the download and
 * printing, so what you see is exactly what you send.
 *
 * One engine draws every template: the template's style (templates.ts)
 * picks the header layout, fonts, table, totals, party blocks and footer.
 * Thermal templates take a separate path that prints a continuous roll.
 */

/** Reads a font file by its public path ("/fonts/…"). Tests pass one that reads from disk. */
export type FontLoader = (path: string) => Promise<ArrayBuffer | Uint8Array>;

const FONT_FILES: Record<FontSet, [string, string]> = {
  noto: ["/fonts/NotoSans-Regular.ttf", "/fonts/NotoSans-Bold.ttf"],
  serif: ["/fonts/library/source-serif-4/SourceSerif4-Regular.ttf", "/fonts/library/source-serif-4/SourceSerif4-Bold.ttf"],
  garamond: ["/fonts/library/eb-garamond/EBGaramond-Regular.ttf", "/fonts/library/eb-garamond/EBGaramond-Bold.ttf"],
  mono: ["/fonts/library/source-code-pro/SourceCodePro-Regular.ttf", "/fonts/library/source-code-pro/SourceCodePro-Bold.ttf"],
  geo: ["/fonts/library/montserrat/Montserrat-Regular.ttf", "/fonts/library/montserrat/Montserrat-Bold.ttf"],
  rounded: ["/fonts/library/nunito/Nunito-Regular.ttf", "/fonts/library/nunito/Nunito-Bold.ttf"],
  dm: ["/fonts/library/dm-sans/DMSans-Regular.ttf", "/fonts/library/dm-sans/DMSans-Bold.ttf"],
  display: ["/fonts/library/playfair-display/PlayfairDisplay-Regular.ttf", "/fonts/library/playfair-display/PlayfairDisplay-Bold.ttf"],
};

const fontCache: Record<string, Promise<ArrayBuffer>> = {};
const fetchFont: FontLoader = (path) => {
  fontCache[path] ??= fetch(path).then((r) => {
    if (!r.ok) throw new Error("Couldn't load the PDF font. Check your connection and try again.");
    return r.arrayBuffer();
  });
  return fontCache[path];
};

/** Number formatting for the PDF: the visitor's style when it uses Latin digits, Indian grouping for INR. */
function numberLocale(currency: string): string {
  if (currency === "INR") return "en-IN";
  const l = typeof navigator !== "undefined" ? navigator.language : "en-US";
  try {
    return new Intl.NumberFormat(l).resolvedOptions().numberingSystem === "latn" ? l : "en-US";
  } catch {
    return "en-US";
  }
}

export function docMoney(v: number, currency: string, symbol = true): string {
  const loc = numberLocale(currency);
  try {
    return new Intl.NumberFormat(loc, symbol ? { style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 2 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v);
  } catch {
    return `${symbol ? `${currency} ` : ""}${v.toFixed(2)}`;
  }
}

export function currencySymbol(currency: string): string {
  try {
    return new Intl.NumberFormat(numberLocale(currency), { style: "currency", currency }).formatToParts(0).find((p) => p.type === "currency")?.value ?? currency;
  } catch {
    return currency;
  }
}

function docNum(v: number, currency: string): string {
  return new Intl.NumberFormat(numberLocale(currency), { maximumFractionDigits: 3 }).format(v);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "2026-12-02" → "2 Dec 2026" (unambiguous in every country). */
export function docDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}`;
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  if (Number.isNaN(n)) return [0.36, 0.24, 0.96];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/** Page size in points: A4, Letter or a thermal roll (height grows with the content). */
export function pageWidth(d: DocData): number {
  const s = getTemplate(d.template, d.kind).style;
  return s.roll ? (s.roll * 72) / 25.4 : d.pageSize === "Letter" ? 612 : 595.28;
}

/** GST amounts per HSN/SAC and rate (for the HSN-wise summary). */
export function hsnGroups(d: DocData, t: Totals): { code: string; rate: number; taxable: number; tax: number }[] {
  const map = new Map<string, { code: string; rate: number; taxable: number; tax: number }>();
  d.items.forEach((it, i) => {
    const rate = Math.max(0, Number.isFinite(it.taxPct) ? it.taxPct : 0);
    const code = it.code.trim() || "-";
    const key = `${code}|${rate}`;
    const g = map.get(key) ?? { code, rate, taxable: 0, tax: 0 };
    g.taxable = round2(g.taxable + t.lines[i].taxable);
    g.tax = round2(g.tax + t.lines[i].tax);
    map.set(key, g);
  });
  return [...map.values()];
}

export type RenderResult = { bytes: Uint8Array; pages: number; missing: string[] };

type Col = { key: string; label: string; w: number; align: "left" | "right" | "center"; cell: (i: number) => string; flex?: boolean };

export async function renderDocument(d: DocData, t: Totals, load: FontLoader = fetchFont): Promise<RenderResult> {
  const tpl = getTemplate(d.template, d.kind);
  const S: TemplateStyle = tpl.style;
  const bodySet = S.font;
  const titleSet = S.title ?? S.font;
  const sets = [...new Set<FontSet>(["noto", bodySet, titleSet])];
  const [{ PDFDocument, rgb, degrees, BlendMode, LineCapStyle }, fontkit, ...files] = await Promise.all([
    import("@cantoo/pdf-lib"),
    import("@pdf-lib/fontkit").then((m) => m.default),
    ...sets.flatMap((s) => FONT_FILES[s].map((p) => load(p))),
  ]);
  const cfg = KINDS[d.kind];
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  // Full fonts, not subsets: pdf-lib's subsetting drops glyphs in Apple's PDF renderer (Preview, iOS Mail).
  const embedded: Partial<Record<FontSet, [PDFFont, PDFFont]>> = {};
  for (let i = 0; i < sets.length; i++) {
    embedded[sets[i]] = [await doc.embedFont(files[i * 2] as ArrayBuffer, { subset: false }), await doc.embedFont(files[i * 2 + 1] as ArrayBuffer, { subset: false })];
  }
  const [NR, NB] = embedded.noto!;
  const [R, B] = embedded[bodySet]!;
  const TF = embedded[titleSet]![S.titleWeight === "regular" ? 0 : 1];
  const glyphSets = new Map<PDFFont, Set<number>>();
  for (const pair of Object.values(embedded)) for (const f of pair!) glyphSets.set(f, new Set(f.getCharacterSet()));
  const notoGlyphs = glyphSets.get(NR)!;
  const missing = new Set<string>();

  doc.setTitle(`${d.title} ${d.number}`.trim());
  doc.setCreator("KissThePDF");
  doc.setProducer("KissThePDF (pdf-lib)");
  if (d.from.name) doc.setAuthor(d.from.name);

  const [ar, ag, ab] = hexToRgb(d.accent);
  const accent = rgb(ar, ag, ab);
  const tint = (k: number) => rgb(1 - (1 - ar) * k, 1 - (1 - ag) * k, 1 - (1 - ab) * k);
  const soft = tint(0.1);
  const ink = rgb(0.11, 0.11, 0.13);
  const body = rgb(0.25, 0.25, 0.28);
  const muted = rgb(0.42, 0.43, 0.47);
  const hair = rgb(0.84, 0.84, 0.86);
  const zebra = rgb(0.962, 0.962, 0.97);
  const white = rgb(1, 1, 1);
  const night = rgb(0.07, 0.09, 0.15);
  const cur = d.currency;
  const money = (v: number) => docMoney(v, cur);
  const plain = (v: number) => docMoney(v, cur, false);
  const fs = S.size ?? 9;

  /** Normalises whitespace and swaps characters no font can draw for "?" (and remembers them). */
  const clean = (s: string) => {
    let out = "";
    for (const ch of s.replace(/\r/g, "").replace(/\t/g, "    ")) {
      const cp = ch.codePointAt(0)!;
      // Scripts that need shaping (Indic, Arabic, Hebrew, Thai…) can't be laid out correctly by pdf-lib.
      const complex = (cp >= 0x0590 && cp < 0x1000) || (cp >= 0x1780 && cp < 0x18b0) || (cp >= 0x1cd0 && cp < 0x1d00) || (cp >= 0xa8e0 && cp < 0xa900) || cp === 0x200c || cp === 0x200d;
      if (cp <= 32 || (notoGlyphs.has(cp) && !complex)) out += ch;
      else {
        missing.add(ch);
        out += "?";
      }
    }
    return out;
  };
  /** The template font when it has every glyph, else Noto of the same weight. */
  const cover = (f: PDFFont, s: string): PDFFont => {
    const g = glyphSets.get(f);
    if (!g || f === NR || f === NB) return f;
    for (const ch of s) {
      const cp = ch.codePointAt(0)!;
      if (cp > 32 && !g.has(cp)) return f === R && R !== B ? NR : NB;
    }
    return f;
  };
  const width = (s: string, f: PDFFont, size: number) => {
    const str = clean(s);
    return cover(f, str).widthOfTextAtSize(str, size);
  };

  function wrap(text: string, f0: PDFFont, size: number, maxW: number): string[] {
    const src = clean(text);
    const f = cover(f0, src);
    const out: string[] = [];
    for (const para of src.split("\n")) {
      const words = para.split(/ +/);
      let line = "";
      for (let w of words) {
        // Break words longer than the column (URLs, account numbers).
        while (f.widthOfTextAtSize(w, size) > maxW && w.length > 1) {
          let k = w.length - 1;
          while (k > 1 && f.widthOfTextAtSize(w.slice(0, k), size) > maxW) k--;
          if (line) {
            out.push(line);
            line = "";
          }
          out.push(w.slice(0, k));
          w = w.slice(k);
        }
        const tryLine = line ? `${line} ${w}` : w;
        if (f.widthOfTextAtSize(tryLine, size) <= maxW) line = tryLine;
        else {
          out.push(line);
          line = w;
        }
      }
      out.push(line);
    }
    return out;
  }

  const roll = S.roll;
  const [pw, ph] = roll ? [(roll * 72) / 25.4, 14000] : d.pageSize === "Letter" ? [612, 792] : [595.28, 841.89];
  const framed = S.header === "framed";
  const railW = S.header === "rail" ? 30 : 0;
  const MR = roll ? (roll === 80 ? 10 : 7) : framed ? 36 : 40;
  const X = (roll ? MR : framed ? 36 : 40) + railW;
  const W = pw - X - MR;
  const TOP = roll ? MR : framed ? 40 : 40;
  const BOTTOM = 40;

  let page: PDFPage = doc.addPage([pw, ph]);
  let y = ph - TOP;

  type TextOpts = { f?: PDFFont; size?: number; color?: RGB; align?: "left" | "right" | "center"; w?: number; rotate?: number; fit?: boolean };
  function text(p: PDFPage, s: string, x: number, yy: number, o: TextOpts = {}) {
    const str = clean(s);
    if (!str) return;
    const f = cover(o.f ?? R, str);
    let size = o.size ?? fs;
    let tw = f.widthOfTextAtSize(str, size);
    // Numbers in fixed columns shrink a little rather than overflow.
    if (o.fit && o.w && tw > o.w) {
      size = Math.max(size * 0.72, (size * o.w) / tw);
      tw = f.widthOfTextAtSize(str, size);
    }
    const xx = o.align === "right" ? x + (o.w ?? 0) - tw : o.align === "center" ? x + ((o.w ?? 0) - tw) / 2 : x;
    p.drawText(str, { x: xx, y: yy, size, font: f, color: o.color ?? ink, rotate: o.rotate ? degrees(o.rotate) : undefined });
  }
  /** Wrapped paragraph starting at baseline `yy`; returns the height used. */
  function para(s: string, x: number, yy: number, w: number, o: TextOpts & { lh?: number } = {}): number {
    const size = o.size ?? fs;
    const l = o.lh ?? size * 1.38;
    const lines = wrap(s, o.f ?? R, size, w);
    lines.forEach((ln, i) => text(page, ln, x, yy - i * l, o));
    return lines.length * l;
  }
  function paraHeight(s: string, w: number, size = fs, f: PDFFont = R, l = size * 1.38) {
    return wrap(s, f, size, w).length * l;
  }
  const line = (x1: number, y1: number, x2: number, y2: number, thickness = 0.6, color: RGB = hair, dash?: number[]) =>
    page.drawLine({ start: { x: x1, y: y1 }, end: { x: x2, y: y2 }, thickness, color, dashArray: dash, lineCap: dash ? LineCapStyle.Butt : undefined });
  const box = (x: number, yTop: number, w: number, h: number, o: { fill?: RGB; border?: RGB; bw?: number; multiply?: boolean } = {}) =>
    page.drawRectangle({ x, y: yTop - h, width: w, height: h, color: o.fill, borderColor: o.border, borderWidth: o.border ? (o.bw ?? 0.7) : 0, blendMode: o.multiply ? BlendMode.Multiply : undefined });
  function newPage() {
    page = doc.addPage([pw, ph]);
    y = ph - TOP;
  }
  function need(h: number): boolean {
    if (roll) return false;
    if (y - h < BOTTOM + 6) {
      newPage();
      return true;
    }
    return false;
  }

  async function embed(dataUrl: string): Promise<PDFImage | null> {
    try {
      if (dataUrl.startsWith("data:image/png")) return await doc.embedPng(dataUrl);
      if (dataUrl.startsWith("data:image/jpeg") || dataUrl.startsWith("data:image/jpg")) return await doc.embedJpg(dataUrl);
    } catch {
      /* unreadable image: skip it rather than fail the document */
    }
    return null;
  }
  const logo = d.logo ? await embed(d.logo) : null;
  const signature = d.signature ? await embed(d.signature) : null;
  function fit(img: PDFImage, maxW: number, maxH: number) {
    const s = Math.min(maxW / img.width, maxH / img.height, 1);
    return { width: img.width * s, height: img.height * s };
  }

  // ---------- Meta (number, dates, references, template fields) ----------
  const isGst = d.taxMode === "gst" && cfg.taxes;
  const taxOn = cfg.taxes && d.taxMode !== "none";
  const mode = cfg.itemMode;
  const meta: [string, string][] = [[cfg.numberLabel, d.number]];
  if (d.issueDate) meta.push([cfg.dateLabel, docDate(d.issueDate)]);
  if (cfg.dueLabel && d.dueDate) meta.push([cfg.dueLabel, docDate(d.dueDate)]);
  if (cfg.referenceLabel && d.reference.trim()) meta.push([cfg.referenceLabel, d.reference.trim()]);
  if (cfg.extra1Label && d.extra1.trim()) meta.push([cfg.extra1Label, d.extra1.trim()]);
  if (cfg.extra2Label && d.extra2.trim()) meta.push([cfg.extra2Label, d.extra2.trim()]);
  if (isGst) {
    const pos = (d.showShipTo && d.shipTo.state) || d.to.state;
    if (pos) meta.push(["Place of supply", `${stateName(pos)} (${pos})`]);
  }
  const fields = templateFields(tpl, d.kind);
  for (const k of fields) {
    const v = d.extras[k]?.trim();
    if (v && EXTRA_FIELDS[k].place === "meta") meta.push([EXTRA_FIELDS[k].label, k === "weekEnding" ? docDate(v) : v]);
  }
  const copyLabel = fields.includes("copyLabel") ? (d.extras.copyLabel?.trim() ?? "") : "";
  const giftMessage = fields.includes("giftMessage") ? (d.extras.giftMessage?.trim() ?? "") : "";
  const titleText = (S.titleCase ?? "upper") === "upper" ? d.title.toUpperCase() : d.title;

  type PLine = { s: string; bold?: boolean };
  function partyLines(p: DocData["from"], gstState: boolean): PLine[] {
    const out: PLine[] = [];
    if (p.name.trim()) out.push({ s: p.name.trim(), bold: true });
    if (p.address.trim()) for (const l of p.address.trim().split("\n")) out.push({ s: l });
    if (p.taxId.trim()) out.push({ s: `${d.taxMode === "gst" ? "GSTIN" : d.taxMode === "vat" ? "VAT no." : "Tax ID"}: ${p.taxId.trim().toUpperCase()}` });
    if (gstState && p.state) out.push({ s: `State: ${stateName(p.state)} (${p.state})` });
    if (p.email.trim()) out.push({ s: p.email.trim() });
    if (p.phone.trim()) out.push({ s: p.phone.trim() });
    return out;
  }
  const labelColor = S.titleColor === "ink" && S.head === "rule" ? muted : accent;
  const smallLabel = (s: string, x: number, yy: number, color: RGB = labelColor, o: TextOpts = {}) => text(page, s.toUpperCase(), x, yy, { f: B, size: Math.max(6.6, fs * 0.8), color, ...o });

  /** Height of a party block's text at a scale. */
  function partyTextH(lines: PLine[], w: number, scale = 1): number {
    if (!lines.length) return 12;
    return lines.reduce((h, l) => {
      const size = (l.bold ? fs + 1.5 : fs) * scale;
      return h + paraHeight(l.s, w, size, l.bold ? B : R, size * 1.3) + (l.bold ? 2 : 0);
    }, 0);
  }
  function partyText(lines: PLine[], x: number, yy: number, w: number, scale = 1, color: RGB = body) {
    if (!lines.length) {
      text(page, "—", x, yy - fs, { color: muted });
      return;
    }
    let h = 0;
    for (const l of lines) {
      const size = (l.bold ? fs + 1.5 : fs) * scale;
      h += para(l.s, x, yy - h - size * 0.9, w, { f: l.bold ? B : R, size, lh: size * 1.3, color: l.bold ? (color === white ? white : ink) : color }) + (l.bold ? 2 : 0);
    }
  }
  /** A row of party blocks (bill to, ship to…) in the template's party style; returns height. */
  function partyRow(cols: { label: string; p: DocData["from"] }[], x0: number, w0: number, gap = 18): number {
    const style = S.parties ?? "plain";
    const pad = style === "plain" ? 0 : style === "rule" ? 10 : 9;
    const cw = cols.length > 1 ? (w0 - (cols.length - 1) * gap) / cols.length : Math.min(w0, w0 * 0.55 + (style === "plain" ? 0 : 40));
    const inner = cw - pad * 2 + (style === "rule" ? pad : 0);
    const hs = cols.map((c) => 14 + partyTextH(partyLines(c.p, isGst), inner));
    const h = Math.max(...hs) + (style === "plain" || style === "rule" ? 0 : pad * 2 - 2);
    cols.forEach((c, i) => {
      const x = x0 + i * (cw + gap);
      const tx = x + (style === "rule" ? 10 : pad);
      const ty = y - (style === "plain" || style === "rule" ? 0 : pad);
      if (style === "boxed") box(x, y, cw, h, { border: framed ? ink : hair, bw: framed ? 0.6 : 0.8 });
      if (style === "cards") box(x, y, cw, h, { fill: soft });
      if (style === "rule") page.drawRectangle({ x, y: y - h, width: 2.2, height: h, color: accent });
      smallLabel(c.label, tx, ty - 7);
      partyText(partyLines(c.p, isGst), tx, ty - 14, inner);
    });
    return h;
  }

  // ---------- Thermal roll ----------
  if (roll) return renderRoll();

  /** Meta as label/value rows in a right-hand column; returns the y after it. */
  function metaList(x: number, yy: number, w: number): number {
    const labelW = Math.min(110, w * 0.48);
    for (const [k, v] of meta) {
      const vLines = wrap(v, B, fs, w - labelW);
      text(page, k, x, yy, { size: fs - 0.5, color: muted });
      vLines.forEach((l, i) => text(page, l, x + labelW, yy - i * (fs + 3), { f: B, size: fs, align: "right", w: w - labelW }));
      yy -= (fs + 3) * vLines.length + 2.5;
    }
    return yy;
  }
  /** Meta as a grid of label-over-value boxes; returns height. */
  function metaGrid(x: number, yy: number, w: number, perRow: number, o: { fill?: RGB; border?: boolean; labelColor?: RGB } = {}): number {
    if (!meta.length) return 0;
    const cw = w / perRow;
    const rows: [string, string][][] = [];
    for (let i = 0; i < meta.length; i += perRow) rows.push(meta.slice(i, i + perRow));
    let h = 0;
    for (const r of rows) {
      const rh = Math.max(...r.map(([, v]) => wrap(v, B, fs + 0.3, cw - 14).length)) * (fs + 3) + 13;
      if (o.fill) box(x, yy - h, w, rh, { fill: o.fill });
      if (o.border) for (let i = 0; i < perRow; i++) box(x + i * cw, yy - h, cw, rh, { border: framed ? ink : hair, bw: 0.6 });
      r.forEach(([k, v], i) => {
        const cx = x + i * cw;
        text(page, k.toUpperCase(), cx + 7, yy - h - 8.5, { f: B, size: Math.max(6.4, fs * 0.76), color: o.labelColor ?? accent });
        para(v, cx + 7, yy - h - 18.5, cw - 14, { f: B, size: fs + 0.3, lh: fs + 3 });
      });
      h += rh;
    }
    return h;
  }
  function divider(kind: TemplateStyle["divider"], x = X, w = W) {
    if (kind === "accent") page.drawRectangle({ x, y: y - 2.5, width: w, height: 2.5, color: accent });
    else if (kind === "ink") line(x, y, x + w, y, 0.7, ink);
    else if (kind === "double") {
      line(x, y, x + w, y, 0.9, S.titleColor === "accent" ? accent : ink);
      line(x, y - 2.8, x + w, y - 2.8, 0.4, S.titleColor === "accent" ? accent : ink);
    }
  }
  /** Logo + from block in a column; returns the y after it. */
  function fromColumn(x: number, yy: number, w: number, nameSize: number): number {
    if (logo) {
      const s = fit(logo, 150, 58);
      page.drawImage(logo, { x, y: yy - s.height, ...s });
      yy -= s.height + 10;
    }
    partyLines(d.from, isGst).forEach((l, i) => {
      const big = i === 0 && !!l.bold;
      const size = big ? (logo ? Math.min(nameSize, fs + 3) : nameSize) : fs;
      const l2 = size * 1.3;
      const f = big ? (S.title && S.title !== S.font ? TF : B) : R;
      para(l.s, x, yy - size * 0.85, w, { f, size, lh: l2, color: big ? ink : body });
      yy -= wrap(l.s, f, size, w).length * l2 + (big ? 3 : 0);
    });
    return yy;
  }
  const titleColor = S.titleColor === "ink" ? ink : accent;
  const tSize = S.titleSize ?? 22;
  const partiesAfter: { label: string; p: DocData["from"] }[] = [{ label: cfg.toLabel, p: d.to }];
  if (cfg.shipToLabel && d.showShipTo) partiesAfter.push({ label: cfg.shipToLabel, p: d.shipTo });
  const copyTop = () => {
    if (copyLabel) text(page, copyLabel.toUpperCase(), X, ph - 24, { f: B, size: 6.8, color: muted, align: "right", w: W });
  };

  // ---------- Header ----------
  const H = S.header;
  if (H === "band") {
    const bandH = 96;
    const bandColor = S.band === "ink" ? night : accent;
    page.drawRectangle({ x: 0, y: ph - bandH, width: pw, height: bandH, color: bandColor });
    if (S.band === "ink") page.drawRectangle({ x: 0, y: ph - bandH - 5, width: pw, height: 5, color: accent });
    if (copyLabel) text(page, copyLabel.toUpperCase(), X, ph - 16, { f: B, size: 6.6, color: white, align: "right", w: W });
    const ts = S.titleSize ?? 24;
    text(page, titleText, X, ph - 48, { f: TF, size: ts, color: white });
    text(page, d.number ? `No. ${d.number}` : "", X, ph - 70, { size: fs + 1, color: white });
    if (logo) {
      const s = fit(logo, 130, 52);
      page.drawRectangle({ x: pw - MR - s.width - 12, y: ph - bandH / 2 - s.height / 2 - 6, width: s.width + 12, height: s.height + 12, color: white });
      page.drawImage(logo, { x: pw - MR - s.width - 6, y: ph - bandH / 2 - s.height / 2, ...s });
    } else if (d.from.name.trim()) {
      text(page, d.from.name.trim(), X + W * 0.45, ph - 46, { f: B, size: 13, color: white, align: "right", w: W * 0.55 });
      const contact = [d.from.email.trim(), d.from.phone.trim()].filter(Boolean).join("  ·  ");
      if (contact) text(page, contact, X + W * 0.35, ph - 62, { size: fs - 0.5, color: white, align: "right", w: W * 0.65 });
    }
    y = ph - bandH - (S.band === "ink" ? 24 : 20);
    y -= metaGrid(X, y, W, 4, { fill: soft }) + 20;
    const cols = [{ label: cfg.fromLabel, p: d.from }, ...partiesAfter];
    y -= partyRow(cols, X, W) + 16;
  } else if (H === "letterhead") {
    copyTop();
    let yy = y;
    if (logo) {
      const s = fit(logo, 140, 52);
      page.drawImage(logo, { x: X + (W - s.width) / 2, y: yy - s.height, ...s });
      yy -= s.height + 8;
    }
    const nameSize = S.titleBar ? 17 : 18;
    if (d.from.name.trim()) {
      yy -= nameSize * 0.85;
      for (const l of wrap(d.from.name.trim(), TF, nameSize, W)) {
        text(page, l, X, yy, { f: TF, size: nameSize, color: S.titleColor === "ink" ? ink : accent, align: "center", w: W });
        yy -= nameSize * 1.25;
      }
    }
    const addr = d.from.address.trim().split("\n").map((s) => s.trim()).filter(Boolean).join(", ");
    if (addr) for (const l of wrap(addr, R, fs, W * 0.9)) {
      text(page, l, X, yy, { size: fs, color: body, align: "center", w: W });
      yy -= fs + 3;
    }
    const taxLabel = d.taxMode === "gst" ? "GSTIN" : d.taxMode === "vat" ? "VAT no." : "Tax ID";
    const contact = [d.from.taxId.trim() ? `${taxLabel}: ${d.from.taxId.trim().toUpperCase()}` : "", isGst && d.from.state ? `State: ${stateName(d.from.state)} (${d.from.state})` : "", d.from.email.trim(), d.from.phone.trim()].filter(Boolean).join("   ·   ");
    if (contact) for (const l of wrap(contact, R, fs - 0.6, W)) {
      text(page, l, X, yy, { size: fs - 0.6, color: muted, align: "center", w: W });
      yy -= fs + 2.5;
    }
    y = yy - 6;
    if (S.titleBar) {
      const bh = 22;
      page.drawRectangle({ x: X, y: y - bh, width: W, height: bh, color: S.titleColor === "ink" ? night : accent });
      text(page, titleText, X, y - 15, { f: B, size: 11.5, color: white, align: "center", w: W });
      y -= bh;
      if (partiesAfter.length > 1) {
        // Buyer and consignee side by side under a full-width grid of numbers.
        y -= metaGrid(X, y, W, 4, { border: true }) + 12;
        y -= partyRow(partiesAfter, X, W, 12) + 16;
      } else {
        // Buyer on the left, numbers in a ruled grid on the right.
        const half = W / 2;
        const top = y;
        const mh = metaGrid(X + half, top, half, 2, { border: true });
        let py = top;
        partiesAfter.forEach((c, i) => {
          if (i > 0) line(X, py, X + half, py, 0.6, hair);
          const h = 22 + partyTextH(partyLines(c.p, isGst), half - 18);
          smallLabel(c.label, X + 9, py - 11);
          partyText(partyLines(c.p, isGst), X + 9, py - 17, half - 18);
          py -= h;
        });
        const rowH = Math.max(mh, top - py);
        box(X, top, half, rowH, { border: hair, bw: 0.6 });
        if (mh < rowH) box(X + half, top - mh, half, rowH - mh, { border: hair, bw: 0.6 });
        y = top - rowH - 16;
      }
    } else {
      divider(S.divider ?? "double");
      y -= 24;
      text(page, titleText, X, y, { f: TF, size: Math.min(tSize, 20), color: titleColor });
      y -= 14;
      y -= metaGrid(X, y, W, 4, { fill: S.meta === "grid" ? zebra : undefined }) + 14;
      y -= partyRow(partiesAfter, X, W) + 16;
    }
  } else if (H === "centered") {
    copyTop();
    let yy = y;
    if (logo) {
      const s = fit(logo, 130, 50);
      page.drawImage(logo, { x: X + (W - s.width) / 2, y: yy - s.height, ...s });
      yy -= s.height + 10;
    }
    yy -= tSize * 0.85;
    text(page, titleText, X, yy, { f: TF, size: tSize, color: titleColor, align: "center", w: W });
    yy -= 16;
    if (d.from.name.trim()) {
      text(page, d.from.name.trim(), X, yy, { f: B, size: fs + 1.5, align: "center", w: W });
      yy -= fs + 5;
    }
    const taxLabel = d.taxMode === "gst" ? "GSTIN" : d.taxMode === "vat" ? "VAT no." : "Tax ID";
    const sub = [d.from.address.trim().split("\n").map((s) => s.trim()).filter(Boolean).join(", "), d.from.taxId.trim() ? `${taxLabel}: ${d.from.taxId.trim().toUpperCase()}` : "", d.from.email.trim(), d.from.phone.trim()].filter(Boolean).join("  ·  ");
    for (const l of wrap(sub, R, fs - 0.6, W * 0.9)) {
      text(page, l, X, yy, { size: fs - 0.6, color: muted, align: "center", w: W });
      yy -= fs + 2.5;
    }
    y = yy - 4;
    divider(S.divider ?? "double");
    y -= 22;
    const metaW = Math.min(230, W * 0.44);
    const top = y;
    const leftW = W - metaW - 24;
    const ph1 = partyRow(partiesAfter, X, leftW, 14);
    const my = metaList(X + W - metaW, top - 8, metaW);
    y = Math.min(top - ph1, my) - 16;
  } else if (H === "framed") {
    // Title strip, then seller | meta grid, then buyer | ship to, all in ruled boxes.
    const th = 24;
    box(X, y, W, th, { border: ink, bw: 0.8 });
    text(page, titleText, X, y - 16, { f: B, size: 12, align: "center", w: W });
    if (copyLabel) text(page, copyLabel.toUpperCase(), X, y - 15, { f: B, size: 6.4, color: muted, align: "right", w: W - 8 });
    y -= th;
    const half = W / 2;
    const top = y;
    const fy = fromColumn(X + 8, top - 8, half - 16, 13);
    const mh = metaGrid(X + half, top, half, 2, { border: true, labelColor: muted });
    const rowH = Math.max(top - fy + 6, mh);
    box(X, top, half, rowH, { border: ink, bw: 0.6 });
    if (mh < rowH) box(X + half, top - mh, half, rowH - mh, { border: ink, bw: 0.6 });
    y = top - rowH;
    const cols = partiesAfter;
    const ph2 = 14 + Math.max(...cols.map((c) => partyTextH(partyLines(c.p, isGst), half - 16))) + 10;
    cols.forEach((c, i) => {
      const x = X + i * half;
      smallLabel(c.label, x + 8, y - 11, muted);
      partyText(partyLines(c.p, isGst), x + 8, y - 17, half - 16);
    });
    box(X, y, half, ph2, { border: ink, bw: 0.6 });
    box(X + half, y, half, ph2, { border: ink, bw: 0.6 });
    y -= ph2 + 10;
  } else {
    // split / stripe / panel / rail: logo and from on the left, title and meta on the right.
    if (H === "stripe") {
      page.drawRectangle({ x: 0, y: ph - 9, width: pw, height: 9, color: accent });
      y -= 10;
    }
    copyTop();
    const panelTop = ph;
    const leftW = W * 0.52;
    const metaW = Math.min(230, W * 0.44);
    const top = y;
    const ly = fromColumn(X, top, leftW, H === "rail" ? 16 : S.titleWeight === "regular" ? 15 : 16);
    let ry = top;
    if (H !== "rail") {
      ry -= tSize * 0.8;
      text(page, titleText, X + W - 320, ry, { f: TF, size: tSize, color: titleColor, align: "right", w: 320 });
      ry -= 20;
    } else {
      ry -= 4;
    }
    ry = metaList(X + W - metaW, ry, metaW);
    y = Math.min(ly, ry) - 8;
    if (H === "panel") {
      page.drawRectangle({ x: 0, y: y - 8, width: pw, height: panelTop - (y - 8), color: soft, blendMode: BlendMode.Multiply });
      y -= 8;
    } else divider(S.divider ?? "accent");
    y -= 22;
    if (S.bigAddress) {
      // Cut-out delivery label: large ship-to box with the return address beside it.
      const bw = W * 0.62;
      const lines = partyLines(d.to, isGst);
      const h = 22 + partyTextH(lines, bw - 24, 1.45) + 14;
      page.drawRectangle({ x: X, y: y - h, width: bw, height: h, borderColor: ink, borderWidth: 1.6, borderDashArray: [5, 3] });
      text(page, `${cfg.toLabel.toUpperCase()}`, X + 12, y - 15, { f: B, size: 8, color: muted });
      partyText(lines, X + 12, y - 22, bw - 24, 1.45, ink);
      const rx = X + bw + 18;
      smallLabel("Return address", rx, y - 15, muted);
      partyText(partyLines(d.from, isGst), rx, y - 22, W - bw - 18, 0.92);
      y -= h + 18;
    } else {
      y -= partyRow(partiesAfter, X, W, 24) + 18;
    }
  }

  if (giftMessage) {
    const h = paraHeight(giftMessage, W - 40, fs + 1.5, R) + 30;
    need(h + 10);
    box(X, y, W, h, { fill: soft });
    page.drawRectangle({ x: X + 10, y: y - h + 10, width: W - 20, height: h - 20, borderColor: accent, borderWidth: 0.6 });
    smallLabel("A message for you", X + 20, y - 21, accent);
    para(giftMessage, X + 20, y - 34, W - 40, { f: R, size: fs + 1.5, color: ink });
    y -= h + 16;
  }

  // ---------- Items table ----------
  const sym = currencySymbol(cur);
  const anyDiscount = mode === "standard" && d.items.some((it) => it.discountPct > 0);
  const taxCol = d.taxMode === "gst" ? "GST" : d.taxMode === "vat" ? "VAT" : "Tax";
  const anyCode = d.items.some((it) => it.code.trim());
  const anyUnit = d.items.some((it) => it.unit.trim());
  const L = t.lines;
  const k = fs / 9;
  const cols: Col[] = [{ key: "#", label: "#", w: 20 * k, align: "left", cell: (i) => String(i + 1) }];
  const qtyCell = (i: number) => `${docNum(d.items[i].qty, cur)}${anyUnit && d.items[i].unit.trim() ? ` ${d.items[i].unit.trim()}` : ""}`;
  const codeLabel = isGst && mode === "standard" ? "HSN/SAC" : (tpl.codeLabel ?? "Code");
  const codeColumn = anyCode && ((mode === "standard" && (isGst || !!tpl.codeLabel)) || (mode === "time" && !!tpl.codeLabel));
  const lineTax = !!S.lineTax && isGst && taxOn && mode === "standard";
  if (mode === "time" || mode === "expense") cols.push({ key: "date", label: "Date", w: 64 * k, align: "left", cell: (i) => docDate(d.items[i].date) });
  if (mode === "expense") cols.push({ key: "cat", label: "Category", w: 88 * k, align: "left", cell: (i) => d.items[i].category });
  if (mode === "time" && codeColumn) cols.push({ key: "code", label: codeLabel, w: 58 * k, align: "left", cell: (i) => d.items[i].code });
  cols.push({ key: "desc", label: mode === "time" ? "Work" : mode === "packing" ? "Item" : mode === "expense" ? "Description" : "Description", w: 0, align: "left", flex: true, cell: (i) => d.items[i].description });
  if (mode === "standard" && codeColumn) cols.push({ key: "code", label: codeLabel, w: 50 * k, align: "left", cell: (i) => d.items[i].code });
  if (mode === "packing") {
    if (tpl.binColumn) cols.push({ key: "bin", label: "Bin", w: 54 * k, align: "left", cell: (i) => d.items[i].category });
    cols.push({ key: "sku", label: "SKU", w: 92 * k, align: "left", cell: (i) => d.items[i].code });
    cols.push({ key: "qty", label: "Qty", w: 66 * k, align: "right", cell: (i) => `${docNum(d.items[i].qty, cur)}${d.items[i].unit ? ` ${d.items[i].unit}` : ""}` });
    cols.push({ key: "check", label: tpl.binColumn ? "Picked" : "Packed", w: 46 * k, align: "center", cell: () => "" });
    if (tpl.binColumn) cols.push({ key: "check2", label: "Packed", w: 46 * k, align: "center", cell: () => "" });
  }
  if (mode === "standard" || mode === "time") {
    cols.push({ key: "qty", label: mode === "time" ? "Hours" : "Qty", w: (anyUnit && mode === "standard" ? 54 : 42) * k, align: "right", cell: mode === "time" ? (i) => docNum(d.items[i].qty, cur) : qtyCell });
    cols.push({ key: "rate", label: `Rate (${sym})`, w: (lineTax ? 60 : 70) * k, align: "right", cell: (i) => plain(d.items[i].rate) });
    if (anyDiscount) cols.push({ key: "disc", label: "Disc.", w: 36 * k, align: "right", cell: (i) => (d.items[i].discountPct ? `${docNum(d.items[i].discountPct, cur)}%` : "") });
    if (lineTax) {
      const half = (i: number) => {
        const tax = L[i].tax;
        const c = round2(tax / 2);
        return [c, round2(tax - c)];
      };
      cols.push({ key: "taxable", label: "Taxable", w: 64 * k, align: "right", cell: (i) => plain(L[i].taxable) });
      if (t.interState) cols.push({ key: "igst", label: "IGST", w: 60 * k, align: "right", cell: (i) => `${plain(L[i].tax)}\n@ ${docNum(d.items[i].taxPct, cur)}%` });
      else {
        cols.push({ key: "cgst", label: "CGST", w: 54 * k, align: "right", cell: (i) => `${plain(half(i)[0])}\n@ ${docNum(d.items[i].taxPct / 2, cur)}%` });
        cols.push({ key: "sgst", label: "SGST", w: 54 * k, align: "right", cell: (i) => `${plain(half(i)[1])}\n@ ${docNum(d.items[i].taxPct / 2, cur)}%` });
      }
      cols.push({ key: "amount", label: `Total (${sym})`, w: 68 * k, align: "right", cell: (i) => plain(round2(L[i].taxable + L[i].tax)) });
    } else {
      if (taxOn) cols.push({ key: "tax", label: `${taxCol} %`, w: 40 * k, align: "right", cell: (i) => `${docNum(d.items[i].taxPct, cur)}%` });
      cols.push({ key: "amount", label: `Amount (${sym})`, w: 82 * k, align: "right", cell: (i) => plain(L[i].amount) });
    }
  }
  if (mode === "expense") cols.push({ key: "amount", label: `Amount (${sym})`, w: 88 * k, align: "right", cell: (i) => plain(L[i].gross) });
  const flex = cols.find((c) => c.flex)!;
  flex.w = Math.max(70, W - cols.reduce((s, c) => s + c.w, 0));
  // On narrow content (rail/Letter edge cases), squeeze fixed columns to fit.
  const totalW = cols.reduce((s, c) => s + c.w, 0);
  if (totalW > W) for (const c of cols) if (!c.flex) c.w *= (W - flex.w) / (totalW - flex.w);
  const PAD = 5.5;
  const grid = S.table === "grid";
  const headH = Math.max(19, fs * 2.2);
  const rowLh = fs * 1.36;

  function verticals(top: number, h: number) {
    let x = X;
    for (const c of cols.slice(0, -1)) {
      x += c.w;
      line(x, top, x, top - h, 0.5, framed ? ink : hair);
    }
  }
  function tableHeader() {
    const h = headH;
    const head = S.head;
    const fill = head === "fill" ? accent : head === "ink" ? night : head === "soft" ? soft : grid ? zebra : undefined;
    if (fill) page.drawRectangle({ x: X, y: y - h, width: W, height: h, color: fill });
    const color = head === "fill" || head === "ink" ? white : head === "soft" ? accent : muted;
    let x = X;
    for (const c of cols) {
      text(page, c.label.toUpperCase(), x + PAD, y - h / 2 - fs * 0.3, { f: B, size: Math.max(6.4, fs * 0.79), color, align: c.align, w: c.w - PAD * 2, fit: true });
      x += c.w;
    }
    if (grid) {
      box(X, y, W, h, { border: framed ? ink : hair, bw: 0.6 });
      verticals(y, h);
    } else if (head === "rule") line(X, y - h, X + W, y - h, 0.8, ink);
    else if (head === "soft") line(X, y - h, X + W, y - h, 1.1, accent);
    y -= h;
  }

  need(60);
  tableHeader();
  d.items.forEach((it, i) => {
    const cells = cols.map((c) => (c.flex || c.cell(i).includes("\n") ? wrap(c.cell(i), R, fs, c.w - PAD * 2) : [c.cell(i)]));
    // A second muted line under the description: item code when there's no code column.
    const sub = mode === "standard" && it.code.trim() && !codeColumn ? `Code: ${it.code.trim()}` : mode === "time" && it.code.trim() && !codeColumn ? it.code.trim() : "";
    const descLines = cells[cols.indexOf(flex)].length + (sub ? 1 : 0);
    const extraLines = Math.max(...cells.map((c, ci) => (cols[ci].flex ? 0 : c.length)));
    // Second lines in number columns (e.g. "@ 9%") are small and tight.
    const rowH = Math.max(descLines * rowLh, extraLines > 1 ? rowLh + (extraLines - 1) * fs : rowLh) + fs;
    if (need(rowH)) tableHeader();
    if (S.table === "zebra" && i % 2 === 1) page.drawRectangle({ x: X, y: y - rowH, width: W, height: rowH, color: zebra });
    let x = X;
    cols.forEach((c, ci) => {
      cells[ci].forEach((l, li) => {
        const second = li > 0 && !c.flex;
        text(page, l, x + PAD, y - fs * 1.45 - li * (second ? fs : rowLh), { size: second ? fs - 1.4 : fs, align: c.align, w: c.w - PAD * 2, color: c.key === "#" || second ? muted : ink, fit: !c.flex });
      });
      if (c.flex && sub) text(page, sub, x + PAD, y - fs * 1.45 - cells[ci].length * rowLh, { size: fs - 1.2, color: muted });
      if (c.key === "check" || c.key === "check2") page.drawRectangle({ x: x + c.w / 2 - 5, y: y - fs * 1.45 - 2.5, width: 10, height: 10, borderColor: ink, borderWidth: 0.8 });
      x += c.w;
    });
    if (grid) {
      line(X, y - rowH, X + W, y - rowH, 0.5, framed ? ink : hair);
      line(X, y, X, y - rowH, 0.5, framed ? ink : hair);
      line(X + W, y, X + W, y - rowH, 0.5, framed ? ink : hair);
      verticals(y, rowH);
    } else if (S.table === "ruled") line(X, y - rowH, X + W, y - rowH, 0.5, hair);
    y -= rowH;
  });
  if (!d.items.length) {
    text(page, "No items yet.", X + PAD, y - 16, { color: muted });
    y -= 24;
  }
  if (S.table === "plain" || S.table === "zebra") line(X, y, X + W, y, 0.8, S.table === "plain" ? ink : hair);
  y -= 14;

  // ---------- Totals + left column (words, category summary, bank) ----------
  const totW = Math.min(240, W * 0.46);
  const leftW = W - totW - 22;
  type Row = { k: string; v: string; strong?: boolean; big?: boolean };
  const rows: Row[] = [];
  if (mode === "packing") {
    rows.push({ k: "Total quantity", v: docNum(t.qty, cur), strong: true, big: true });
    rows.push({ k: "Lines", v: String(d.items.length) });
  } else if (mode === "expense") {
    rows.push({ k: cfg.totalLabel, v: money(t.total), strong: true, big: true });
  } else {
    if (mode === "time") rows.push({ k: "Total hours", v: docNum(t.qty, cur) });
    rows.push({ k: "Subtotal", v: money(t.gross) });
    if (t.discount > 0) rows.push({ k: "Discount", v: `− ${money(t.discount)}` });
    if (taxOn && (t.discount > 0 || d.pricesIncludeTax || lineTax)) rows.push({ k: d.pricesIncludeTax ? "Taxable value" : "Taxable amount", v: money(t.taxable) });
    for (const r of t.taxRows) rows.push({ k: d.pricesIncludeTax ? `${r.label} (incl.)` : r.label, v: money(r.amount) });
    if (t.shipping > 0) rows.push({ k: "Shipping", v: money(t.shipping) });
    if (t.roundOff !== 0) rows.push({ k: "Round off", v: `${t.roundOff > 0 ? "+" : "−"} ${money(Math.abs(t.roundOff))}` });
    rows.push({ k: cfg.totalLabel, v: money(t.total), strong: true, big: true });
  }
  if (cfg.paidLabel && t.paid > 0) {
    if (d.kind === "receipt" && t.balance <= 0) rows.push({ k: cfg.paidLabel, v: money(t.paid), strong: true });
    else {
      rows.push({ k: cfg.paidLabel, v: `− ${money(t.paid)}` });
      rows.push({ k: cfg.balanceLabel, v: money(t.balance), strong: true });
    }
  }
  const rowH = fs + 5.5;
  const bigH = fs + 15;
  const totalsH = rows.reduce((s, r) => s + (r.big ? bigH + 2 : rowH), 0) + 4;

  type Block = { h: number; draw: (x: number, yy: number) => void };
  const left: Block[] = [];
  const blockTitle = (s: string, x: number, yy: number) => smallLabel(s, x, yy);
  if (d.showWords && mode !== "packing" && t.total !== 0) {
    let words = "";
    try {
      words = amountToWords(Math.abs(t.total).toFixed(2), { currency: cur, only: true });
    } catch {
      words = "";
    }
    if (words) {
      const h = 13 + paraHeight(words, leftW, fs, B);
      left.push({ h: h + 10, draw: (x, yy) => { blockTitle("Amount in words", x, yy); para(words, x, yy - 13, leftW, { f: B, size: fs }); } });
    }
  }
  if (mode === "expense" && t.byCategory.length > 0) {
    const h = 13 + t.byCategory.length * (fs + 4);
    left.push({
      h: h + 10,
      draw: (x, yy) => {
        blockTitle("By category", x, yy);
        t.byCategory.forEach((c, i) => {
          text(page, c.category, x, yy - 13 - i * (fs + 4), { size: fs });
          text(page, money(c.amount), x, yy - 13 - i * (fs + 4), { size: fs, align: "right", w: Math.min(leftW, 220) });
        });
      },
    });
  }
  const b = d.bank;
  const bankLines: [string, string][] = [];
  if (d.showBank && cfg.bank) {
    if (b.accountName.trim()) bankLines.push(["Account name", b.accountName.trim()]);
    if (b.bankName.trim()) bankLines.push(["Bank", b.bankName.trim()]);
    if (b.accountNumber.trim()) bankLines.push(["Account no.", b.accountNumber.trim()]);
    // "IFSC: SBIN0001234" / "SWIFT: …" lines become label + value; a bare code gets a generic label.
    for (const l of b.code.trim().split("\n").filter((x) => x.trim())) {
      const m = /^([^:]{1,16}):\s*(.+)$/.exec(l.trim());
      bankLines.push(m ? [m[1].trim(), m[2].trim()] : ["Bank code", l.trim()]);
    }
    if (b.upi.trim()) bankLines.push(["UPI ID", b.upi.trim()]);
  }
  if (bankLines.length) {
    const step = fs + 3.5;
    const h = 13 + bankLines.length * step;
    left.push({
      h: h + 10,
      draw: (x, yy) => {
        blockTitle(mode === "expense" ? "Reimburse to" : "Payment details", x, yy);
        bankLines.forEach(([k2, v], i) => {
          text(page, k2, x, yy - 13 - i * step, { size: fs - 0.5, color: muted });
          text(page, v, x + 74, yy - 13 - i * step, { size: fs, f: B });
        });
      },
    });
  }
  const leftH = left.reduce((s, bl) => s + bl.h, 0);
  need(Math.max(totalsH, leftH) + 8);
  const top = y;
  let ty = top;
  const tx = X + W - totW;
  const T = S.totals;
  if (T === "boxed") box(tx, ty + 2, totW, totalsH - 2, { border: framed ? ink : hair, bw: 0.7 });
  for (const r of rows) {
    if (r.big) {
      const h = bigH;
      let color = ink;
      if (T === "fill") {
        page.drawRectangle({ x: tx, y: ty - h + 2, width: totW, height: h, color: accent });
        color = white;
      } else if (T === "soft") {
        page.drawRectangle({ x: tx, y: ty - h + 2, width: totW, height: h, color: soft });
        color = accent;
      } else if (T === "boxed") {
        page.drawRectangle({ x: tx, y: ty - h + 2, width: totW, height: h, color: zebra, borderColor: framed ? ink : hair, borderWidth: 0.7 });
      } else line(tx, ty + 2, tx + totW, ty + 2, 0.8, ink);
      if (T === "double") {
        line(tx, ty - h + 1, tx + totW, ty - h + 1, 0.7, ink);
        line(tx, ty - h - 1.6, tx + totW, ty - h - 1.6, 0.7, ink);
      }
      text(page, r.k, tx + 8, ty - h / 2 - fs * 0.25, { f: B, size: fs + 1, color });
      text(page, r.v, tx, ty - h / 2 - fs * 0.3, { f: B, size: fs + 3, color, align: "right", w: totW - 8, fit: true });
      ty -= h + 2;
    } else {
      text(page, r.k, tx + 8, ty - fs - 2, { size: fs, color: r.strong ? ink : muted, f: r.strong ? B : R });
      text(page, r.v, tx, ty - fs - 2, { size: fs, align: "right", w: totW - 8, f: r.strong ? B : R, fit: true });
      if (T === "boxed") line(tx, ty - rowH + 1, tx + totW, ty - rowH + 1, 0.4, hair);
      ty -= rowH;
    }
  }
  // "PAID" stamp under the totals of settled receipts and invoices.
  if (cfg.paidLabel && t.total > 0 && t.paid >= t.total && mode !== "expense") {
    const sx = tx + totW - 96;
    const sy = ty - 46;
    page.drawRectangle({ x: sx, y: sy, width: 84, height: 30, borderColor: accent, borderWidth: 2, rotate: degrees(8), borderOpacity: 0.85 });
    text(page, "PAID", sx + 15, sy + 10, { f: NB, size: 17, color: accent, rotate: 8 });
    ty -= 56;
  }
  let ly2 = top - 2;
  for (const bl of left) {
    bl.draw(X, ly2 - 8);
    ly2 -= bl.h;
  }
  y = Math.min(ty, ly2) - 12;

  // ---------- GST summary (rate-wise, or HSN/SAC-wise) ----------
  if (isGst && t.groups.some((g) => g.tax > 0)) {
    const hsn = !!S.hsnSummary;
    const heads = hsn
      ? t.interState ? ["HSN/SAC", "Taxable value", "IGST rate", "IGST", "Total tax"] : ["HSN/SAC", "Taxable value", "CGST rate", "CGST", "SGST rate", "SGST", "Total tax"]
      : t.interState ? ["Rate", "Taxable value", "IGST", "Total tax"] : ["Rate", "Taxable value", "CGST", "SGST", "Total tax"];
    let cSum = 0;
    let sSum = 0;
    const data: string[][] = hsn
      ? hsnGroups(d, t).filter((g) => g.tax > 0 || g.rate > 0).map((g) => {
          const c = round2(g.tax / 2);
          cSum = round2(cSum + c);
          sSum = round2(sSum + g.tax - c);
          return t.interState ? [g.code, plain(g.taxable), `${docNum(g.rate, cur)}%`, plain(g.tax), plain(g.tax)] : [g.code, plain(g.taxable), `${docNum(g.rate / 2, cur)}%`, plain(c), `${docNum(g.rate / 2, cur)}%`, plain(round2(g.tax - c)), plain(g.tax)];
        })
      : t.groups.map((g) => (t.interState ? [`${docNum(g.rate, cur)}%`, plain(g.taxable), plain(g.igst), plain(g.tax)] : [`${docNum(g.rate, cur)}%`, plain(g.taxable), plain(g.cgst), plain(g.sgst), plain(g.tax)]));
    const sumRow = hsn
      ? t.interState ? ["Total", plain(t.taxable), "", plain(t.tax), plain(t.tax)] : ["Total", plain(t.taxable), "", plain(cSum), "", plain(sSum), plain(t.tax)]
      : null;
    if (sumRow) data.push(sumRow);
    const cw = W / heads.length;
    const rh = fs + 5.2;
    const h = 16 + data.length * rh + 8;
    need(h + 18);
    blockTitle(hsn ? "HSN/SAC-wise tax summary" : "GST summary", X, y);
    y -= 7;
    const tTop = y;
    line(X, y, X + W, y, 0.6, grid ? (framed ? ink : hair) : hair);
    heads.forEach((c, i) => text(page, c.toUpperCase(), X + i * cw + 4, y - 11, { f: B, size: Math.max(6.2, fs * 0.76), color: muted, align: i ? "right" : "left", w: cw - 8, fit: true }));
    y -= 15;
    if (grid) line(X, y, X + W, y, 0.5, framed ? ink : hair);
    data.forEach((vals, ri) => {
      const last = sumRow && ri === data.length - 1;
      vals.forEach((v, i) => text(page, v, X + i * cw + 4, y - rh + 4.5, { size: fs - 0.4, f: last ? B : R, align: i ? "right" : "left", w: cw - 8, fit: true }));
      y -= rh;
      if (grid) line(X, y, X + W, y, 0.4, framed ? ink : hair);
    });
    if (grid) {
      line(X, tTop, X, y, 0.5, framed ? ink : hair);
      for (let i = 1; i <= heads.length; i++) line(X + i * cw, tTop, X + i * cw, y, 0.5, framed ? ink : hair);
    } else line(X, y + 2, X + W, y + 2, 0.6, hair);
    y -= 12;
  }

  // ---------- Declaration, notes and terms, signatures ----------
  if (d.declaration.trim()) {
    const h = 20 + paraHeight(d.declaration.trim(), W - 18, fs - 0.4, R, fs + 3);
    need(h + 8);
    box(X, y + 4, W, h, { border: framed ? ink : hair, bw: 0.6, fill: framed ? undefined : rgb(0.985, 0.985, 0.99) });
    blockTitle("Declaration", X + 9, y - 8);
    para(d.declaration.trim(), X + 9, y - 20, W - 18, { size: fs - 0.4, lh: fs + 3, color: body });
    y -= h + 12;
  }
  const leftSign: Partial<Record<DocData["kind"], string>> = {
    quotation: "Customer acceptance",
    "purchase-order": "Vendor acceptance",
    "packing-slip": tpl.binColumn ? "Checked by" : "Received in good condition by",
    "expense-report": "Approved by",
  };
  const rightLabel = d.kind === "expense-report" ? "Employee signature" : "Authorised signatory";
  const showRight = !!(signature || d.signatory.trim() || d.kind !== "packing-slip");
  const sigW = 180;
  const sigH = 60;
  function rightSignature(top: number) {
    const sx = X + W - sigW;
    const sy = top - sigH + 18;
    if (d.from.name.trim() && d.kind !== "expense-report") text(page, `For ${d.from.name.trim()}`, sx, top - 2, { f: B, size: fs - 0.5, align: "right", w: sigW });
    if (signature) {
      const s = fit(signature, 150, 34);
      page.drawImage(signature, { x: sx + sigW - s.width, y: sy + 4, ...s });
    }
    line(sx, sy, sx + sigW, sy, 0.7, muted);
    if (d.signatory.trim()) {
      text(page, d.signatory.trim(), sx, sy - 12, { f: B, size: fs, align: "right", w: sigW });
      text(page, rightLabel, sx, sy - 23, { size: fs - 1.5, color: muted, align: "right", w: sigW });
    } else text(page, rightLabel, sx, sy - 12, { size: fs - 0.5, color: muted, align: "right", w: sigW });
  }
  const otherLabel = d.kind === "packing-slip" || d.kind === "expense-report" ? "Other details" : "Terms and conditions";
  const blocks = ([
    ["Notes", d.notes],
    [otherLabel, d.terms],
  ] as const).filter(([, v]) => v.trim());
  // Notes and terms sit beside the signature when they fit on this page; otherwise they run full width first.
  const sideW = W - sigW - 24;
  const sideH = blocks.reduce((h, [, v]) => h + 13 + wrap(v.trim(), R, fs - 0.2, sideW).length * (fs + 3.2) + 10, 0);
  const sideBySide = showRight && blocks.length > 0 && y - Math.max(sideH, sigH) >= BOTTOM + 6;
  const writeBlocks = (w: number) => {
    for (const [label, bodyText] of blocks) {
      const lines = wrap(bodyText.trim(), R, fs - 0.2, w);
      need(13 + Math.min(lines.length, 3) * (fs + 3.2) + 6);
      blockTitle(label, X, y);
      y -= 13;
      for (const l of lines) {
        need(fs + 3.2);
        text(page, l, X, y, { size: fs - 0.2, color: body });
        y -= fs + 3.2;
      }
      y -= 10;
    }
  };
  if (sideBySide) {
    const top = y;
    writeBlocks(sideW);
    rightSignature(top);
    y = Math.min(y, top - sigH);
  } else {
    writeBlocks(W);
    if (showRight) {
      need(sigH);
      rightSignature(y);
      if (!leftSign[d.kind]) y -= sigH;
    }
  }
  if (leftSign[d.kind]) {
    const h = sideBySide || !showRight ? 40 : sigH;
    need(h);
    const ly = sideBySide || !showRight ? y - 16 : y - sigH + 18;
    line(X, ly, X + 180, ly, 0.7, muted);
    text(page, leftSign[d.kind]!, X, ly - 12, { size: fs - 0.5, color: muted });
    text(page, "Name, signature and date", X, ly - 23, { size: fs - 1.5, color: muted });
    y -= h;
  }

  // ---------- Page furniture: footer, rail, frame ----------
  const pages = doc.getPages();
  pages.forEach((p, i) => {
    const label = `${d.title} ${d.number}`.trim();
    const footer = S.footer ?? "plain";
    let fc = muted;
    if (footer === "bar") p.drawRectangle({ x: 0, y: 0, width: pw, height: 5, color: accent });
    if (footer === "band") {
      p.drawRectangle({ x: 0, y: 0, width: pw, height: 30, color: accent });
      fc = white;
    }
    const fy = footer === "band" ? 11 : 20;
    text(p, label, X, fy, { size: 7.5, color: fc });
    const right = pages.length > 1 ? `Page ${i + 1} of ${pages.length}` : d.kind === "invoice" || d.kind === "bill" || d.kind === "receipt" ? "This is a computer-generated document." : "";
    if (right) text(p, right, X, fy, { size: 7.5, color: fc, align: "right", w: W });
    if (railW) {
      p.drawRectangle({ x: 0, y: 0, width: railW, height: ph, color: accent });
      if (i === 0) {
        const size = 20;
        const tw = width(titleText, TF, size);
        text(p, titleText, railW / 2 + size * 0.36, ph - TOP - tw, { f: TF, size, color: white, rotate: 90 });
      }
    }
    if (framed) p.drawRectangle({ x: X - 6, y: BOTTOM - 8, width: W + 12, height: ph - TOP + 6 - (BOTTOM - 8), borderColor: ink, borderWidth: 1 });
  });

  const bytes = await doc.save();
  return { bytes, pages: pages.length, missing: [...missing] };

  // ---------------------------------------------------------------------
  /** Thermal roll: one long page, cropped to the content. */
  async function renderRoll(): Promise<RenderResult> {
    const small = fs - 0.8;
    const dash = () => {
      y -= 4;
      line(X, y, X + W, y, 0.6, ink, [2, 1.6]);
      y -= fs + 3;
    };
    const center = (s: string, f: PDFFont = R, size = fs, color: RGB = ink) => {
      for (const l of wrap(s, f, size, W)) {
        text(page, l, X, y, { f, size, color, align: "center", w: W });
        y -= size * 1.32;
      }
    };
    const pair = (k2: string, v: string, o: { f?: PDFFont; size?: number } = {}) => {
      const size = o.size ?? fs;
      const vw = width(v, o.f ?? R, size);
      const kLines = wrap(k2, o.f ?? R, size, Math.max(30, W - vw - 6));
      kLines.forEach((l, i) => text(page, l, X, y - i * size * 1.3, { f: o.f, size }));
      text(page, v, X, y, { f: o.f, size, align: "right", w: W, fit: true });
      y -= kLines.length * size * 1.3;
    };
    y -= 4;
    if (logo) {
      const s = fit(logo, W * 0.6, 44);
      page.drawImage(logo, { x: X + (W - s.width) / 2, y: y - s.height, ...s });
      y -= s.height + 8;
    }
    y -= fs + 2;
    if (d.from.name.trim()) center(d.from.name.trim(), B, fs + 3);
    for (const l of d.from.address.trim().split("\n").filter((s) => s.trim())) center(l.trim(), R, small, body);
    const taxLabel = d.taxMode === "gst" ? "GSTIN" : d.taxMode === "vat" ? "VAT no." : "Tax ID";
    if (d.from.taxId.trim()) center(`${taxLabel}: ${d.from.taxId.trim().toUpperCase()}`, R, small, body);
    if (d.from.phone.trim()) center(`Tel: ${d.from.phone.trim()}`, R, small, body);
    dash();
    center(d.title.toUpperCase(), B, fs + 1.5);
    y -= 2;
    for (const [k2, v] of meta) pair(k2, v, { size: small });
    if (d.to.name.trim()) pair(cfg.toLabel, d.to.name.trim(), { size: small });
    if (d.to.taxId.trim()) pair(taxLabel, d.to.taxId.trim().toUpperCase(), { size: small });
    if (d.to.phone.trim()) pair("Phone", d.to.phone.trim(), { size: small });
    dash();
    pair("Item", "Amount", { f: B });
    dash();
    d.items.forEach((it, i) => {
      for (const l of wrap(it.description || "Item", R, fs, W)) {
        text(page, l, X, y, { size: fs });
        y -= fs * 1.3;
      }
      const left2 = `  ${docNum(it.qty, cur)}${it.unit ? ` ${it.unit}` : ""} x ${plain(it.rate)}${isGst && it.code.trim() ? `  HSN ${it.code.trim()}` : ""}${it.discountPct ? `  -${docNum(it.discountPct, cur)}%` : ""}`;
      const amt = plain(L_(i));
      text(page, left2, X, y, { size: small, color: body });
      text(page, amt, X, y, { size: fs, align: "right", w: W, fit: true });
      y -= fs * 1.5;
    });
    dash();
    const sub2: [string, string][] = [["Subtotal", plain(t.gross)]];
    if (t.discount > 0) sub2.push(["Discount", `-${plain(t.discount)}`]);
    for (const r of t.taxRows) sub2.push([d.pricesIncludeTax ? `${r.label} (incl.)` : r.label, plain(r.amount)]);
    if (t.shipping > 0) sub2.push(["Other charges", plain(t.shipping)]);
    if (t.roundOff !== 0) sub2.push(["Round off", `${t.roundOff > 0 ? "+" : "-"}${plain(Math.abs(t.roundOff))}`]);
    for (const [k2, v] of sub2) pair(k2, v, { size: small });
    y -= 3;
    pair(cfg.totalLabel.toUpperCase(), money(t.total), { f: B, size: fs + 2.5 });
    y -= 2;
    if (cfg.paidLabel && t.paid > 0) {
      pair(cfg.paidLabel, money(t.paid), { size: small });
      if (t.balance > 0) pair(cfg.balanceLabel, money(t.balance), { f: B, size: small });
      else if (t.balance < 0) pair("Change", money(-t.balance), { size: small });
    }
    if (t.qty) pair("Items / qty", `${d.items.length} / ${docNum(t.qty, cur)}`, { size: small });
    if (d.showWords && t.total !== 0) {
      try {
        const words = amountToWords(Math.abs(t.total).toFixed(2), { currency: cur, only: true });
        y -= 2;
        for (const l of wrap(words, R, small, W)) {
          text(page, l, X, y, { size: small, color: body });
          y -= small * 1.3;
        }
      } catch {
        /* skip words for unsupported amounts */
      }
    }
    if (isGst && t.groups.some((g) => g.tax > 0)) {
      dash();
      text(page, "GST SUMMARY", X, y, { f: B, size: small });
      y -= small * 1.5;
      for (const g of t.groups) {
        if (!g.tax) continue;
        pair(`GST ${docNum(g.rate, cur)}% on ${plain(g.taxable)}`, plain(g.tax), { size: small });
        text(page, t.interState ? `  IGST ${plain(g.igst)}` : `  CGST ${plain(g.cgst)}  SGST ${plain(g.sgst)}`, X, y, { size: small - 0.4, color: muted });
        y -= small * 1.35;
      }
    }
    if (cfg.paidLabel && t.total > 0 && t.paid >= t.total) {
      y -= 4;
      center("*** PAID ***", B, fs + 1);
    }
    dash();
    if (d.notes.trim()) center(d.notes.trim(), B, fs);
    if (d.terms.trim()) {
      y -= 2;
      center(d.terms.trim(), R, small - 0.4, body);
    }
    if (d.bank.upi.trim() && d.showBank && cfg.bank) center(`UPI: ${d.bank.upi.trim()}`, R, small, body);
    y -= 4;
    center("Computer-generated receipt", R, small - 0.6, muted);
    const bottom = y - MR;
    page.setMediaBox(0, bottom, pw, ph - bottom);
    page.setCropBox(0, bottom, pw, ph - bottom);
    const out = await doc.save();
    return { bytes: out, pages: 1, missing: [...missing] };
  }
  function L_(i: number) {
    return t.lines[i]?.amount ?? 0;
  }
}
