// Screenshots of the real tool pages: the empty state and a result state
// after running the tool on a corpus file, at 1440 × 900. Needs a running
// production server (default http://localhost:3220, override with
// PROOF_BASE_URL):
//
//   npm run build && npx next start -p 3220
//   npm run proof -- --only=screens            (or: node scripts/proof/screens.mjs [tool-id …])
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { CONTENT_DIR, CORPUS_DIR, SCREENS_DIR } from "./lib/paths.mjs";
import { loadPlaywright } from "./lib/playwright.mjs";

const BASE = process.env.PROOF_BASE_URL ?? "http://localhost:3220";
const VIEW = { width: 1440, height: 900 };
// The tool area, without the site sidebar (280 px) so the tool fills the image.
const CLIP = { x: 280, y: 0, width: 1160, height: 900 };
const MAX_BYTES = 120 * 1024;

const corpus = (...f) => f.map((x) => join(CORPUS_DIR, x));
const click = (name) => async (p) => p.getByRole("button", { name, exact: false }).first().click();
const run = (name) => async (p) => p.getByRole("button", { name }).last().click();
const RESULT = /Process another file|Start over|Convert another file|another file/i;

/**
 * Each recipe: the files to open, optional steps before running, the button
 * that runs it, and what the result state says. `result` describes what the
 * screenshot shows (used in the alt text).
 */
export const RECIPES = [
  { id: "compress-pdf", files: corpus("brochure.pdf"), before: [click(/^Smaller$/)], action: run(/^Compress PDF$/), result: "the 4.6 MB sample brochure compressed with the Smaller setting, showing the size saved" },
  { id: "merge-pdf", files: corpus("report.pdf", "slides.pdf", "form.pdf"), action: run(/^Merge/), result: "three sample PDFs merged into one 23-page file" },
  { id: "split-pdf", files: corpus("report.pdf"), before: [async (p) => p.getByRole("textbox").first().fill("1-3, 4-7, 8-")], action: run(/^Split/), result: "the 11-page sample report split into three files by page range" },
  { id: "pdf-to-word", files: corpus("report.pdf"), action: run(/^Convert to Word$/), result: "the sample report converted to an editable .docx, with counts of headings and paragraphs" },
  { id: "pdf-to-jpg", files: corpus("slides.pdf"), action: run(/^Convert|to JPG/i), result: "a 10-slide sample deck converted to JPG images" },
  { id: "pdf-to-png", files: corpus("slides.pdf"), action: run(/^Convert|to PNG/i), result: "a 10-slide sample deck converted to PNG images" },
  { id: "jpg-to-pdf", files: corpus("photo.jpg"), action: run(/^(Create|Convert|Make)/i), result: "a public-domain NASA photo turned into a PDF" },
  { id: "protect-pdf", files: corpus("form.pdf"), before: [async (p) => { const pw = p.locator("input[type=password]"); await pw.nth(0).fill("Proof-demo-2026!"); if ((await pw.count()) > 1) await pw.nth(1).fill("Proof-demo-2026!"); }], action: run(/^Protect/), result: "the sample form protected with AES-256 and verified" },
  { id: "rotate-pdf", files: corpus("scanned.pdf"), before: [click(/^Rotate all right$/)], action: run(/^(Rotate PDF|Apply rotation)$/), result: "the scanned-style sample with its pages rotated" },
  { id: "organize-pdf", files: corpus("slides.pdf"), result: "the 10 slides of the sample deck as thumbnails, ready to reorder" },
  { id: "delete-pdf-pages", files: corpus("slides.pdf"), result: "page thumbnails of the sample deck, ready to pick pages to delete" },
  { id: "extract-pdf-pages", files: corpus("report.pdf"), result: "page thumbnails of the sample report, ready to pick pages to extract" },
  { id: "page-numbers", files: corpus("report.pdf"), action: run(/^Add page numbers$/), result: "page numbers added to the 11-page sample report" },
  { id: "watermark-pdf", files: corpus("report.pdf"), before: [async (p) => { const t = p.getByRole("textbox").first(); if (await t.count()) await t.fill("DRAFT"); }], action: run(/^Add watermark$/), result: "a text watermark added to all 11 pages of the sample report" },
  { id: "pdf-to-txt", files: corpus("book.pdf"), action: run(/^Convert to TXT$/), result: "the 341-page sample book converted to plain text" },
  { id: "extract-images-from-pdf", files: corpus("brochure.pdf"), action: run(/^Extract images$/), result: "the six photographs extracted from the sample brochure" },
  { id: "edit-pdf-metadata", files: corpus("report.pdf"), action: run(/^Save metadata$/), result: "the sample report's document properties saved" },
  { id: "fill-pdf-forms", files: corpus("form.pdf"), before: [async (p) => { const t = p.getByRole("textbox").first(); await t.fill("Asha Rao"); }], action: run(/^Save filled PDF$/), result: "a field of the sample library form filled in and saved" },
  { id: "flatten-pdf-form", files: corpus("form.pdf"), action: run(/^Flatten form$/), result: "the 19 fields of the sample form flattened into the page" },
  { id: "add-qr-code", files: corpus("report.pdf"), before: [async (p) => { const t = p.getByRole("textbox").first(); await t.fill("https://www.kissthepdf.space"); }], action: run(/^Add QR code$/), result: "a QR code added to the sample report" },
  { id: "invoice-generator", files: [], after: [click(/^Fill sample$/)], result: "the invoice editor filled with its built-in sample data, with the live PDF preview" },
  { id: "resume-maker", files: [], after: [async (p) => p.getByRole("tab", { name: /^Check$/ }).first().click()], result: "the resume check panel for the built-in example resume, next to the page preview" },
  { id: "social-media-post-maker", files: [], after: [async (p) => p.getByText(/^Flash sale$/).first().click()], result: "the Flash sale template picked from the gallery, in the live preview" },
  { id: "free-fonts", files: [], after: [async (p) => { const s = p.getByRole("searchbox").first(); if (await s.count()) await s.fill("garamond"); else await p.getByRole("textbox").first().fill("garamond"); }], result: "the font library filtered to Garamond families" },
  { id: "qr-code-generator", files: [], after: [async (p) => { await p.getByRole("textbox").first().fill("https://www.kissthepdf.space"); }], result: "a QR code generated for a web address" },
];

