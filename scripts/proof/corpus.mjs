// Builds the benchmark corpus in public/proof/corpus/ from public-domain
// sources (downloaded once into a temp cache) and our own bundled OFL fonts.
// Every input is legally publishable; each file's source and licence is
// written to src/content/proof/corpus.json.
//
//   node scripts/proof/corpus.mjs            build missing files only
//   node scripts/proof/corpus.mjs --force    rebuild everything
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, PDFHexString, PDFName, PDFNull, rgb } from "pdf-lib";

import { ROOT, CORPUS_DIR, CONTENT_DIR } from "./lib/paths.mjs";

const FORCE = process.argv.includes("--force");
const CACHE = join(tmpdir(), "kissthepdf-proof-sources");
mkdirSync(CACHE, { recursive: true });
mkdirSync(CORPUS_DIR, { recursive: true });

// ---------------------------------------------------------------- sources

const SOURCES = {
  constitution: {
    url: "https://www.gutenberg.org/cache/epub/5/pg5.txt",
    title: "The Constitution of the United States of America (1787)",
    licence: "Public domain (US government work, 1787). Text transcribed by Project Gutenberg (eBook #5); Project Gutenberg header, footer and trademark removed.",
  },
  pride: {
    url: "https://www.gutenberg.org/cache/epub/1342/pg1342.txt",
    title: "Jane Austen, Pride and Prejudice (1813)",
    licence: "Public domain (published 1813). Text transcribed by Project Gutenberg (eBook #1342); Project Gutenberg header, footer, preface and illustration captions removed.",
  },
};

// NASA imagery is not copyrighted (NASA Media Usage Guidelines, nasa.gov/nasa-brand-center/images-and-media).
const NASA = ["as17-148-22727", "iss040e081008", "as08-14-2383", "as11-40-5903", "PIA12348", "GSFC_20171208_Archive_e000056"];
const NASA_LICENCE = "Public domain: NASA imagery is not subject to copyright in the United States (NASA Media Usage Guidelines).";

async function cached(name, url) {
  const p = join(CACHE, name);
  if (!existsSync(p)) {
    const res = await fetch(url, { headers: { "user-agent": "proof-corpus-builder" } });
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
    writeFileSync(p, Buffer.from(await res.arrayBuffer()));
  }
  return readFileSync(p);
}

async function nasaImage(id, size) {
  return cached(`${id}~${size}.jpg`, `https://images-assets.nasa.gov/image/${id}/${id}~${size}.jpg`);
}

async function nasaMeta(id) {
  const raw = await cached(`${id}.json`, `https://images-api.nasa.gov/search?nasa_id=${encodeURIComponent(id)}`);
  const d = JSON.parse(raw.toString("utf8")).collection.items[0].data[0];
  return { id, title: d.title, description: String(d.description ?? "").replace(/\s+/g, " "), center: d.center, date: String(d.date_created).slice(0, 10) };
}

function gutenbergBody(raw) {
  const t = raw.toString("utf8").replace(/\r\n/g, "\n");
  const start = t.indexOf("\n", t.indexOf("*** START OF")) + 1;
  const end = t.indexOf("*** END OF");
  return t.slice(start, end);
}

const sha256 = (b) => createHash("sha256").update(b).digest("hex");

// ---------------------------------------------------------------- layout helpers

const font = (rel) => readFileSync(join(ROOT, "public", rel));

function wrap(text, f, size, width) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (f.widthOfTextAtSize(next, size) > width && line) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** Flat document outline (bookmarks), one entry per { title, page }. */
function addOutline(pdf, items) {
  const ctx = pdf.context;
  const root = ctx.nextRef();
  const refs = items.map(() => ctx.nextRef());
  const pages = pdf.getPages();
  items.forEach((it, i) => {
    const entry = {
      Title: PDFHexString.fromText(it.title),
      Parent: root,
      Dest: ctx.obj([pages[it.page].ref, PDFName.of("XYZ"), PDFNull, PDFNull, PDFNull]),
    };
    if (i > 0) entry.Prev = refs[i - 1];
    if (i < items.length - 1) entry.Next = refs[i + 1];
    ctx.assign(refs[i], ctx.obj(entry));
  });
  ctx.assign(root, ctx.obj({ Type: "Outlines", First: refs[0], Last: refs[refs.length - 1], Count: items.length }));
  pdf.catalog.set(PDFName.of("Outlines"), root);
}

