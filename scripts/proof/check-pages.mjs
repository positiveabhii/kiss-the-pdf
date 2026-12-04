// Checks tool pages that show proof: the section renders, images are lazy and
// sized, no console errors, no horizontal overflow at desktop and phone width.
//
//   node scripts/proof/check-pages.mjs [outDir]    (server on PROOF_BASE_URL, default :3220)
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import { loadPlaywright } from "./lib/playwright.mjs";

const BASE = process.env.PROOF_BASE_URL ?? "http://localhost:3220";
const OUT = process.argv[2];
const PAGES = ["compress-pdf", "merge-pdf", "pdf-to-word", "pdf-to-jpg", "protect-pdf", "resume-maker", "invoice-generator", "social-media-post-maker", "free-fonts", "compress-pdf-to-100kb"];
const SIZES = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "phone", width: 390, height: 844 },
];

if (OUT) mkdirSync(OUT, { recursive: true });
const pw = await loadPlaywright();
const browser = await pw.chromium.launch();
let failed = 0;
for (const size of SIZES) {
  for (const id of PAGES) {
    const page = await browser.newPage({ viewport: { width: size.width, height: size.height } });
    const errors = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`${BASE}/${id}`, { waitUntil: "load" });
    const section = page.locator('section[aria-labelledby="tool-proof-heading"]');
    const present = (await section.count()) === 1;
    if (present) {
      await section.scrollIntoViewIfNeeded();
      await page.waitForTimeout(1200);
    }
    const r = await page.evaluate(() => {
      const s = document.querySelector('section[aria-labelledby="tool-proof-heading"]');
      const imgs = s ? [...s.querySelectorAll("img")] : [];
      const overflowing = [...document.querySelectorAll("body *")].filter((el) => {
        const b = el.getBoundingClientRect();
        // Elements inside horizontally scrollable regions (tables) are allowed to be wider.
        return b.right > window.innerWidth + 1 && !el.closest('[role="region"]') && getComputedStyle(el).position !== "fixed";
      }).length;
      return {
        docOverflow: document.documentElement.scrollWidth > window.innerWidth,
        overflowing,
        images: imgs.length,
        unsized: imgs.filter((i) => !i.getAttribute("width") || !i.getAttribute("height")).length,
        notLazy: imgs.filter((i) => i.getAttribute("loading") !== "lazy").length,
        noAlt: imgs.filter((i) => !i.alt).length,
        broken: imgs.filter((i) => i.complete && i.naturalWidth === 0).length,
        jsonLd: [...document.querySelectorAll('script[type="application/ld+json"]')].filter((x) => x.textContent.includes('"ItemList"') && x.textContent.includes("ImageObject")).length,
      };
    });
    const ok = present && !r.docOverflow && r.unsized === 0 && r.notLazy === 0 && r.noAlt === 0 && r.broken === 0 && errors.length === 0;
    if (!ok) failed++;
    console.log(`${ok ? "ok  " : "FAIL"} ${size.name.padEnd(7)} ${id.padEnd(24)} proof=${present} imgs=${r.images} unsized=${r.unsized} notLazy=${r.notLazy} noAlt=${r.noAlt} broken=${r.broken} docOverflow=${r.docOverflow} overflowingEls=${r.overflowing} itemListLd=${r.jsonLd} consoleErrors=${errors.length}${errors.length ? ` ${errors[0].slice(0, 120)}` : ""}`);
    if (OUT && present) {
      // Viewport shots from the section's heading down (element shots break inside the page's scroll container).
      await page.locator("#tool-proof-heading").evaluate((h) => h.scrollIntoView({ block: "start" }));
      await page.waitForTimeout(800);
      await page.screenshot({ path: join(OUT, `${size.name}-${id}.png`) });
      await page.mouse.wheel(0, size.height * 0.8);
      await page.waitForTimeout(800);
      await page.screenshot({ path: join(OUT, `${size.name}-${id}-2.png`) });
    }
    await page.close();
  }
}
await browser.close();
process.exit(failed ? 1 : 0);
