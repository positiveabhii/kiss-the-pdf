// Pre-build SEO check on the source data (no `next build` needed).
//
// Loads every tool, preset (variant) page, blog post, guide, category hub and
// static page, and applies the same rules scripts/validate-seo.mjs applies to
// the built HTML, plus a few content rules from docs/SEO-PLAN.md:
//   - <title> (with the site name appended when it fits) ≤ 60 characters
//   - meta description 140–158 characters
//   - titles, descriptions and H1s unique across all indexable pages
//   - every tool/preset has an H1, an intro, a how-to and ≥ 3 FAQs
//   - relatedTools ids exist; preset base tools exist
//
// Usage: node scripts/check-seo-data.mjs [--warn] [--json <file>]
//   --warn  print problems but exit 0
//   --json  also write the problems as JSON (used for reports)
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jiti = createJiti(root + "/", { alias: { "@": join(root, "src") } });
const load = (p) => jiti.import(join(root, p));

const args = process.argv.slice(2);
const warnOnly = args.includes("--warn");
const jsonOut = args.includes("--json") ? args[args.indexOf("--json") + 1] : null;

const { tools } = await load("src/config/tools.ts");
const { toolVariants } = await load("src/config/tool-variants.ts");
const { posts } = await load("src/content/blog/index.ts");
const { guides } = await load("src/content/guides/index.ts");
const { PAGE_SEO, CATEGORY_SEO, DOCS_SUFFIX } = await load("src/config/seo/pages.ts");
const { CATEGORIES, categorySlug } = await load("src/config/categories.ts");
const { fullTitle, TITLE_MAX, DESCRIPTION_MIN, DESCRIPTION_MAX } = await load("src/lib/seo.ts");

/** Every indexable page we can describe from source: { path, kind, owner, title, description, h1 }. */
const pages = [];
const problems = [];
const problem = (page, rule, detail) => problems.push({ path: page.path, kind: page.kind, owner: page.owner, rule, detail });

const byId = new Map(tools.map((t) => [t.id, t]));
// A tool page falls back to its how-to guide's FAQs, and the guide carries the step-by-step (see tool-page-view.tsx).
const guideFor = new Map(guides.map((g) => [g.toolId, g]));
const toolIds = new Set(byId.keys());

for (const t of tools) {
  pages.push({ path: t.href, kind: "tool", owner: t.category, title: fullTitle(t.seoTitle), description: t.seoDescription, h1: t.seoH1 ?? t.name, def: t });
}
for (const v of toolVariants) {
  const base = byId.get(v.baseToolId);
  if (!base) {
    problems.push({ path: `/${v.slug}`, kind: "preset", owner: "?", rule: "base-tool", detail: `unknown baseToolId ${v.baseToolId}` });
    continue;
  }
  const def = { ...base, ...v.definition };
  pages.push({ path: `/${v.slug}`, kind: "preset", owner: base.category, title: fullTitle(def.seoTitle), description: def.seoDescription, h1: def.seoH1 ?? def.name, def });
}
for (const p of posts) pages.push({ path: `/blog/${p.slug}`, kind: "blog", owner: "blog", title: fullTitle(p.seoTitle), description: p.description, h1: p.title });
for (const g of guides) pages.push({ path: `/guides/${g.slug}`, kind: "guide", owner: "guides", title: fullTitle(g.seoTitle), description: g.description, h1: g.title });
for (const c of CATEGORIES) {
  const copy = CATEGORY_SEO[categorySlug(c)];
  if (!copy) {
    problems.push({ path: `/tools/${categorySlug(c)}`, kind: "category", owner: c, rule: "copy", detail: "no CATEGORY_SEO entry (falls back to generated copy)" });
    continue;
  }
  pages.push({ path: `/tools/${categorySlug(c)}`, kind: "category", owner: c, title: fullTitle(copy.title), description: copy.description });
}
for (const [key, copy] of Object.entries(PAGE_SEO)) {
  const title = key === "home" ? copy.title : fullTitle(copy.title, key.startsWith("docs") ? DOCS_SUFFIX : undefined);
  pages.push({ path: key === "home" ? "/" : `/${key.replace(/^alt\/(.*)$/, "$1-alternative")}`, kind: "static", owner: "pages", title, description: copy.description });
}

for (const page of pages) {
  if (!page.title) problem(page, "title", "missing");
  else if (page.title.length > TITLE_MAX) problem(page, "title-length", `${page.title.length} chars: ${page.title}`);
  if (!page.description) problem(page, "description", "missing");
  else if (page.description.length < DESCRIPTION_MIN || page.description.length > DESCRIPTION_MAX)
    problem(page, "description-length", `${page.description.length} chars`);
  const d = page.def;
  if (d) {
    if (!d.introParagraph) problem(page, "intro", "no introParagraph");
    const guide = guideFor.get(d.id);
    if (!d.howTo?.steps?.length && !guide) problem(page, "howto", "no howTo steps and no guide (HowTo JSON-LD and the steps section are skipped)");
    const faqCount = d.faqs?.length ? d.faqs.length : (guide?.faqs?.length ?? 0);
    if (faqCount < 3) problem(page, "faqs", `${faqCount} FAQs (want ≥ 3, own or from the tool's guide)`);
    for (const id of d.relatedTools ?? []) if (!toolIds.has(id)) problem(page, "related", `unknown related tool ${id}`);
  }
}

for (const field of ["title", "description", "h1"]) {
  const seen = new Map();
  for (const page of pages) {
    const value = page[field]?.trim().toLowerCase();
    if (!value) continue;
    if (seen.has(value)) problem(page, `duplicate-${field}`, `same ${field} as ${seen.get(value)}`);
    else seen.set(value, page.path);
  }
}

const counts = {};
for (const p of problems) counts[p.rule] = (counts[p.rule] ?? 0) + 1;
console.log(`${pages.length} pages checked (${tools.length} tools, ${toolVariants.length} presets, ${posts.length} posts, ${guides.length} guides).`);
for (const p of problems) console.log(`${warnOnly ? "warn" : "ERROR"}: [${p.kind} · ${p.owner}] ${p.path} ${p.rule}: ${p.detail}`);
console.log(problems.length ? `\n${problems.length} problem(s): ${JSON.stringify(counts)}` : "No problems.");
if (jsonOut) writeFileSync(jsonOut, JSON.stringify(problems, null, 2));
process.exit(problems.length && !warnOnly ? 1 : 0);