function meta(pdf, title) {
  pdf.setTitle(title);
  pdf.setAuthor("KissThePDF benchmark corpus");
  pdf.setProducer("pdf-lib (scripts/proof/corpus.mjs)");
  const fixed = new Date("2026-12-01T00:00:00Z");
  pdf.setCreationDate(fixed);
  pdf.setModificationDate(fixed);
}

/** A simple flowing-text writer: headings, paragraphs, page breaks, footers. */
function flow(pdf, { size, margin, fonts, body = 10.5, leading = 1.45, footer }) {
  const [W, H] = size;
  let page = null;
  let y = 0;
  const outline = [];
  const newPage = () => {
    page = pdf.addPage(size);
    y = H - margin;
    if (footer) {
      const label = footer(pdf.getPageCount());
      page.drawText(label, { x: W / 2 - fonts.r.widthOfTextAtSize(label, 8) / 2, y: margin / 2, size: 8, font: fonts.r, color: rgb(0.4, 0.4, 0.4) });
    }
  };
  const need = (h) => {
    if (!page || y - h < margin) newPage();
  };
  return {
    outline,
    get page() {
      return page;
    },
    get y() {
      return y;
    },
    set y(v) {
      y = v;
    },
    need,
    newPage,
    heading(text, hs, { bookmark = false, before = 0.9, color = rgb(0.08, 0.1, 0.16) } = {}) {
      need(hs * 3.2);
      y -= hs * before;
      if (bookmark) outline.push({ title: text, page: pdf.getPageCount() - 1 });
      for (const l of wrap(text, fonts.b, hs, W - 2 * margin)) {
        y -= hs * 1.2;
        page.drawText(l, { x: margin, y, size: hs, font: fonts.b, color });
      }
      y -= hs * 0.5;
    },
    para(text, { indent = 0, f = fonts.r, s = body, gap = 0.6 } = {}) {
      const lines = wrap(text, f, s, W - 2 * margin - indent);
      for (const l of lines) {
        need(s * leading);
        y -= s * leading;
        page.drawText(l, { x: margin + indent, y, size: s, font: f, color: rgb(0.1, 0.1, 0.12) });
      }
      y -= s * gap;
    },
  };
}

// ---------------------------------------------------------------- 1. text report

