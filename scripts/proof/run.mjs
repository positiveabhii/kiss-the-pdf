// Regenerates the proof shown on tool pages: corpus, benchmarks, resume ATS
// results, gallery thumbnails and (with a running server) UI screenshots.
//
//   npm run proof                       everything except screenshots
//   npm run proof -- --screens          also screenshots (needs `next start -p 3220`)
//   npm run proof -- --only=bench,ats   pick steps: corpus, bench, ats, gallery, screens
//   npm run proof -- --force-corpus     rebuild the corpus PDFs from their sources
//
// See scripts/proof/README.md.
import { cpus, platform, release, totalmem } from "node:os";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { buildCorpus } from "./corpus.mjs";
import { bundleHarness } from "./lib/bundle.mjs";
import { CONTENT_DIR, GALLERY_DIR } from "./lib/paths.mjs";
import { loadPlaywright } from "./lib/playwright.mjs";
import { startStaticServer } from "./lib/static-server.mjs";

const args = process.argv.slice(2);
const only = args.find((a) => a.startsWith("--only="))?.slice(7).split(",");
const want = (step) => (only ? only.includes(step) : step !== "screens" || args.includes("--screens"));
const today = new Date().toISOString().slice(0, 10);

const GALLERY_META = {
  "invoice-generator": { title: "Invoice templates", noun: "invoice template", what: "a sample GST invoice rendered to PDF by the Invoice Generator" },
  "resume-maker": { title: "Resume templates", noun: "resume template", what: "the same fictional sample resume exported to PDF by the Resume Maker" },
  "social-media-post-maker": { title: "Post templates", noun: "post template", what: "a 1080 × 1350 post drawn by the Social Media Post Maker with its sample text" },
  "free-fonts": { title: "Font specimens", noun: "font", what: "a specimen drawn with the web font files the Free Fonts library serves" },
};

function writeJson(name, data) {
  mkdirSync(CONTENT_DIR, { recursive: true });
  writeFileSync(join(CONTENT_DIR, name), `${JSON.stringify(data, null, 2)}\n`);
  console.log(`[proof] wrote src/content/proof/${name}`);
}

async function main() {
  const corpus = want("corpus") ? await buildCorpus({ force: args.includes("--force-corpus") }) : JSON.parse(readFileSync(join(CONTENT_DIR, "corpus.json"), "utf8")).files;
  if (want("bench") || want("ats") || want("gallery")) await runHarness(corpus);
  if (want("screens")) {
    const { captureScreens } = await import("./screens.mjs");
    await captureScreens();
  }
}

async function runHarness(corpus) {
  const bundleDir = await bundleHarness();
  const { server, origin } = await startStaticServer(bundleDir);
  const pw = await loadPlaywright();
  const browser = await pw.chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(`${origin}/__proof/index.html`);
    await page.waitForFunction(() => window.proof?.ready, null, { timeout: 30_000 });
    const machine = {
      cpu: cpus()[0]?.model ?? "unknown",
      cores: cpus().length,
      memoryGb: Math.round(totalmem() / 2 ** 30),
      os: `${platform()} ${release()}`,
      node: process.version,
      browser: `Chromium ${browser.version()} (headless, Playwright)`,
    };

    if (want("bench")) {
      console.log("[proof] benchmarks… (a few minutes)");
      const files = corpus.filter((c) => c.file.endsWith(".pdf")).map((c) => ({ id: c.id, kind: c.kind, url: c.file, structure: c.structure }));
      const r = await page.evaluate((f) => window.proof.benchmarks(f), files);
      writeJson("benchmarks.json", {
        generated: today,
        environment: { ...machine, ...r.env },
        method: [
          "Each tool's own code (the same modules the tool page loads) was run in one headless Chromium tab on this machine; nothing was uploaded anywhere.",
          "Times are wall-clock milliseconds from performance.now(), the median of 3 runs (1 run for the long book and for the brochure in PDF to JPG), after one untimed warm-up that loads the libraries.",
          "Sizes are bytes of the files produced. Compress never returns a bigger file: when compression does not help, the original is kept and the result shows 0%.",
          "Target size asks for a quarter of the original size (minimum 20 KB).",
          "PDF to Word is measured by opening the .docx and counting what is in word/document.xml (heading styles, tables, images) and how many of the PDF's words (from pdf.js) are in it.",
          "PDF to JPG renders up to the first 20 pages at quality 'high', as the tool does.",
          "Protect PDF uses AES-256 with an open password, including the tool's own verification pass (it re-opens the file with qpdf), then checks independently that qpdf refuses the file without the password.",
          "Results depend on the device and browser: a phone will be slower. Repeated full runs on the same laptop differed by up to about 2× in time (other programs were running), never in sizes.",
        ],
        corpus,
        compress: r.compress,
        merge: r.merge,
        word: r.word,
        jpg: r.jpg,
        protect: r.protect,
      });
    }

    if (want("ats")) {
      console.log("[proof] resume ATS…");
      const rows = await page.evaluate(() => window.proof.ats());
      writeJson("resume-ats.json", {
        generated: today,
        environment: machine,
        sample: "The Software Engineer example resume (fictional person, from src/features/tools/resume/examples.ts), applied to every template exactly as the editor does when a template is picked.",
        method: [
          "Each template's PDF was exported with the Resume Maker's own layout and PDF code and read back with pdf.js text extraction (the text layer, as most ATS parsers read it).",
          "'Reading order' fails if any section's first entry is not found between its own heading and the next heading.",
          "Headings must each be a line of their own; contact details and every date range must come back intact; a long wrapped bullet must read back as one sentence.",
          "A second, position-based read (top to bottom, left to right, as layout-only parsers do) is reported separately: two-column layouts are expected to mix columns there.",
          "This is our own test of extracted text, not a run through any commercial ATS product.",
        ],
        templates: rows,
      });
    }

    if (want("gallery")) {
      console.log("[proof] gallery thumbnails…");
      const g = await page.evaluate((d) => window.proof.gallery(d), today);
      const out = { generated: today, tools: {} };
      for (const [tool, items] of Object.entries(g)) {
        const meta = GALLERY_META[tool];
        const dir = join(GALLERY_DIR, tool);
        rmSync(dir, { recursive: true, force: true });
        mkdirSync(dir, { recursive: true });
        out.tools[tool] = {
          title: meta.title,
          note: `Each thumbnail is ${meta.what}, generated on ${today}.`,
          items: items.map((it) => {
            writeFileSync(join(dir, `${it.id}.webp`), Buffer.from(it.webp, "base64"));
            return {
              id: it.id,
              name: it.name,
              group: it.group,
              alt: `${it.name} ${meta.noun}${it.group ? ` (${it.group})` : ""}: ${it.description}`,
              src: `/proof/gallery/${tool}/${it.id}.webp`,
              width: it.width,
              height: it.height,
            };
          }),
        };
        console.log(`[proof]   ${tool}: ${items.length} thumbnails`);
      }
      writeJson("galleries.json", out);
    }
    if (errors.length) console.warn("[proof] page errors:", errors);
  } finally {
    await browser.close();
    server.close();
    rmSync(bundleDir, { recursive: true, force: true });
  }
}

await main();
