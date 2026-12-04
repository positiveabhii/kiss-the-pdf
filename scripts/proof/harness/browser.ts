/**
 * Browser harness for the proof scripts. Bundled with rolldown and loaded in
 * headless Chromium by scripts/proof/run.mjs. It imports the SAME modules the
 * tool pages use (no re-implementations) and exposes them on `window.proof`:
 *
 *   benchmarks  Compress / Merge / PDF to Word / PDF to JPG / Protect on the corpus
 *   ats         every resume template exported and read back like an ATS parser
 *   gallery     thumbnails of invoice, resume and post templates and font specimens
 */
import JSZip from "jszip";

import { pdfRenderService } from "@/features/pdf/services/pdf-render-service";
import { openPdfJs } from "@/features/tools/core/pdfjs";
import { buildDocModel, modelStats, writeDocx } from "@/features/tools/convert/ops/pdf-docx";
import { readPdfForDocx } from "@/features/tools/convert/pdf-docx-read";
import { mergePdfs } from "@/features/tools/organization/ops/merge";
import { compressSafely } from "@/features/tools/reading/ops/compress";
import { ALL_ALLOWED, effectivePermissions } from "@/features/tools/security/ops/permissions";
import { generatePassword } from "@/features/tools/security/ops/passwords";
import { encryptPdf } from "@/features/tools/security/ops/qpdf-ops";
import { runQpdf } from "@/features/tools/core/qpdf";
import { renderPdf } from "@/features/tools/resume/pdf";
import { loadFonts } from "@/features/tools/resume/font-load";
import { layoutResume, planFor } from "@/features/tools/resume/layout";
import { EXAMPLE_BY_ID } from "@/features/tools/resume/examples";
import { TEMPLATES as RESUME_TEMPLATES } from "@/features/tools/resume/templates";
import { contactItems, dateRange, KIND_INFO, plain, visibleSections, type Resume } from "@/features/tools/resume/model";
import { applyTemplate, computeTotals, createDoc } from "@/features/tools/business/doc/model";
import { renderDocument } from "@/features/tools/business/doc/pdf";
import { sampleDoc } from "@/features/tools/business/doc/samples";
import { templatesFor } from "@/features/tools/business/doc/templates";
import { POST_TEMPLATES } from "@/features/tools/social/post-templates";
import { drawPost, type PostDesign } from "@/features/tools/social/tpl-visual-post";
import { ensureFonts } from "@/features/tools/social/tpl-visual-fonts";
import { SIZE_BY_ID } from "@/features/tools/social/platforms";
import { FONTS, CATEGORY_LABELS, type FontFamily } from "@/features/tools/fonts/catalog";

import { checkAts, itemsToTextByPosition, type AtsExpect } from "../lib/ats";
import { inspectDocumentXml } from "../lib/docx-inspect";
import { itemsToText, median, round, wordCoverage } from "../lib/text-lines";

type CorpusFile = { id: string; kind: string; url: string; structure?: Record<string, number> };

const now = () => performance.now();
const ms = (v: number) => Math.round(v);

async function fetchBytes(url: string): Promise<Uint8Array> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return new Uint8Array(await r.arrayBuffer());
}

/** Time `fn` `runs` times (after nothing else), return median ms and the last result. */
async function timed<T>(runs: number, fn: () => Promise<T>): Promise<{ ms: number; runs: number[]; result: T }> {
  const times: number[] = [];
  let result!: T;
  for (let i = 0; i < runs; i++) {
    const t = now();
    result = await fn();
    times.push(now() - t);
  }
  return { ms: ms(median(times)), runs: times.map(ms), result };
}

async function pdfText(bytes: Uint8Array): Promise<{ text: string; pages: number; outline: number }> {
  const doc = await openPdfJs(bytes);
  try {
    let text = "";
    for (let i = 1; i <= doc.numPages; i++) {
      const tc = await (await doc.getPage(i)).getTextContent();
      text += itemsToText(tc.items) + "\n";
    }
    return { text, pages: doc.numPages, outline: countOutline(await doc.getOutline()) };
  } finally {
    await doc.loadingTask.destroy();
  }
}