async function buildReport() {
  const text = gutenbergBody(await cached("pg5.txt", SOURCES.constitution.url));
  const from = text.indexOf("THE CONSTITUTION OF THE UNITED STATES OF AMERICA, 1787");
  const lines = text.slice(from).split("\n");
  // Parse into blocks: articles, sections, paragraphs; and the signers list.
  const blocks = [];
  let para = [];
  const flush = () => {
    if (para.length) blocks.push({ t: "p", s: para.join(" ").replace(/\s+/g, " ").trim() });
    para = [];
  };
  let signers = null;
  for (const raw of lines) {
    const l = raw.trim();
    if (/^Go\. WASHINGTON/.test(l)) {
      flush();
      signers = [];
    }
    if (signers) {
      if (l) signers.push(l);
      continue;
    }
    if (!l) {
      flush();
      continue;
    }
    const art = l.match(/^(Article|ARTICLE)\s+(.+)$/);
    if (art) {
      flush();
      const n = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5, SIX: 6, SEVEN: 7 }[art[2].toUpperCase()] ?? Number(art[2]);
      blocks.push({ t: "h1", s: `Article ${n}` });
      continue;
    }
    const sec = l.match(/^Section (\d+)\.\s+(.*)$/);
    if (sec) {
      flush();
      blocks.push({ t: "h2", s: `Section ${sec[1]}` });
      para.push(sec[2]);
      continue;
    }
    para.push(l);
  }
  flush();
  // Signers grouped by state: state names are the lines followed by names.
  const STATES = ["New Hampshire", "Massachusetts", "Connecticut", "New York", "New Jersey", "Pensylvania", "Pennsylvania", "Delaware", "Maryland", "Virginia", "North Carolina", "South Carolina", "Georgia"];
  const byState = [];
  for (const l of signers ?? []) {
    if (STATES.includes(l)) byState.push({ state: l, names: [] });
    else if (byState.length && !/^(Attest|William Jackson|Secretary)/.test(l)) byState[byState.length - 1].names.push(l);
  }

  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const fonts = {
    r: await pdf.embedFont(font("fonts/library/source-serif-4/SourceSerif4-Regular.ttf"), { subset: true }),
    b: await pdf.embedFont(font("fonts/library/source-serif-4/SourceSerif4-Bold.ttf"), { subset: true }),
  };
  meta(pdf, "The Constitution of the United States (benchmark report)");
  const A4 = [595.28, 841.89];
  const f = flow(pdf, { size: A4, margin: 64, fonts, body: 10.5, footer: (n) => `The Constitution of the United States · page ${n}` });
  f.newPage();
  f.heading("The Constitution of the United States of America", 22, { before: 0.2, bookmark: true });
  f.para("Signed in Convention, 17 September 1787. Text of the original seven articles; amendments not included.", { s: 10 });
  for (const b of blocks) {
    if (b.t === "h1") f.heading(b.s, 16, { bookmark: true, color: rgb(0.12, 0.26, 0.47) });
    else if (b.t === "h2") f.heading(b.s, 12.5, { before: 0.5 });
    else if (b.s && !b.s.startsWith("THE CONSTITUTION OF THE UNITED STATES")) f.para(b.s);
  }
  // A ruled table: signers per state, taken from the signature block itself.
  f.newPage();
  f.heading("Table 1. Signers by state", 16, { bookmark: true, before: 0.2 });
  f.para("Counted from the signature block at the end of the text above.", { s: 10 });
  const cols = [64, 220, 290];
  const rowH = 17;
  const drawRow = (cells, bold, fill) => {
    f.need(rowH);
    const top = f.y;
    if (fill) f.page.drawRectangle({ x: 60, y: top - rowH, width: 475, height: rowH, color: fill });
    cells.forEach((c, i) => {
      const s = String(c);
      const max = i === 2 ? 240 : 140;
      const fit = wrap(s, bold ? fonts.b : fonts.r, 9.5, max)[0] + (wrap(s, fonts.r, 9.5, max).length > 1 ? "…" : "");
      f.page.drawText(fit, { x: cols[i], y: top - 12, size: 9.5, font: bold ? fonts.b : fonts.r });
    });
    f.page.drawLine({ start: { x: 60, y: top - rowH }, end: { x: 535, y: top - rowH }, thickness: 0.5, color: rgb(0.6, 0.6, 0.65) });
    f.y = top - rowH;
  };
  drawRow(["State", "Signers", "Names"], true, rgb(0.9, 0.92, 0.96));
  for (const s of byState) drawRow([s.state, s.names.length, s.names.join(", ")], false, null);
  drawRow(["Total", byState.reduce((n, s) => n + s.names.length, 0), ""], true, null);
  // A small vector chart of sections per article (computed from the text).
  const perArticle = [];
  for (const b of blocks) {
    if (b.t === "h1") perArticle.push({ a: b.s, n: 0 });
    else if (b.t === "h2" && perArticle.length) perArticle[perArticle.length - 1].n++;
  }
  f.y -= 30;
  f.heading("Figure 1. Sections per article", 13, { before: 0.2 });
  f.need(150);
  const base = f.y - 130;
  const maxN = Math.max(...perArticle.map((p) => p.n), 1);
  perArticle.forEach((p, i) => {
    const h = (p.n / maxN) * 110;
    f.page.drawRectangle({ x: 80 + i * 62, y: base, width: 36, height: Math.max(h, 1), color: rgb(0.12, 0.26, 0.47) });
    f.page.drawText(`${p.n}`, { x: 93 + i * 62, y: base + h + 4, size: 9, font: fonts.b });
    f.page.drawText(p.a.replace("Article ", "Art. "), { x: 80 + i * 62, y: base - 14, size: 8.5, font: fonts.r });
  });
  f.y = base - 30;
  addOutline(pdf, f.outline);
  const headings = 1 + blocks.filter((b) => b.t === "h1" || b.t === "h2").length + 2;
  return { bytes: await pdf.save(), sources: [SOURCES.constitution], structure: { headings, tables: 1, images: 0, bookmarks: f.outline.length }, notes: `${blocks.filter((b) => b.t === "h1").length} articles as headings, ${blocks.filter((b) => b.t === "h2").length} section headings, one ruled table (${byState.length} rows), one vector bar chart, embedded Source Serif 4 (OFL), ${f.outline.length} bookmarks.` };
}