async function toWebp(png) {
  const sharp = (await import("sharp")).default;
  for (const q of [72, 62, 52, 44]) {
    const out = await sharp(png).webp({ quality: q, effort: 6 }).toBuffer();
    if (out.length <= MAX_BYTES) return { data: out, quality: q };
  }
  const out = await sharp(png).resize({ width: 960 }).webp({ quality: 50, effort: 6 }).toBuffer();
  return { data: out, quality: 50, resized: true };
}

async function settle(p) {
  await p.waitForLoadState("networkidle").catch(() => {});
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(600);
}

async function shoot(p, file) {
  const png = await p.screenshot({ clip: CLIP });
  const { data, quality } = await toWebp(png);
  writeFileSync(join(SCREENS_DIR, file), data);
  return { bytes: data.length, quality };
}

export async function captureScreens(only = []) {
  mkdirSync(SCREENS_DIR, { recursive: true });
  const listPath = join(CONTENT_DIR, "screens.json");
  const prev = existsSync(listPath) ? JSON.parse(readFileSync(listPath, "utf8")) : { tools: {} };
  const today = new Date().toISOString().slice(0, 10);
  const pw = await loadPlaywright();
  const browser = await pw.chromium.launch();
  const failures = [];
  const tools = { ...prev.tools };
  try {
    for (const r of RECIPES) {
      if (only.length && !only.includes(r.id)) continue;
      const ctx = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 1, reducedMotion: "reduce" });
      const p = await ctx.newPage();
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      try {
        await p.goto(`${BASE}/${r.id}`, { waitUntil: "load" });
        await settle(p);
        // The tool is a lazy client chunk: wait until it has rendered before the "empty" shot.
        if (r.files.length) await p.locator("input[type=file]").first().waitFor({ state: "attached", timeout: 20_000 });
        else await p.waitForTimeout(2500);
        await settle(p);
        const name = (await p.locator("h1").first().innerText()).trim();
        const empty = await shoot(p, `${r.id}-empty.webp`);
        if (r.files.length) {
          await p.locator("input[type=file]").first().setInputFiles(r.files);
          await settle(p);
          await p.waitForTimeout(1500);
        }
        for (const step of r.before ?? []) {
          await step(p);
          await p.waitForTimeout(300);
        }
        if (r.action) {
          await r.action(p);
          await p.getByText(RESULT).first().waitFor({ timeout: 60_000 }).catch(async () => {
            await p.getByRole("button", { name: RESULT }).first().waitFor({ timeout: 5_000 });
          });
        }
        for (const step of r.after ?? []) await step(p);
        await settle(p);
        // Running a tool can scroll the page's scroll container; the result view is at the top.
        await p.evaluate(() => {
          window.scrollTo(0, 0);
          for (const el of document.querySelectorAll("*")) if (el.scrollTop > 0) el.scrollTop = 0;
        });
        await p.waitForTimeout(400);
        await p.waitForTimeout(800);
        const result = await shoot(p, `${r.id}.webp`);
        tools[r.id] = {
          captured: today,
          viewport: `${VIEW.width}×${VIEW.height}`,
          empty: { src: `/proof/screens/${r.id}-empty.webp`, width: CLIP.width, height: CLIP.height, bytes: empty.bytes, caption: r.files.length ? "the tool before a file is opened" : "the tool as it first opens", alt: `${name}: ${r.files.length ? "the tool before a file is opened" : "the tool as it first opens"} (desktop screenshot)` },
          result: { src: `/proof/screens/${r.id}.webp`, width: CLIP.width, height: CLIP.height, bytes: result.bytes, caption: r.result, alt: `${name}: ${r.result} (desktop screenshot, ${today})` },
          pageErrors: errors.length,
        };
        console.log(`[screens] ${r.id}: ${(empty.bytes / 1024).toFixed(0)} KB + ${(result.bytes / 1024).toFixed(0)} KB${errors.length ? ` (${errors.length} page errors)` : ""}`);
      } catch (e) {
        failures.push(r.id);
        await p.screenshot({ path: join(tmpdir(), `proof-${r.id}-FAILED.png`) }).catch(() => {});
        console.warn(`[screens] ${r.id} FAILED: ${String(e.message ?? e).split("\n")[0]}`);
        const buttons = await p.locator("main button:visible").allInnerTexts().catch(() => []);
        console.warn(`          visible buttons: ${buttons.map((b) => b.trim()).filter(Boolean).slice(0, 25).join(" | ")}`);
      } finally {
        await ctx.close();
      }
    }
  } finally {
    await browser.close();
  }
  writeFileSync(listPath, `${JSON.stringify({ generated: today, baseUrl: "local production build (next start)", tools }, null, 2)}\n`);
  console.log(`[screens] wrote src/content/proof/screens.json${failures.length ? `; failed: ${failures.join(", ")}` : ""}`);
  return failures;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await captureScreens(process.argv.slice(2));
}