function countOutline(items: { items?: unknown[] }[] | null): number {
  if (!items) return 0;
  return items.reduce((n, it) => n + 1 + countOutline((it.items as { items?: unknown[] }[]) ?? null), 0);
}

async function pageCountOf(bytes: Uint8Array): Promise<number> {
  const doc = await openPdfJs(bytes);
  const n = doc.numPages;
  await doc.loadingTask.destroy();
  return n;
}

// ------------------------------------------------------------------ benchmarks

const MODES = ["maximum-quality", "balanced", "smaller", "target-size"] as const;

async function benchCompress(files: CorpusFile[], bytes: Map<string, Uint8Array>) {
  const rows = [];
  for (const f of files) {
    const input = bytes.get(f.id)!;
    for (const mode of MODES) {
      // Target-size: ask for a quarter of the original, as a demanding but common request.
      const target = mode === "target-size" ? Math.max(20 * 1024, Math.round(input.length / 4 / 1024) * 1024) : undefined;
      const t = await timed(3, () => compressSafely(input, mode, target));
      const r = t.result;
      const pagesOut = await pageCountOf(r.bytes);
      rows.push({
        file: f.id,
        mode,
        targetBytes: target ?? null,
        inputBytes: r.originalSize,
        outputBytes: r.newSize,
        savedPercent: r.savedPercent,
        keptOriginal: r.keptOriginal,
        imagesOptimized: r.imagesOptimized,
        targetAchieved: r.targetAchieved ?? null,
        pagesIntact: pagesOut === (await pageCountOf(input)),
        ms: t.ms,
        runsMs: t.runs,
      });
    }
  }
  return rows;
}

async function benchMerge(sets: { id: string; files: string[] }[], bytes: Map<string, Uint8Array>) {
  const rows = [];
  for (const s of sets) {
    const inputs = s.files.map((id) => ({ bytes: bytes.get(id)!, name: `${id}.pdf` }));
    let pagesIn = 0;
    let bookmarksIn = 0;
    for (const i of inputs) {
      const t = await pdfText(i.bytes);
      pagesIn += t.pages;
      bookmarksIn += t.outline;
    }
    const t = await timed(3, () => mergePdfs(inputs));
    const out = await pdfText(t.result.data);
    rows.push({
      set: s.id,
      files: s.files,
      inputBytes: inputs.reduce((n, i) => n + i.bytes.length, 0),
      pagesIn,
      pagesOut: out.pages,
      bookmarksIn,
      bookmarksOut: out.outline,
      outputBytes: t.result.data.length,
      ms: t.ms,
      runsMs: t.runs,
    });
  }
  return rows;
}

async function benchWord(files: CorpusFile[], bytes: Map<string, Uint8Array>) {
  const rows = [];
  for (const f of files) {
    const input = bytes.get(f.id)!;
    const src = await pdfText(input);
    const runs = f.id === "book" ? 1 : 3;
    const t = await timed(runs, async () => {
      const doc = await openPdfJs(input);
      try {
        const pages = Array.from({ length: doc.numPages }, (_, i) => i + 1);
        const read = await readPdfForDocx(doc, pages, { includeImages: true });
        const model = buildDocModel(read.pages);
        const stats = modelStats(model);
        if (stats.words === 0) return { docx: null, stats, read };
        const docx = await writeDocx(model, read.images, { title: f.id });
        return { docx, stats, read };
      } finally {
        await doc.loadingTask.destroy();
      }
    });
    const { docx, read } = t.result;
    if (!docx) {
      rows.push({ file: f.id, produced: false, reason: "No text layer: the tool refuses and points to OCR PDF instead of writing an empty .docx.", ms: t.ms, runsMs: t.runs, source: f.structure ?? {} });
      continue;
    }
    const zip = await JSZip.loadAsync(docx);
    const xml = await zip.file("word/document.xml")!.async("string");
    const ins = inspectDocumentXml(xml);
    const media = Object.keys(zip.files).filter((n) => n.startsWith("word/media/")).length;
    rows.push({
      file: f.id,
      produced: true,
      docxBytes: docx.length,
      textCoveragePercent: round(wordCoverage(src.text, ins.text) * 100, 1),
      headings: ins.headings,
      paragraphs: ins.paragraphs,
      listItems: ins.listItems,
      tables: ins.tables,
      images: ins.images,
      mediaFiles: media,
      imagesFailed: read.imagesFailed,
      backgroundsSkipped: read.backgroundsSkipped,
      source: f.structure ?? {},
      ms: t.ms,
      runsMs: t.runs,
    });
  }
  return rows;
}