// ---------------------------------------------------------------- 2. image-heavy brochure

async function buildBrochure() {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const fonts = {
    r: await pdf.embedFont(font("fonts/NotoSans-Regular.ttf"), { subset: true }),
    b: await pdf.embedFont(font("fonts/NotoSans-Bold.ttf"), { subset: true }),
  };
  meta(pdf, "Views from orbit (benchmark brochure)");
  const LET = [612, 792];
  const metas = {};
  for (const id of NASA) metas[id] = await nasaMeta(id);
  const img = async (id, size) => pdf.embedJpg(await nasaImage(id, size));
  const caption = (page, m, x, y, w) => {
    let yy = y;
    for (const l of wrap(m.title, fonts.b, 11, w)) {
      page.drawText(l, { x, y: yy, size: 11, font: fonts.b, color: rgb(0.1, 0.1, 0.15) });
      yy -= 14;
    }
    for (const l of wrap(m.description.slice(0, 420), fonts.r, 8.5, w).slice(0, 6)) {
      page.drawText(l, { x, y: yy, size: 8.5, font: fonts.r, color: rgb(0.25, 0.25, 0.3) });
      yy -= 11.5;
    }
    page.drawText(`NASA ${m.id} · ${m.center} · ${m.date}`, { x, y: yy - 2, size: 7.5, font: fonts.r, color: rgb(0.45, 0.45, 0.5) });
  };
  // Page 1: cover, full-bleed photo.
  {
    const p = pdf.addPage(LET);
    const im = await img("as17-148-22727", "orig");
    p.drawImage(im, { x: 0, y: 180, width: 612, height: 612 });
    p.drawText("Views from orbit", { x: 40, y: 120, size: 34, font: fonts.b });
    p.drawText("Public-domain NASA photographs, 1968–2014", { x: 40, y: 92, size: 14, font: fonts.r, color: rgb(0.3, 0.3, 0.35) });
    caption(p, metas["as17-148-22727"], 330, 140, 250);
  }
  // Page 2: two photos.
  {
    const p = pdf.addPage(LET);
    const a = await img("iss040e081008", "orig");
    p.drawImage(a, { x: 36, y: 400, width: 540, height: (540 * a.height) / a.width });
    caption(p, metas["iss040e081008"], 36, 380, 540);
    const b = await img("as11-40-5903", "large");
    p.drawImage(b, { x: 36, y: 36, width: 250, height: (250 * b.height) / b.width });
    caption(p, metas["as11-40-5903"], 306, 270, 270);
  }
  // Page 3: panorama + text.
  {
    const p = pdf.addPage(LET);
    const a = await img("PIA12348", "large");
    p.drawImage(a, { x: 36, y: 460, width: 540, height: (540 * a.height) / a.width });
    caption(p, metas["PIA12348"], 36, 440, 540);
    const g = await img("GSFC_20171208_Archive_e000056", "large");
    p.drawImage(g, { x: 36, y: 36, width: 260, height: (260 * g.height) / g.width });
    caption(p, metas["GSFC_20171208_Archive_e000056"], 316, 300, 260);
  }
  // Page 4: one more full photo.
  {
    const p = pdf.addPage(LET);
    const a = await img("as08-14-2383", "orig");
    p.drawImage(a, { x: 56, y: 252, width: 500, height: 500 });
    caption(p, metas["as08-14-2383"], 56, 225, 500);
  }
  return {
    bytes: await pdf.save(),
    sources: NASA.map((id) => ({ title: `NASA image ${id}: ${metas[id].title}`, url: `https://images.nasa.gov/details/${id}`, licence: NASA_LICENCE })),
    structure: { headings: 1, tables: 0, images: 6, bookmarks: 0 },
    notes: "4 Letter pages, 6 embedded JPEG photographs (3 at original camera resolution, up to 4579 px), captions in embedded Noto Sans (OFL).",
  };
}

