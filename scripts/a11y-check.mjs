// Accessibility and layout smoke check over a running site (e.g. `npx next start -p 3210`).
//
// For each page, at desktop (1440×900) and mobile (390×844):
//   - runs axe-core (loaded from node_modules, no CDN) with the WCAG 2 A/AA rules
//     plus best practices, and lists every violation by rule and impact
//   - checks there is exactly one H1, that it is visible and not cut off
//     (no ellipsis/overflow), and that the page has no horizontal overflow
//   - collects console errors and page errors
//   - optionally saves a screenshot of the first screen (--shots <dir>)
//
// Usage: node scripts/a11y-check.mjs [--base http://localhost:3210] [--shots <dir>] [--pages /a,/b] [--strict]
//   --strict  exit 1 when any serious/critical axe violation or layout problem is found
//
// Needs Playwright (not a dependency: the project's own install, else the npx
// cache after `npx playwright install chromium`, or PLAYWRIGHT_DIR) and
// axe-core (present via eslint-plugin-jsx-a11y; add it as a devDependency to pin it).
import { existsSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const arg = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const BASE = arg("--base", "http://localhost:3210").replace(/\/$/, "");
const SHOTS = arg("--shots", null);
const STRICT = args.includes("--strict");

const DEFAULT_PAGES = [
  "/",
  "/tools",
  "/tools/security",
  "/tools/privacy",
  "/tools/convert",
  "/merge-pdf",
  "/compress-pdf",
  "/compress-pdf-to-100kb",
  "/pdf-to-word",
  "/split-pdf",
  "/protect-pdf",
  "/redact-pdf",
  "/remove-pdf-password",
  "/invoice-generator",
  "/json-formatter",
  "/free-fonts",
  "/resume-maker",
  "/password-generator",
  "/exif-remover",
  "/gst-calculator",
  "/about",
  "/privacy",
];
const PAGES = arg("--pages", null)?.split(",") ?? DEFAULT_PAGES;
const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];

async function loadPlaywright() {
  try {
    return await import("playwright");
  } catch {
    /* not installed locally */
  }
  const dirs = process.env.PLAYWRIGHT_DIR ? [process.env.PLAYWRIGHT_DIR] : [];
  const npx = join(homedir(), ".npm", "_npx");
  if (existsSync(npx)) for (const d of readdirSync(npx)) dirs.push(join(npx, d, "node_modules", "playwright"));
  const found = dirs
    .filter((d) => existsSync(join(d, "package.json")))
    .map((d) => ({ d, v: JSON.parse(readFileSync(join(d, "package.json"), "utf8")).version }))
    .sort((a, b) => b.v.localeCompare(a.v, undefined, { numeric: true }));
  if (!found.length) throw new Error("Playwright not found. Run `npx playwright install chromium` once (or set PLAYWRIGHT_DIR).");
  const mod = await import(pathToFileURL(join(found[0].d, "index.mjs")).href);
  return mod.default ?? mod;
}

const require = createRequire(import.meta.url);
const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const { chromium } = await loadPlaywright();
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

const browser = await chromium.launch();
const summary = { pages: 0, violations: new Map(), layout: [], console: [] };

for (const vp of VIEWPORTS) {
  const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  for (const path of PAGES) {
    const page = await context.newPage();
    const errors = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(String(e)));
    const res = await page.goto(BASE + path, { waitUntil: "networkidle" }).catch((e) => ({ status: () => String(e) }));
    await page.waitForTimeout(400);
    summary.pages++;
    const tag = `${vp.name} ${path}`;
    if (res?.status() !== 200) summary.layout.push(`${tag}: HTTP ${res?.status()}`);

    const layout = await page.evaluate(() => {
      const h1s = [...document.querySelectorAll("h1")];
      const problems = [];
      if (h1s.length !== 1) problems.push(`${h1s.length} H1 elements`);
      for (const h of h1s) {
        const r = h.getBoundingClientRect();
        const cs = getComputedStyle(h);
        if (!r.width || !r.height || cs.visibility === "hidden" || cs.display === "none") problems.push("H1 not visible");
        if (h.scrollWidth > h.clientWidth + 1 || cs.textOverflow === "ellipsis") problems.push(`H1 cut off: "${h.textContent?.trim()}"`);
        if (r.top > window.innerHeight) problems.push("H1 below the first screen");
      }
      const doc = document.documentElement;
      if (doc.scrollWidth > window.innerWidth + 1) problems.push(`horizontal overflow ${doc.scrollWidth}px > ${window.innerWidth}px`);
      // Heading order: no level jumps by more than one going down.
      const levels = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].filter((h) => h.getClientRects().length).map((h) => Number(h.tagName[1]));
      for (let i = 1; i < levels.length; i++) if (levels[i] > levels[i - 1] + 1) {
        problems.push(`heading jumps h${levels[i - 1]}→h${levels[i]}`);
        break;
      }
      return { problems, h1: h1s.map((h) => h.textContent?.trim()) };
    });
    for (const p of layout.problems) summary.layout.push(`${tag}: ${p}`);

    await page.addScriptTag({ content: axeSource });
    const axe = await page.evaluate(async () =>
      // eslint-disable-next-line no-undef
      (await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"] } })).violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        help: v.help,
        nodes: v.nodes.slice(0, 3).map((n) => n.target.join(" ")),
        count: v.nodes.length,
      })),
    );
    for (const v of axe) {
      const key = `${v.impact} ${v.id}: ${v.help}`;
      if (!summary.violations.has(key)) summary.violations.set(key, []);
      summary.violations.get(key).push(`${tag} (${v.count}) ${v.nodes.join(" | ")}`);
    }
    for (const e of errors) summary.console.push(`${tag}: ${e.slice(0, 200)}`);
    if (SHOTS) await page.screenshot({ path: join(SHOTS, `${vp.name}${path === "/" ? "-home" : path.replace(/\//g, "-")}.png`) });
    console.log(`${tag.padEnd(36)} H1: ${layout.h1.join(" / ").slice(0, 70)}  axe: ${axe.length}  layout: ${layout.problems.length}  console: ${errors.length}`);
    await page.close();
  }
  await context.close();
}
await browser.close();

console.log(`\n${summary.pages} page loads.`);
console.log(`\nAxe violations (${summary.violations.size} rules):`);
for (const [k, list] of [...summary.violations].sort()) {
  console.log(`- ${k} — ${list.length} page loads`);
  for (const l of list.slice(0, 4)) console.log(`    ${l}`);
}
console.log(`\nLayout problems (${summary.layout.length}):`);
for (const l of summary.layout) console.log(`- ${l}`);
console.log(`\nConsole errors (${summary.console.length}):`);
for (const l of summary.console.slice(0, 40)) console.log(`- ${l}`);

const serious = [...summary.violations.keys()].some((k) => /^(serious|critical) /.test(k));
if (STRICT && (serious || summary.layout.length)) process.exit(1);