async function benchJpg(files: CorpusFile[], bytes: Map<string, Uint8Array>) {
  const rows = [];
  for (const f of files) {
    const input = bytes.get(f.id)!;
    const total = await pageCountOf(input);
    const pages = Array.from({ length: Math.min(total, 20) }, (_, i) => i + 1);
    for (const dpi of [150, 300]) {
      const runs = f.id === "book" || f.id === "brochure" ? 1 : 3;
      const t = await timed(runs, () => pdfRenderService.renderPages(input, { pages, dpi, format: "jpeg", quality: "high", background: "white" }));
      const sizes = t.result.map((p) => p.data.length);
      rows.push({
        file: f.id,
        dpi,
        quality: "high",
        pages: pages.length,
        pagesInFile: total,
        msPerPage: ms(t.ms / pages.length),
        ms: t.ms,
        runsMs: t.runs,
        avgJpgBytes: Math.round(sizes.reduce((a, b) => a + b, 0) / sizes.length),
      });
    }
  }
  return rows;
}

async function benchProtect(files: CorpusFile[], bytes: Map<string, Uint8Array>) {
  const rows = [];
  for (const f of files) {
    const input = bytes.get(f.id)!;
    const t = await timed(3, () =>
      encryptPdf(input, { userPassword: "proof-benchmark-2026", ownerPassword: generatePassword(24), bits: 256, encryptMetadata: true, permissions: effectivePermissions(ALL_ALLOWED) })
    );
    // Independent check: qpdf refuses to open it without the password.
    const noPw = await runQpdf(t.result.data, ["--check", "{in}"], { readOutput: false });
    rows.push({
      file: f.id,
      cipher: t.result.verification.method,
      inputBytes: input.length,
      outputBytes: t.result.data.length,
      opensWithoutPassword: t.result.verification.opensWithoutPassword,
      passwordOpens: t.result.verification.userPasswordOpens,
      qpdfCheckWithoutPassword: noPw.code === 0 ? "opened" : "refused",
      ms: t.ms,
      runsMs: t.runs,
    });
  }
  return rows;
}

async function benchmarks(files: CorpusFile[]) {
  const bytes = new Map<string, Uint8Array>();
  for (const f of files) bytes.set(f.id, await fetchBytes(f.url));
  // Warm-up (library downloads, WebAssembly compile) — not timed.
  const form = bytes.get("form")!;
  await compressSafely(form, "balanced");
  await mergePdfs([{ bytes: form, name: "a" }, { bytes: form, name: "b" }]);
  await pdfText(form);
  await pdfRenderService.renderPages(form, { pages: [1], dpi: 72, format: "jpeg", quality: "high" });
  await encryptPdf(form, { userPassword: "x", ownerPassword: "y", bits: 256, encryptMetadata: true, permissions: effectivePermissions(ALL_ALLOWED) });

  const env = {
    userAgent: navigator.userAgent,
    hardwareConcurrency: navigator.hardwareConcurrency,
    deviceMemoryGb: (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? null,
  };
  const compress = await benchCompress(files, bytes);
  const merge = await benchMerge(
    [
      { id: "three-mixed", files: ["report", "slides", "form"] },
      { id: "all-six", files: files.map((f) => f.id) },
    ],
    bytes
  );
  const word = await benchWord(files, bytes);
  const jpg = await benchJpg(files, bytes);
  const protect = await benchProtect(files, bytes);
  return { env, compress, merge, word, jpg, protect };
}

// ------------------------------------------------------------------ rendering helpers

async function canvasToWebp(canvas: HTMLCanvasElement | OffscreenCanvas, quality = 0.8): Promise<string> {
  const blob = "convertToBlob" in canvas ? await canvas.convertToBlob({ type: "image/webp", quality }) : await new Promise<Blob>((res) => (canvas as HTMLCanvasElement).toBlob((b) => res(b!), "image/webp", quality));
  const buf = new Uint8Array(await blob.arrayBuffer());
  let s = "";
  for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return btoa(s);
}

/** Page 1 of a PDF as a WebP at `width` CSS px (rendered at 2x for sharpness, then scaled). */
async function pdfThumb(bytes: Uint8Array, width: number): Promise<{ webp: string; width: number; height: number; pages: number }> {
  const doc = await openPdfJs(bytes);
  try {
    const page = await doc.getPage(1);
    const vp1 = page.getViewport({ scale: 1 });
    const scale = width / vp1.width;
    const vp = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(vp.width);
    canvas.height = Math.round(vp.height);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport: vp, canvas }).promise;
    return { webp: await canvasToWebp(canvas, 0.82), width: canvas.width, height: canvas.height, pages: doc.numPages };
  } finally {
    await doc.loadingTask.destroy();
  }
}

