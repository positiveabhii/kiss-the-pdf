import type { PDFFont, PDFImage, PDFPage, RGB } from "pdf-lib";
import { amountToWords } from "../words/words";
import { KINDS, stateName, type DocData, type Totals } from "./model";

/**
 * Lays out a business document as a real PDF with pdf-lib. The same bytes
 * drive the on-screen preview (rendered with pdf.js), the download and
 * printing, so what you see is exactly what you send.
 */

const fontCache: Record<string, Promise<ArrayBuffer>> = {};
function loadFont(name: "Regular" | "Bold"): Promise<ArrayBuffer> {
  fontCache[name] ??= fetch(`/fonts/NotoSans-${name}.ttf`).then((r) => {
    if (!r.ok) throw new Error("Couldn't load the PDF font. Check your connection and try again.");
    return r.arrayBuffer();
  });
  return fontCache[name];
}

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

export type RenderResult = { bytes: Uint8Array; pages: number; missing: string[] };

type Col = { label: string; w: number; align: "left" | "right" | "center"; cell: (i: number) => string };

export async function renderDocument(d: DocData, t: Totals, fonts?: { regular: ArrayBuffer | Uint8Array; bold: ArrayBuffer | Uint8Array }): Promise<RenderResult> {
  const [{ PDFDocument, rgb, degrees }, fontkit, reg, bold] = await Promise.all([
    import("pdf-lib"),
    import("@pdf-lib/fontkit").then((m) => m.default),
    fonts?.regular ?? loadFont("Regular"),
    fonts?.bold ?? loadFont("Bold"),
  ]);
  const cfg = KINDS[d.kind];
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  // Full fonts, not subsets: pdf-lib's subsetting drops glyphs in Apple's PDF renderer (Preview, iOS Mail).
  const R = await doc.embedFont(reg, { subset: false });
  const B = await doc.embedFont(bold, { subset: false });
  const glyphs = new Set(R.getCharacterSet());
  const missing = new Set<string>();

  doc.setTitle(`${d.title} ${d.number}`.trim());
  doc.setCreator("KissThePDF");
  doc.setProducer("KissThePDF (pdf-lib)");
  if (d.from.name) doc.setAuthor(d.from.name);

  const [pw, ph] = d.pageSize === "Letter" ? [612, 792] : [595.28, 841.89];
  const M = 40;
  const W = pw - M * 2;
  const FOOT = 34;

  const [ar, ag, ab] = hexToRgb(d.accent);
  const accent = rgb(ar, ag, ab);
  const soft = rgb(1 - (1 - ar) * 0.1, 1 - (1 - ag) * 0.1, 1 - (1 - ab) * 0.1);
  const ink = rgb(0.11, 0.11, 0.13);
  const muted = rgb(0.42, 0.43, 0.47);
  const hair = rgb(0.86, 0.86, 0.88);
  const zebra = rgb(0.965, 0.965, 0.972);
  const white = rgb(1, 1, 1);
  const tpl = d.template;
  const cur = d.currency;
  const money = (v: number) => docMoney(v, cur);
  const plain = (v: number) => docMoney(v, cur, false);

  /** Normalises whitespace and swaps characters the font can't draw for "?" (and remembers them). */
  const clean = (s: string) => {
    let out = "";
    for (const ch of s.replace(/\r/g, "").replace(/\t/g, "    ")) {
      const cp = ch.codePointAt(0)!;
      // Scripts that need shaping (Indic, Arabic, Hebrew, Thai…) can't be laid out correctly by pdf-lib.
      const complex = (cp >= 0x0590 && cp < 0x1000) || (cp >= 0x1780 && cp < 0x18b0) || (cp >= 0x1cd0 && cp < 0x1d00) || (cp >= 0xa8e0 && cp < 0xa900) || cp === 0x200c || cp === 0x200d;
      if (cp <= 32 || (glyphs.has(cp) && !complex)) out += ch;
      else {
        missing.add(ch);
        out += "?";
      }
    }
    return out;
  };

  function wrap(text: string, f: PDFFont, size: number, maxW: number): string[] {
    const out: string[] = [];
    for (const para of clean(text).split("\n")) {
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

  let page: PDFPage = doc.addPage([pw, ph]);
  let y = ph - M;

  type TextOpts = { f?: PDFFont; size?: number; color?: RGB; align?: "left" | "right" | "center"; w?: number; rotate?: number };
  function text(p: PDFPage, s: string, x: number, yy: number, o: TextOpts = {}) {
    const f = o.f ?? R;
    const size = o.size ?? 9;
    const str = clean(s);
    if (!str) return;
    const tw = f.widthOfTextAtSize(str, size);
    const xx = o.align === "right" ? x + (o.w ?? 0) - tw : o.align === "center" ? x + ((o.w ?? 0) - tw) / 2 : x;
    p.drawText(str, { x: xx, y: yy, size, font: f, color: o.color ?? ink, rotate: o.rotate ? degrees(o.rotate) : undefined });
  }
  /** Wrapped paragraph starting at baseline `yy`; returns the height used. */
  function para(s: string, x: number, yy: number, w: number, o: TextOpts & { lh?: number } = {}): number {
    const size = o.size ?? 9;
    const lh = o.lh ?? size * 1.38;
    const lines = wrap(s, o.f ?? R, size, w);
    lines.forEach((l, i) => text(page, l, x, yy - i * lh, o));
    return lines.length * lh;
  }
  function paraHeight(s: string, w: number, size = 9, f: PDFFont = R, lh = size * 1.38) {
    return wrap(s, f, size, w).length * lh;
  }
  function newPage() {
    page = doc.addPage([pw, ph]);
    y = ph - M;
  }
  function need(h: number): boolean {
    if (y - h < M + FOOT) {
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

  // ---------- Meta (number, dates, references) ----------
  const isGst = d.taxMode === "gst" && cfg.taxes;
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

  function partyLines(p: DocData["from"], gstState: boolean): { s: string; bold?: boolean }[] {
    const out: { s: string; bold?: boolean }[] = [];
    if (p.name.trim()) out.push({ s: p.name.trim(), bold: true });
    if (p.address.trim()) for (const l of p.address.trim().split("\n")) out.push({ s: l });
    if (p.taxId.trim()) out.push({ s: `${d.taxMode === "gst" ? "GSTIN" : d.taxMode === "vat" ? "VAT no." : "Tax ID"}: ${p.taxId.trim().toUpperCase()}` });
    if (gstState && p.state) out.push({ s: `State: ${stateName(p.state)} (${p.state})` });
    if (p.email.trim()) out.push({ s: p.email.trim() });
    if (p.phone.trim()) out.push({ s: p.phone.trim() });
    return out;
  }
  /** Draws a party block; returns height. */
  function party(label: string, p: DocData["from"], x: number, yy: number, w: number, labelColor: RGB): number {
    let h = 0;
    text(page, label.toUpperCase(), x, yy, { f: B, size: 7.5, color: labelColor });
    h += 13;
    const lines = partyLines(p, isGst);
    if (!lines.length) {
      text(page, "—", x, yy - h, { color: muted });
      return h + 12;
    }
    for (const l of lines) {
      const size = l.bold ? 10.5 : 9;
      h += para(l.s, x, yy - h - (l.bold ? 1 : 0), w, { f: l.bold ? B : R, size, color: l.bold ? ink : rgb(0.25, 0.25, 0.28) }) + (l.bold ? 2 : 0);
    }
    return h;
  }
  function partyHeight(p: DocData["from"], w: number) {
    const lines = partyLines(p, isGst);
    if (!lines.length) return 25;
    return 13 + lines.reduce((s, l) => s + paraHeight(l.s, w, l.bold ? 10.5 : 9, l.bold ? B : R) + (l.bold ? 2 : 0), 0);
  }

  const parties: { label: string; p: DocData["from"] }[] = [{ label: cfg.toLabel, p: d.to }];
  if (cfg.shipToLabel && d.showShipTo) parties.push({ label: cfg.shipToLabel, p: d.shipTo });

  // ---------- Header ----------
  if (tpl === "modern") {
    const bandH = 92;
    page.drawRectangle({ x: 0, y: ph - bandH, width: pw, height: bandH, color: accent });
    text(page, d.title.toUpperCase(), M, ph - 46, { f: B, size: 24, color: white });
    text(page, d.number ? `No. ${d.number}` : "", M, ph - 66, { size: 10, color: white });
    if (logo) {
      const s = fit(logo, 130, 52);
      page.drawRectangle({ x: pw - M - s.width - 12, y: ph - bandH / 2 - s.height / 2 - 6, width: s.width + 12, height: s.height + 12, color: white });
      page.drawImage(logo, { x: pw - M - s.width - 6, y: ph - bandH / 2 - s.height / 2, ...s });
    } else if (d.from.name.trim()) {
      text(page, d.from.name.trim(), M, ph - 50, { f: B, size: 14, color: white, align: "right", w: W });
    }
    y = ph - bandH - 22;
    // Meta strip
    const perRow = 4;
    const cw = W / perRow;
    const rows = Math.ceil(meta.length / perRow);
    page.drawRectangle({ x: M, y: y - rows * 30 + 6, width: W, height: rows * 30 + 6, color: soft });
    meta.forEach(([k, v], i) => {
      const cx = M + 10 + (i % perRow) * cw;
      const cy = y - 6 - Math.floor(i / perRow) * 30;
      text(page, k.toUpperCase(), cx, cy - 4, { f: B, size: 6.8, color: accent });
      text(page, wrap(v, B, 9.5, cw - 16)[0] ?? "", cx, cy - 16, { f: B, size: 9.5 });
    });
    y -= rows * 30 + 22;
    // From + parties
    const cols = [{ label: cfg.fromLabel, p: d.from }, ...parties];
    const pw2 = (W - (cols.length - 1) * 18) / cols.length;
    const hs = cols.map((c, i) => party(c.label, c.p, M + i * (pw2 + 18), y, pw2, accent));
    y -= Math.max(...hs) + 16;
  } else {
    // Classic and minimal share a two-column header.
    const leftW = W * 0.52;
    const metaW = 220;
    const top = y;
    let ly = top;
    if (logo) {
      const s = fit(logo, 150, 60);
      page.drawImage(logo, { x: M, y: ly - s.height, ...s });
      ly -= s.height + 12;
    }
    const fromLines = partyLines(d.from, isGst);
    fromLines.forEach((l, i) => {
      const big = i === 0 && !!l.bold;
      const size = big ? (logo ? 11.5 : tpl === "minimal" ? 15 : 16) : 9;
      const lh = size * 1.3;
      const f = big ? B : R;
      para(l.s, M, ly - size * 0.85, leftW, { f, size, lh, color: big ? ink : rgb(0.3, 0.3, 0.33) });
      ly -= wrap(l.s, f, size, leftW).length * lh + (big ? 3 : 0);
    });
    if (fromLines.length) ly -= 6;

    let ry = top;
    const tSize = tpl === "minimal" ? 24 : 22;
    ry -= tSize * 0.8;
    text(page, tpl === "minimal" ? d.title : d.title.toUpperCase(), M + W - 300, ry, { f: tpl === "minimal" ? R : B, size: tSize, color: tpl === "minimal" ? ink : accent, align: "right", w: 300 });
    ry -= 20;
    for (const [k, v] of meta) {
      const vLines = wrap(v, B, 9, metaW - 100);
      text(page, k, M + W - metaW, ry, { size: 8.5, color: muted });
      vLines.forEach((l, i) => text(page, l, M + W - metaW + 90, ry - i * 12, { f: B, size: 9, align: "right", w: metaW - 90 }));
      ry -= 12 * vLines.length + 2;
    }
    y = Math.min(ly, ry) - 8;
    if (tpl === "classic") page.drawRectangle({ x: M, y: y - 2.5, width: W, height: 2.5, color: accent });
    else page.drawLine({ start: { x: M, y }, end: { x: M + W, y }, thickness: 0.6, color: ink });
    y -= 22;
    const colW = parties.length > 1 ? (W - 24) / 2 : W * 0.55;
    const hs = parties.map((c, i) => party(c.label, c.p, M + i * (colW + 24), y, colW, tpl === "minimal" ? muted : accent));
    y -= Math.max(...hs) + 18;
  }

  // ---------- Items table ----------
  const sym = currencySymbol(cur);
  const anyDiscount = d.items.some((it) => it.discountPct > 0);
  const taxOn = cfg.taxes && d.taxMode !== "none";
  const taxCol = d.taxMode === "gst" ? "GST" : d.taxMode === "vat" ? "VAT" : "Tax";
  const anyCode = d.items.some((it) => it.code.trim());
  const L = t.lines;
  const cols: Col[] = [{ label: "#", w: 20, align: "left", cell: (i) => String(i + 1) }];
  const mode = cfg.itemMode;
  if (mode === "time" || mode === "expense") cols.push({ label: "Date", w: 66, align: "left", cell: (i) => docDate(d.items[i].date) });
  if (mode === "expense") cols.push({ label: "Category", w: 92, align: "left", cell: (i) => d.items[i].category });
  cols.push({ label: mode === "time" ? "Work" : mode === "packing" ? "Item" : "Description", w: 0, align: "left", cell: (i) => d.items[i].description });
  if (mode === "standard" && isGst && anyCode) cols.push({ label: "HSN/SAC", w: 56, align: "left", cell: (i) => d.items[i].code });
  if (mode === "packing") {
    cols.push({ label: "SKU", w: 96, align: "left", cell: (i) => d.items[i].code });
    cols.push({ label: "Qty", w: 64, align: "right", cell: (i) => `${docNum(d.items[i].qty, cur)}${d.items[i].unit ? ` ${d.items[i].unit}` : ""}` });
    cols.push({ label: "Packed", w: 48, align: "center", cell: () => "" });
  }
  if (mode === "standard" || mode === "time") {
    cols.push({ label: mode === "time" ? "Hours" : "Qty", w: 44, align: "right", cell: (i) => docNum(d.items[i].qty, cur) });
    cols.push({ label: `Rate (${sym})`, w: 72, align: "right", cell: (i) => plain(d.items[i].rate) });
    if (mode === "standard" && anyDiscount) cols.push({ label: "Disc.", w: 40, align: "right", cell: (i) => (d.items[i].discountPct ? `${docNum(d.items[i].discountPct, cur)}%` : "") });
    if (taxOn) cols.push({ label: `${taxCol} %`, w: 42, align: "right", cell: (i) => `${docNum(d.items[i].taxPct, cur)}%` });
    cols.push({ label: `Amount (${sym})`, w: 84, align: "right", cell: (i) => plain(L[i].amount) });
  }
  if (mode === "expense") cols.push({ label: `Amount (${sym})`, w: 90, align: "right", cell: (i) => plain(L[i].gross) });
  const fixed = cols.reduce((s, c) => s + c.w, 0);
  const flex = cols.find((c) => c.w === 0)!;
  flex.w = W - fixed;
  const PAD = 6;

  function tableHeader() {
    const h = 20;
    if (tpl === "classic") page.drawRectangle({ x: M, y: y - h, width: W, height: h, color: accent });
    else if (tpl === "modern") page.drawRectangle({ x: M, y: y - h, width: W, height: h, color: soft });
    let x = M;
    for (const c of cols) {
      text(page, c.label.toUpperCase(), x + PAD, y - 13.5, { f: B, size: 7.2, color: tpl === "classic" ? white : tpl === "modern" ? accent : muted, align: c.align, w: c.w - PAD * 2 });
      x += c.w;
    }
    if (tpl !== "classic") page.drawLine({ start: { x: M, y: y - h }, end: { x: M + W, y: y - h }, thickness: tpl === "minimal" ? 0.8 : 1.2, color: tpl === "minimal" ? ink : accent });
    y -= h;
  }

  need(60);
  tableHeader();
  const items = d.items.length ? d.items : [];
  items.forEach((it, i) => {
    const cells = cols.map((c) => wrap(c.cell(i), c === flex ? R : R, 9, c.w - PAD * 2));
    // A second muted line under the description: item code (non-GST) or unit.
    const sub = mode === "standard" && it.code.trim() && !(isGst && anyCode) ? `Code: ${it.code.trim()}` : "";
    const lines = Math.max(...cells.map((c) => c.length)) + (sub ? 1 : 0);
    const rowH = lines * 12.4 + 9;
    if (need(rowH)) tableHeader();
    if (tpl === "classic" && i % 2 === 1) page.drawRectangle({ x: M, y: y - rowH, width: W, height: rowH, color: zebra });
    let x = M;
    cols.forEach((c, ci) => {
      cells[ci].forEach((l, li) => text(page, l, x + PAD, y - 14 - li * 12.4, { size: 9, align: c.align, w: c.w - PAD * 2, f: c === flex ? R : R, color: c.label === "#" ? muted : ink }));
      if (c === flex && sub) text(page, sub, x + PAD, y - 14 - cells[ci].length * 12.4, { size: 7.8, color: muted });
      if (c.label === "Packed") page.drawRectangle({ x: x + c.w / 2 - 5, y: y - 17, width: 10, height: 10, borderColor: ink, borderWidth: 0.8 });
      x += c.w;
    });
    y -= rowH;
    if (tpl !== "classic") page.drawLine({ start: { x: M, y }, end: { x: M + W, y }, thickness: 0.5, color: hair });
  });
  if (!items.length) {
    text(page, "No items yet.", M + PAD, y - 16, { color: muted });
    y -= 24;
  }
  if (tpl === "classic") page.drawLine({ start: { x: M, y }, end: { x: M + W, y }, thickness: 0.8, color: hair });
  y -= 14;

  // ---------- Totals + left column (words, category summary, bank) ----------
  const totW = 236;
  const leftW = W - totW - 24;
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
    if (taxOn && (t.discount > 0 || d.pricesIncludeTax)) rows.push({ k: d.pricesIncludeTax ? "Taxable value" : "Taxable amount", v: money(t.taxable) });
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
  const totalsH = rows.reduce((s, r) => s + (r.big ? 28 : 17), 0) + 4;

  type Block = { h: number; draw: (x: number, yy: number) => void };
  const left: Block[] = [];
  const blockTitle = (s: string, x: number, yy: number) => text(page, s.toUpperCase(), x, yy, { f: B, size: 7.5, color: tpl === "minimal" ? muted : accent });
  if (d.showWords && mode !== "packing" && t.total !== 0) {
    let words = "";
    try {
      words = amountToWords(Math.abs(t.total).toFixed(2), { currency: cur, only: true });
    } catch {
      words = "";
    }
    if (words) {
      const h = 13 + paraHeight(words, leftW, 9, B);
      left.push({ h: h + 10, draw: (x, yy) => { blockTitle("Amount in words", x, yy); para(words, x, yy - 13, leftW, { f: B, size: 9 }); } });
    }
  }
  if (mode === "expense" && t.byCategory.length > 0) {
    const h = 13 + t.byCategory.length * 13;
    left.push({
      h: h + 10,
      draw: (x, yy) => {
        blockTitle("By category", x, yy);
        t.byCategory.forEach((c, i) => {
          text(page, c.category, x, yy - 13 - i * 13, { size: 9 });
          text(page, money(c.amount), x, yy - 13 - i * 13, { size: 9, align: "right", w: Math.min(leftW, 220) });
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
    const h = 13 + bankLines.length * 12.5;
    left.push({
      h: h + 10,
      draw: (x, yy) => {
        blockTitle(mode === "expense" ? "Reimburse to" : "Payment details", x, yy);
        bankLines.forEach(([k, v], i) => {
          text(page, k, x, yy - 13 - i * 12.5, { size: 8.5, color: muted });
          text(page, v, x + 74, yy - 13 - i * 12.5, { size: 9, f: B });
        });
      },
    });
  }
  const leftH = left.reduce((s, bl) => s + bl.h, 0);
  need(Math.max(totalsH, leftH) + 8);
  const top = y;
  let ty = top;
  const tx = M + W - totW;
  for (const r of rows) {
    if (r.big) {
      const h = 26;
      if (tpl === "classic") page.drawRectangle({ x: tx, y: ty - h + 2, width: totW, height: h, color: accent });
      else if (tpl === "modern") page.drawRectangle({ x: tx, y: ty - h + 2, width: totW, height: h, color: soft });
      else page.drawLine({ start: { x: tx, y: ty + 2 }, end: { x: tx + totW, y: ty + 2 }, thickness: 0.8, color: ink });
      const color = tpl === "classic" ? white : tpl === "modern" ? accent : ink;
      text(page, r.k, tx + 8, ty - 15, { f: B, size: 10, color });
      text(page, r.v, tx, ty - 15.5, { f: B, size: 12, color, align: "right", w: totW - 8 });
      ty -= h + 2;
    } else {
      text(page, r.k, tx + 8, ty - 11, { size: 9, color: r.strong ? ink : muted, f: r.strong ? B : R });
      text(page, r.v, tx, ty - 11, { size: 9, align: "right", w: totW - 8, f: r.strong ? B : R });
      ty -= 17;
    }
  }
  // "PAID" stamp under the totals of settled receipts and invoices.
  if (cfg.paidLabel && t.total > 0 && t.paid >= t.total && mode !== "expense") {
    const sx = tx + totW - 96;
    const sy = ty - 34;
    page.drawRectangle({ x: sx, y: sy, width: 84, height: 30, borderColor: accent, borderWidth: 2, rotate: degrees(8), borderOpacity: 0.85 });
    text(page, "PAID", sx + 15, sy + 10, { f: B, size: 17, color: accent, rotate: 8 });
    ty -= 46;
  }
  let ly2 = top - 2;
  for (const bl of left) {
    bl.draw(M, ly2 - 8);
    ly2 -= bl.h;
  }
  y = Math.min(ty, ly2) - 10;

  // ---------- GST rate-wise summary ----------
  if (isGst && t.groups.some((g) => g.tax > 0)) {
    const gcols = t.interState ? ["Rate", "Taxable value", "IGST", "Total tax"] : ["Rate", "Taxable value", "CGST", "SGST", "Total tax"];
    const cw = W / gcols.length;
    const h = 16 + t.groups.length * 15 + 8;
    need(h + 18);
    blockTitle("GST summary", M, y);
    y -= 8;
    page.drawLine({ start: { x: M, y }, end: { x: M + W, y }, thickness: 0.6, color: hair });
    gcols.forEach((c, i) => text(page, c.toUpperCase(), M + i * cw + 4, y - 11, { f: B, size: 7, color: muted, align: i ? "right" : "left", w: cw - 8 }));
    y -= 16;
    for (const g of t.groups) {
      const vals = t.interState ? [`${docNum(g.rate, cur)}%`, plain(g.taxable), plain(g.igst), plain(g.tax)] : [`${docNum(g.rate, cur)}%`, plain(g.taxable), plain(g.cgst), plain(g.sgst), plain(g.tax)];
      vals.forEach((v, i) => text(page, v, M + i * cw + 4, y - 11, { size: 8.5, align: i ? "right" : "left", w: cw - 8 }));
      y -= 15;
    }
    page.drawLine({ start: { x: M, y: y + 2 }, end: { x: M + W, y: y + 2 }, thickness: 0.6, color: hair });
    y -= 12;
  }

  // ---------- Notes and terms ----------
  for (const [label, body] of [
    ["Notes", d.notes],
    ["Terms and conditions", d.terms],
  ] as const) {
    if (!body.trim()) continue;
    const lines = wrap(body.trim(), R, 8.8, W);
    need(13 + Math.min(lines.length, 3) * 12.2 + 6);
    blockTitle(label, M, y);
    y -= 13;
    for (const l of lines) {
      need(12.2);
      text(page, l, M, y, { size: 8.8, color: rgb(0.27, 0.27, 0.3) });
      y -= 12.2;
    }
    y -= 10;
  }

  // ---------- Signatures ----------
  const leftSign: Partial<Record<DocData["kind"], string>> = {
    quotation: "Customer acceptance",
    "purchase-order": "Vendor acceptance",
    "packing-slip": "Received in good condition by",
    "expense-report": "Approved by",
  };
  const rightLabel = d.kind === "expense-report" ? "Employee signature" : "Authorised signatory";
  const showRight = !!(signature || d.signatory.trim() || d.kind !== "packing-slip");
  const sigH = 78;
  need(sigH);
  const sy = y - sigH + 18;
  if (leftSign[d.kind]) {
    page.drawLine({ start: { x: M, y: sy }, end: { x: M + 180, y: sy }, thickness: 0.7, color: muted });
    text(page, leftSign[d.kind]!, M, sy - 12, { size: 8.5, color: muted });
    text(page, "Name, signature and date", M, sy - 23, { size: 7.5, color: muted });
  }
  if (showRight) {
    const sx = M + W - 180;
    if (d.from.name.trim() && d.kind !== "expense-report") text(page, `For ${d.from.name.trim()}`, sx, y - 2, { f: B, size: 8.5, align: "right", w: 180 });
    if (signature) {
      const s = fit(signature, 150, 42);
      page.drawImage(signature, { x: sx + 180 - s.width, y: sy + 4, ...s });
    }
    page.drawLine({ start: { x: sx, y: sy }, end: { x: sx + 180, y: sy }, thickness: 0.7, color: muted });
    if (d.signatory.trim()) {
      text(page, d.signatory.trim(), sx, sy - 12, { f: B, size: 9, align: "right", w: 180 });
      text(page, rightLabel, sx, sy - 23, { size: 7.5, color: muted, align: "right", w: 180 });
    } else text(page, rightLabel, sx, sy - 12, { size: 8.5, color: muted, align: "right", w: 180 });
  }
  y -= sigH;

  // ---------- Footer on every page ----------
  const pages = doc.getPages();
  pages.forEach((p, i) => {
    const label = `${d.title} ${d.number}`.trim();
    if (tpl === "modern") p.drawRectangle({ x: 0, y: 0, width: pw, height: 4, color: accent });
    text(p, label, M, 22, { size: 7.5, color: muted });
    if (pages.length > 1) text(p, `Page ${i + 1} of ${pages.length}`, M, 22, { size: 7.5, color: muted, align: "right", w: W });
    else if (d.kind === "invoice" || d.kind === "bill" || d.kind === "receipt") text(p, "This is a computer-generated document.", M, 22, { size: 7.5, color: muted, align: "right", w: W });
  });

  const bytes = await doc.save();
  return { bytes, pages: pages.length, missing: [...missing] };
}