// ---------------------------------------------------------------- 3. scanned-style

async function buildScanned() {
  const text = gutenbergBody(await cached("pg5.txt", SOURCES.constitution.url));
  const from = text.indexOf("We the people");
  const body = text.slice(from).replace(/\n{2,}/g, "\u0000").replace(/\s*\n\s*/g, " ").split("\u0000").map((s) => s.trim()).filter(Boolean);
  const pdf = await PDFDocument.create();
  meta(pdf, "Scanned-style pages (benchmark)");
  const tmp = join(CACHE, "scan");
  mkdirSync(tmp, { recursive: true });
  const fontPath = join(ROOT, "public/fonts/library/source-serif-4/SourceSerif4-Regular.ttf");
  // ~3 pages worth of paragraphs.
  const chunks = [body.slice(0, 9), body.slice(9, 18), body.slice(18, 27)];
  for (let i = 0; i < chunks.length; i++) {
    const txt = join(tmp, `p${i}.txt`);
    writeFileSync(txt, chunks[i].join("\n\n"));
    const out = join(tmp, `p${i}.jpg`);
    // 200 dpi A4 = 1654 × 2339 px. Off-white paper, sensor noise, a slight skew, JPEG q75: what a phone or office scanner makes.
    execFileSync("magick", [
      "-size", "1414x", "-background", "#f2efe6", "-fill", "#1d1d1f", "-font", fontPath, "-pointsize", "27", "-interline-spacing", "9",
      `caption:@${txt}`,
      "-gravity", "north", "-background", "#f2efe6", "-extent", "1414x2099",
      "-bordercolor", "#f2efe6", "-border", "120",
      "-seed", String(1000 + i), "-attenuate", "0.35", "+noise", "Gaussian",
      "-background", "#e9e5da", "-rotate", i === 1 ? "-0.7" : "0.5",
      "-gravity", "center", "-extent", "1654x2339",
      "-blur", "0x0.4", "-colorspace", "Gray", "-quality", "75", out,
    ]);
    const im = await pdf.embedJpg(readFileSync(out));
    const p = pdf.addPage([595.28, 841.89]);
    p.drawImage(im, { x: 0, y: 0, width: 595.28, height: 841.89 });
  }
  return {
    bytes: await pdf.save(),
    sources: [SOURCES.constitution],
    structure: { headings: 0, tables: 0, images: 3, bookmarks: 0, textLayer: 0 },
    notes: "3 A4 pages, each a single 200 dpi greyscale JPEG (q75) of typeset text with paper tint, noise and skew added by ImageMagick. No text layer, like an unprocessed scan.",
  };
}

// ---------------------------------------------------------------- 4. slide deck