// ------------------------------------------------------------------ resumes + ATS

function resumeFor(templateId: string): Resume {
  const r = EXAMPLE_BY_ID.get("software-engineer")!.build();
  const t = RESUME_TEMPLATES.find((x) => x.id === templateId)!;
  // Same settings change the editor makes when a template is picked.
  return { ...r, settings: { ...r.settings, template: t.id, font: t.font, headingFont: "", accent: t.accent } };
}

function atsExpect(r: Resume, headingCase: "upper" | string): AtsExpect {
  const sections = visibleSections(r).map((s) => {
    const title = s.title || KIND_INFO[s.kind].title;
    const first = s.items.find((e) => e.title.trim());
    return {
      heading: headingCase === "upper" ? title.toUpperCase() : title,
      firstItem: KIND_INFO[s.kind].text ? undefined : first?.title,
      dates: s.items.map((e) => dateRange(e, r.settings.dateFormat)).filter(Boolean),
    };
  });
  const exp = r.sections.find((s) => s.kind === "experience");
  const sentence = exp ? plain([...exp.items[0].bullets].sort((a, b) => b.length - a.length)[0]) : undefined;
  return { name: r.contact.name, contact: contactItems(r.contact).map((c) => c.text), sections, sentence };
}

async function extractItems(bytes: Uint8Array): Promise<{ stream: string; position: string; pages: number }> {
  const doc = await openPdfJs(bytes);
  try {
    let stream = "";
    let position = "";
    for (let i = 1; i <= doc.numPages; i++) {
      const tc = await (await doc.getPage(i)).getTextContent();
      stream += itemsToText(tc.items) + "\n";
      position += itemsToTextByPosition(tc.items) + "\n";
    }
    return { stream, position, pages: doc.numPages };
  } finally {
    await doc.loadingTask.destroy();
  }
}

async function resumePdf(r: Resume): Promise<{ bytes: Uint8Array; pages: number }> {
  const f = await loadFonts(planFor(r));
  const l = layoutResume(r, f.faces);
  return { bytes: await renderPdf(l, r, f.bytes), pages: l.pages.length };
}

async function ats() {
  const rows = [];
  for (const t of RESUME_TEMPLATES) {
    const r = resumeFor(t.id);
    const pdf = await resumePdf(r);
    const ex = await extractItems(pdf.bytes);
    const expect = atsExpect(r, t.headingCase);
    const stream = checkAts(ex.stream, expect);
    const position = checkAts(ex.position, expect);
    rows.push({
      id: t.id,
      name: t.name,
      group: t.group,
      columns: t.columns,
      markedAts: !!t.ats,
      pages: ex.pages,
      pdfBytes: pdf.bytes.length,
      pass: stream.pass,
      checks: stream.checks,
      positionalPass: position.pass,
      positionalFailures: position.checks.filter((c) => !c.pass),
    });
  }
  return rows;
}

// ------------------------------------------------------------------ galleries

async function galleryResumes() {
  const out = [];
  for (const t of RESUME_TEMPLATES) {
    const pdf = await resumePdf(resumeFor(t.id));
    const th = await pdfThumb(pdf.bytes, 300);
    out.push({ id: t.id, name: t.name, group: t.group, description: t.description, ...th });
  }
  return out;
}