async function buildSlides() {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const fonts = {
    r: await pdf.embedFont(font("fonts/NotoSans-Regular.ttf"), { subset: true }),
    b: await pdf.embedFont(font("fonts/NotoSans-Bold.ttf"), { subset: true }),
  };
  meta(pdf, "Photographs from orbit (benchmark slide deck)");
  const S = [960, 540];
  const ink = rgb(0.07, 0.09, 0.15);
  const accent = rgb(0.36, 0.24, 0.96);
  const ids = ["as11-40-5903", "iss040e081008", "PIA12348"];
  const metas = {};
  for (const id of ids) metas[id] = await nasaMeta(id);
  const outline = [];
  const slide = (title, bullets, opts = {}) => {
    const p = pdf.addPage(S);
    outline.push({ title, page: pdf.getPageCount() - 1 });
    p.drawRectangle({ x: 0, y: 0, width: 960, height: 540, color: opts.dark ? ink : rgb(1, 1, 1) });
    p.drawRectangle({ x: 0, y: 520, width: 960, height: 20, color: accent });
    p.drawText(title, { x: 60, y: 440, size: 34, font: fonts.b, color: opts.dark ? rgb(1, 1, 1) : ink });
    let y = 380;
    for (const b of bullets) {
      const lines = wrap(b, fonts.r, 20, opts.narrow ? 400 : 820);
      p.drawCircle({ x: 68, y: y + 7, size: 4, color: accent });
      for (const l of lines) {
        p.drawText(l, { x: 84, y, size: 20, font: fonts.r, color: opts.dark ? rgb(0.9, 0.9, 0.95) : ink });
        y -= 28;
      }
      y -= 10;
    }
    p.drawText(`${pdf.getPageCount()}`, { x: 900, y: 24, size: 12, font: fonts.r, color: rgb(0.5, 0.5, 0.55) });
    return p;
  };
  slide("Photographs from orbit", ["A ten-slide sample deck for benchmarking", "Three public-domain NASA photographs", "Text, shapes and images on 16:9 pages"], { dark: true });
  slide("What this deck contains", ["Title and bullet slides set in Noto Sans", "Coloured bars, circles and a simple chart drawn as vectors", "Photo slides with captions taken from NASA's own image records"]);
  for (const id of ids) {
    const m = metas[id];
    const p = slide(m.title.length > 44 ? `${m.title.slice(0, 42)}…` : m.title, [m.description.slice(0, 160)], { narrow: true });
    const im = await pdf.embedJpg(await nasaImage(id, "large"));
    const w = 400;
    const h = Math.min(330, (w * im.height) / im.width);
    p.drawImage(im, { x: 510, y: 80, width: w, height: h });
    p.drawText(`NASA ${m.id} · ${m.date}`, { x: 510, y: 60, size: 11, font: fonts.r, color: rgb(0.45, 0.45, 0.5) });
  }
  {
    const p = slide("A vector chart", ["Bar heights are the page counts of each corpus file type"]);
    [4, 10, 8, 3, 2].forEach((v, i) => {
      p.drawRectangle({ x: 120 + i * 140, y: 80, width: 80, height: v * 18, color: i % 2 ? accent : ink });
    });
  }
  slide("Agenda", ["Why sample files matter", "How sizes are measured", "What to compare"]);
  slide("Method", ["Each tool runs on the same files", "Sizes are bytes on disk", "Times are wall-clock in one browser tab"]);
  slide("Reading the results", ["Smaller is not always better: check quality", "Lossless modes never touch images", "Scanned pages can only shrink by re-encoding images"]);
  slide("Thank you", ["Generated by scripts/proof/corpus.mjs"], { dark: true });
  addOutline(pdf, outline);
  return {
    bytes: await pdf.save(),
    sources: ids.map((id) => ({ title: `NASA image ${id}: ${metas[id].title}`, url: `https://images.nasa.gov/details/${id}`, licence: NASA_LICENCE })),
    structure: { headings: 10, tables: 0, images: 3, bookmarks: outline.length },
    notes: "10 slides at 960 × 540 pt (16:9), embedded Noto Sans (OFL), vector shapes, 3 photographs at 1920 px, one bookmark per slide.",
  };
}

// ---------------------------------------------------------------- 5. form

async function buildForm() {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const fonts = {
    r: await pdf.embedFont(font("fonts/NotoSans-Regular.ttf"), { subset: true }),
    b: await pdf.embedFont(font("fonts/NotoSans-Bold.ttf"), { subset: true }),
  };
  meta(pdf, "Library membership application (benchmark form)");
  const form = pdf.getForm();
  const A4 = [595.28, 841.89];
  const label = (p, s, x, y) => p.drawText(s, { x, y, size: 10, font: fonts.r, color: rgb(0.2, 0.2, 0.25) });
  const field = (p, name, x, y, w = 240) => {
    const t = form.createTextField(name);
    t.addToPage(p, { x, y, width: w, height: 20, borderWidth: 0.8 });
  };
  {
    const p = pdf.addPage(A4);
    p.drawText("Library membership application", { x: 50, y: 780, size: 20, font: fonts.b });
    p.drawText("A fictional sample form. Fill in the fields, tick the boxes, then sign.", { x: 50, y: 758, size: 10, font: fonts.r });
    let y = 715;
    for (const [name, lab] of [["full_name", "Full name"], ["date_of_birth", "Date of birth (DD/MM/YYYY)"], ["email", "Email"], ["phone", "Phone"], ["address_line_1", "Address line 1"], ["address_line_2", "Address line 2"], ["city", "City"], ["postcode", "Postcode"]]) {
      label(p, lab, 50, y + 6);
      field(p, name, 250, y);
      y -= 34;
    }
    p.drawText("Membership type", { x: 50, y: y - 4, size: 12, font: fonts.b });
    const rg = form.createRadioGroup("membership_type");
    ["Adult", "Student", "Senior", "Family"].forEach((opt, i) => {
      rg.addOptionToPage(opt.toLowerCase(), p, { x: 60 + i * 120, y: y - 34, width: 14, height: 14 });
      label(p, opt, 80 + i * 120, y - 31);
    });
    y -= 70;
    p.drawText("Interests", { x: 50, y, size: 12, font: fonts.b });
    ["Fiction", "History", "Science", "Children's books", "Audiobooks", "Events"].forEach((opt, i) => {
      const cb = form.createCheckBox(`interest_${opt.toLowerCase().replace(/[^a-z]+/g, "_")}`);
      cb.addToPage(p, { x: 60 + (i % 3) * 160, y: y - 30 - Math.floor(i / 3) * 26, width: 14, height: 14 });
      label(p, opt, 80 + (i % 3) * 160, y - 27 - Math.floor(i / 3) * 26);
    });
    y -= 100;
    label(p, "Preferred branch", 50, y + 6);
    const dd = form.createDropdown("branch");
    dd.addOptions(["Central", "North", "Riverside", "Hillview"]);
    dd.addToPage(p, { x: 250, y, width: 240, height: 20 });
  }
  {
    const p = pdf.addPage(A4);
    p.drawText("Declaration", { x: 50, y: 780, size: 16, font: fonts.b });
    let y = 750;
    for (const l of wrap("I confirm that the details on this form are correct, that I will look after borrowed items and return them on time, and that I have read the library's rules for members.", fonts.r, 10.5, 495)) {
      p.drawText(l, { x: 50, y, size: 10.5, font: fonts.r });
      y -= 16;
    }
    const agree = form.createCheckBox("agree_rules");
    agree.addToPage(p, { x: 50, y: y - 20, width: 14, height: 14 });
    label(p, "I agree to the rules for members", 72, y - 17);
    label(p, "Comments", 50, y - 60);
    const c = form.createTextField("comments");
    c.enableMultiline();
    c.addToPage(p, { x: 50, y: y - 170, width: 495, height: 100, borderWidth: 0.8 });
    label(p, "Signature", 50, y - 210);
    p.drawLine({ start: { x: 120, y: y - 212 }, end: { x: 360, y: y - 212 }, thickness: 0.8 });
    label(p, "Date", 380, y - 210);
    field(p, "signature_date", 412, y - 216, 133);
  }
  form.updateFieldAppearances(fonts.r);
  return { bytes: await pdf.save(), sources: [], structure: { headings: 2, tables: 0, images: 0, bookmarks: 0, formFields: form.getFields().length }, notes: `2 A4 pages, ${form.getFields().length} AcroForm fields (text, multiline text, radio group, checkboxes, dropdown), embedded Noto Sans (OFL). Content written for this corpus.` };
}

// ---------------------------------------------------------------- 6. long book