async function galleryInvoices(today: string) {
  const out = [];
  for (const t of templatesFor("invoice")) {
    const d = sampleDoc(applyTemplate(createDoc("invoice", { currency: "INR", today, taxMode: "gst" }), t.id));
    const r = await renderDocument(d, computeTotals(d));
    const th = await pdfThumb(r.bytes, 300);
    out.push({ id: t.id, name: t.name, group: t.group, description: t.description, ...th });
  }
  return out;
}

async function galleryPosts() {
  const out = [];
  const preset = SIZE_BY_ID.get("instagram-portrait");
  const W = preset?.width ?? 1080;
  const H = preset?.height ?? 1350;
  for (const tp of POST_TEMPLATES) {
    const d: PostDesign = { layout: tp.layout, ...tp.sample, ...tp.style, focusX: 0.5, focusY: 0.5, scale: 1 } as PostDesign;
    await ensureFonts([d.font, d.bodyFont]);
    const full = document.createElement("canvas");
    full.width = W;
    full.height = H;
    drawPost(full.getContext("2d")! as never, W, H, d, null, preset);
    const w = 300;
    const h = Math.round((H / W) * w);
    const small = document.createElement("canvas");
    small.width = w;
    small.height = h;
    const sctx = small.getContext("2d")!;
    sctx.imageSmoothingQuality = "high";
    sctx.drawImage(full, 0, 0, w, h);
    out.push({ id: tp.id, name: tp.name, group: tp.group, description: tp.description, webp: await canvasToWebp(small, 0.82), width: w, height: h });
  }
  return out;
}

/** 24 families, spread across categories in catalogue order. */
function pickFonts(n = 24): FontFamily[] {
  const by = new Map<string, FontFamily[]>();
  for (const f of FONTS) {
    if (!f.subsets.includes("latin")) continue;
    by.set(f.cat, [...(by.get(f.cat) ?? []), f]);
  }
  const out: FontFamily[] = [];
  const lists = [...by.values()];
  for (let i = 0; out.length < n && lists.some((l) => l.length > i); i++) for (const l of lists) if (l[i] && out.length < n) out.push(l[i]);
  return out;
}

async function galleryFonts() {
  const out = [];
  for (const f of pickFonts()) {
    const fam = `Proof ${f.family}`;
    for (const p of f.preview.filter((x) => x.subset === "latin" && x.style === "normal")) {
      const face = new FontFace(fam, `url(/fonts/library/${f.slug}/${p.file})`, { weight: p.weight, style: p.style });
      await face.load();
      document.fonts.add(face);
    }
    const W = 600;
    const H = 300;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#fffdf7";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#14121f";
    const big = f.cat === "handwriting" || f.cat === "display" ? 64 : 58;
    ctx.font = `${big}px "${fam}"`;
    ctx.fillText("Aa Bb Gg 123", 32, 104);
    ctx.font = `30px "${fam}"`;
    ctx.fillText("The quick brown fox jumps", 32, 170);
    ctx.fillText("over the lazy dog.", 32, 210);
    ctx.font = `600 20px system-ui, sans-serif`;
    ctx.fillStyle = "#14121f";
    ctx.fillText(f.family, 32, 262);
    ctx.font = `16px system-ui, sans-serif`;
    ctx.fillStyle = "#6b6878";
    ctx.fillText(`${CATEGORY_LABELS[f.cat]} · ${f.license === "OFL" ? "SIL OFL 1.1" : f.licenseName}`, 32, 284);
    out.push({ id: f.slug, name: f.family, group: CATEGORY_LABELS[f.cat], description: `${f.family} by ${f.designer}`, webp: await canvasToWebp(c, 0.85), width: W, height: H });
  }
  return out;
}

async function gallery(today: string) {
  return {
    "invoice-generator": await galleryInvoices(today),
    "resume-maker": await galleryResumes(),
    "social-media-post-maker": await galleryPosts(),
    "free-fonts": await galleryFonts(),
  };
}

/** Page 1 of a corpus file as WebP (used to check the corpus by eye). */
async function corpusThumb(url: string, width = 300) {
  return pdfThumb(await fetchBytes(url), width);
}

declare global {
  interface Window {
    proof: Record<string, unknown>;
  }
}
const resumeText = async (id: string) => extractItems((await resumePdf(resumeFor(id))).bytes);
window.proof = { benchmarks, ats, gallery, corpusThumb, resumeText, ready: true };