async function buildBook() {
  const raw = gutenbergBody(await cached("pg1342.txt", SOURCES.pride.url));
  const start = raw.indexOf("Chapter I.]");
  let t = raw.slice(start + "Chapter I.]".length);
  t = t.replace(/\[Illustration:[\s\S]*?\]/g, "").replace(/_/g, "");
  const parts = t.split(/\n[ \t]*CHAPTER ([IVXLC]+)\.?[ \t]*\n/i);
  // parts: [ch1 text, "II", ch2 text, "III", ...]
  const chapters = [{ n: "I", text: parts[0] }];
  for (let i = 1; i < parts.length; i += 2) chapters.push({ n: parts[i], text: parts[i + 1] });
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const fonts = {
    r: await pdf.embedFont(font("fonts/library/eb-garamond/EBGaramond-Regular.ttf"), { subset: true }),
    b: await pdf.embedFont(font("fonts/library/eb-garamond/EBGaramond-Bold.ttf"), { subset: true }),
  };
  meta(pdf, "Pride and Prejudice (benchmark book)");
  const A5 = [419.53, 595.28];
  const f = flow(pdf, { size: A5, margin: 46, fonts, body: 10.5, leading: 1.38, footer: (n) => `${n}` });
  f.newPage();
  f.y -= 140;
  f.heading("Pride and Prejudice", 26, { before: 0 });
  f.para("Jane Austen", { s: 14 });
  f.para("First published 1813. Public-domain text.", { s: 10 });
  for (const ch of chapters) {
    f.newPage();
    f.heading(`Chapter ${ch.n}`, 16, { bookmark: true, before: 2 });
    for (const p of ch.text.split(/\n\s*\n/).map((s) => s.replace(/\s+/g, " ").trim()).filter(Boolean)) {
      if (/^(THE END|Transcriber|Copyright)/i.test(p)) continue;
      f.para(p, { gap: 0.35 });
    }
  }
  addOutline(pdf, f.outline);
  return { bytes: await pdf.save(), sources: [SOURCES.pride], structure: { headings: 1 + chapters.length, tables: 0, images: 0, bookmarks: f.outline.length }, notes: `${pdf.getPageCount()} A5 pages, ${chapters.length} chapters each with a bookmark, embedded EB Garamond (OFL). Text only.` };
}

// ---------------------------------------------------------------- main

export const CORPUS = [
  { id: "report", file: "report.pdf", kind: "Text report", build: buildReport },
  { id: "brochure", file: "brochure.pdf", kind: "Image-heavy brochure", build: buildBrochure },
  { id: "scanned", file: "scanned.pdf", kind: "Scanned-style image PDF", build: buildScanned },
  { id: "slides", file: "slides.pdf", kind: "Slide deck", build: buildSlides },
  { id: "form", file: "form.pdf", kind: "Fillable form", build: buildForm },
  { id: "book", file: "book.pdf", kind: "Long book", build: buildBook },
];

export async function buildCorpus({ force = FORCE } = {}) {
  const manifestPath = join(CONTENT_DIR, "corpus.json");
  const old = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : { files: [] };
  const files = [];
  for (const c of CORPUS) {
    const out = join(CORPUS_DIR, c.file);
    const prev = old.files.find((f) => f.id === c.id);
    if (!force && existsSync(out) && prev) {
      files.push(prev);
      continue;
    }
    const r = await c.build();
    writeFileSync(out, r.bytes);
    const doc = await PDFDocument.load(r.bytes, { updateMetadata: false });
    files.push({
      id: c.id,
      kind: c.kind,
      file: `/proof/corpus/${c.file}`,
      bytes: r.bytes.length,
      pages: doc.getPageCount(),
      sha256: sha256(r.bytes),
      built: new Date().toISOString().slice(0, 10),
      notes: r.notes,
      structure: r.structure,
      sources: r.sources,
    });
    console.log(`[corpus] ${c.file}: ${(r.bytes.length / 1024).toFixed(0)} KB, ${doc.getPageCount()} pages`);
  }
  // One plain photo for the image-to-PDF tools.
  const photo = join(CORPUS_DIR, "photo.jpg");
  if (force || !existsSync(photo)) writeFileSync(photo, await nasaImage("as08-14-2383", "medium"));
  const pm = await nasaMeta("as08-14-2383");
  const photoBytes = readFileSync(photo);
  files.push({
    id: "photo",
    kind: "JPEG photo",
    file: "/proof/corpus/photo.jpg",
    bytes: photoBytes.length,
    pages: 0,
    sha256: sha256(photoBytes),
    built: old.files.find((f) => f.id === "photo")?.built ?? new Date().toISOString().slice(0, 10),
    notes: "1280 × 1280 JPEG, used as input for JPG to PDF. Not part of the PDF benchmarks.",
    sources: [{ title: `NASA image as08-14-2383: ${pm.title}`, url: "https://images.nasa.gov/details/as08-14-2383", licence: NASA_LICENCE }],
  });
  mkdirSync(CONTENT_DIR, { recursive: true });
  writeFileSync(manifestPath, `${JSON.stringify({ generator: "scripts/proof/corpus.mjs", files }, null, 2)}\n`);
  return files;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await buildCorpus();
}
