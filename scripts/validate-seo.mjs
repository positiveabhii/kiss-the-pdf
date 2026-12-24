// SEO build check. Reads the prerendered HTML in .next/server/app and fails
// (exit 1) when an indexable page breaks a rule:
//   - <title> missing, duplicated, or longer than 60 characters
//   - meta description missing, duplicated, or outside 110–140 characters (see docs/SEO-PLAN.md)
//   - canonical missing, not absolute https://www, or not self-referencing
//   - og:title / og:description / twitter tags missing or not matching
//   - no JSON-LD, invalid JSON-LD, or no BreadcrumbList (home pages excepted)
//   - tool pages without SoftwareApplication; blog/guide pages without Article
//   - sitemap entries that are noindex or have no page
//   - hreflang alternates that leave out x-default, English or the page's own language
//
// Pages are prerendered per language: /en/<path> is served at /<path>, the
// others keep their prefix (/es/<path>). A non-English page whose canonical is
// the English page (copy not translated yet) is an alternate, not checked as
// its own page. Length limits are English guidance and apply to English pages.
// Non-English tool pages render on first request (ISR), so their sitemap
// entries need no prerendered file.
//
// Usage: node scripts/validate-seo.mjs [--csv <file>] [--warn]
//   --csv   also write one row per URL (used for before/after reports)
//   --warn  report problems but exit 0 (also: SEO_CHECK=warn)
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const appDir = join(root, ".next", "server", "app");
const ORIGIN = "https://www.kissthepdf.space";
const TITLE_MAX = 60;
const DESC_MIN = 110;
const DESC_MAX = 140;
const LOCALES = ["en", "es", "pt", "fr", "de", "it", "id", "tr", "ru", "ja", "zh", "ar", "hi", "bn", "ta"];
const PREFIXED = LOCALES.filter((l) => l !== "en");
const TAGS = { pt: "pt-BR", zh: "zh-Hans" };
const splitLocale = (path) => {
  const seg = path.split("/")[1];
  if (PREFIXED.includes(seg)) return { locale: seg, rest: path.slice(seg.length + 1) || "/" };
  return { locale: "en", rest: path };
};

const args = process.argv.slice(2);
const csvPath = args.includes("--csv") ? args[args.indexOf("--csv") + 1] : null;
const warnOnly = args.includes("--warn") || process.env.SEO_CHECK === "warn";

if (!existsSync(appDir)) {
  console.error("validate-seo: .next/server/app not found. Run `next build` first.");
  process.exit(1);
}

const decode = (s) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
const first = (html, re) => {
  const m = html.match(re);
  return m ? decode(m[1]) : "";
};
const meta = (html, attr, name) =>
  first(html, new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`));

/** Every prerendered page: internal path → public URL path. */
function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (f.endsWith(".html")) out.push(p);
  }
  return out;
}

function schemaTypes(html) {
  const types = [];
  let invalid = false;
  for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      const visit = (node) => {
        if (Array.isArray(node)) return node.forEach(visit);
        if (!node || typeof node !== "object") return;
        if (node["@type"]) types.push(...[].concat(node["@type"]));
        if (node["@graph"]) visit(node["@graph"]);
      };
      visit(JSON.parse(m[1]));
    } catch {
      invalid = true;
    }
  }
  return { types: [...new Set(types)], invalid };
}

const toolPaths = new Set();
{
  // Tool and preset pages are the single-segment routes rendered by (app)/[tool].
  const cfg = ["src/config/tools.ts", "src/config/tool-variants.ts"]
    .concat(existsSync(join(root, "src/config/toolsets")) ? readdirSync(join(root, "src/config/toolsets")).map((f) => `src/config/toolsets/${f}`) : [])
    .map((f) => readFileSync(join(root, f), "utf8"))
    .join("\n");
  for (const m of cfg.matchAll(/\bhref: "(\/[^"\/]+)"/g)) toolPaths.add(m[1]);
  for (const m of cfg.matchAll(/\bslug: [`"]([a-z0-9-]+)[`"]/g)) toolPaths.add(`/${m[1]}`);
  // Size presets are generated from a template (compress-pdf-to-${size}).
  for (const m of cfg.matchAll(/\bkb: (\d+)/g)) {
    const kb = Number(m[1]);
    toolPaths.add(`/compress-pdf-to-${kb >= 1024 ? `${kb / 1024}mb` : `${kb}kb`}`);
  }
}

const rows = [];
for (const file of walk(appDir)) {
  let internal = "/" + relative(appDir, file).replace(/\.html$/, "");
  internal = internal.replace(/\/index$/, "") || "/";
  if (internal === "/index") internal = "/";
  if (internal.startsWith("/_")) continue;
  // /en/x is served at /x; the [lang] route folder itself holds no real page.
  if (internal.startsWith("/[lang]")) continue;
  const path = internal === "/en" ? "/" : internal.startsWith("/en/") ? internal.slice(3) : internal;
  const { locale, rest } = splitLocale(path);
  const html = readFileSync(file, "utf8");
  const robots = meta(html, "name", "robots");
  const { types, invalid } = schemaTypes(html);
  rows.push({
    path,
    locale,
    rest,
    url: ORIGIN + (path === "/" ? "" : path),
    indexable: !/noindex/.test(robots),
    title: first(html, /<title>([\s\S]*?)<\/title>/),
    description: meta(html, "name", "description"),
    canonical: first(html, /<link rel="canonical" href="([^"]*)"/),
    h1: [...html.matchAll(/<h1[\s>][\s\S]*?<\/h1>/g)].map((m) => decode(m[0].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim())),
    ogTitle: meta(html, "property", "og:title"),
    ogDescription: meta(html, "property", "og:description"),
    ogUrl: meta(html, "property", "og:url"),
    ogImage: meta(html, "property", "og:image"),
    twTitle: meta(html, "name", "twitter:title"),
    twDescription: meta(html, "name", "twitter:description"),
    twCard: meta(html, "name", "twitter:card"),
    hreflang: [...html.matchAll(/<link rel="alternate" hrefLang="([^"]+)"/g)].map((m) => m[1]),
    schema: types,
    schemaInvalid: invalid,
    kind: toolPaths.has(rest)
        ? "tool"
        : /^\/blog\/tag\//.test(path)
          ? "tag"
          : /^\/blog\/./.test(path)
            ? "blog"
            : /^\/guides\/./.test(path)
              ? "guide"
              : /^\/docs/.test(path)
                ? "docs"
                : "page",
  });
}
rows.sort((a, b) => a.path.localeCompare(b.path));

const problems = [];
const add = (row, msg) => {
  row.issues = [...(row.issues ?? []), msg];
  problems.push(`${row.path}: ${msg}`);
};
// A translated page canonicalises to itself; an untranslated one points at the English page.
const isAlternate = (r) => r.locale !== "en" && r.canonical.replace(/\/$/, "") === (ORIGIN + (r.rest === "/" ? "" : r.rest)).replace(/\/$/, "");
for (const r of rows) r.alternate = isAlternate(r);
const indexable = rows.filter((r) => r.indexable && !r.alternate);
const dup = (key) => {
  const seen = new Map();
  for (const r of indexable) if (r[key]) seen.set(r[key], [...(seen.get(r[key]) ?? []), r]);
  for (const [, list] of seen) if (list.length > 1) for (const r of list) add(r, `duplicate ${key} (shared with ${list.find((o) => o !== r).path})`);
};
// The brand suffix is not part of what must match in social tags.
const sameText = (a, b) => a === b || a.replace(/ \| KissThePDF( Docs)?$/, "") === b.replace(/ \| KissThePDF( Docs)?$/, "");

for (const r of indexable) {
  const isHome = r.rest === "/";
  const english = r.locale === "en";
  if (!r.title) add(r, "missing title");
  else if (english && r.title.length > TITLE_MAX) add(r, `title is ${r.title.length} chars (max ${TITLE_MAX})`);
  if (!r.description) add(r, "missing description");
  else if (english && (r.description.length < DESC_MIN || r.description.length > DESC_MAX))
    add(r, `description is ${r.description.length} chars (${DESC_MIN}–${DESC_MAX})`);
  if (!r.canonical) add(r, "missing canonical");
  else if (r.canonical.replace(/\/$/, "") !== r.url.replace(/\/$/, "")) add(r, `canonical is ${r.canonical}, expected ${r.url}`);
  if (r.h1.length !== 1) add(r, `${r.h1.length} h1 elements`);
  if (!r.ogTitle || !r.ogDescription || !r.ogImage) add(r, "incomplete Open Graph tags");
  else {
    if (!sameText(r.ogTitle, r.title)) add(r, "og:title does not match title");
    if (r.ogDescription !== r.description) add(r, "og:description does not match description");
    if (r.ogUrl.replace(/\/$/, "") !== r.url.replace(/\/$/, "")) add(r, `og:url is ${r.ogUrl}`);
  }
  if (!r.twCard || !r.twTitle || !r.twDescription) add(r, "incomplete Twitter tags");
  else {
    if (!sameText(r.twTitle, r.title)) add(r, "twitter:title does not match title");
    if (r.twDescription !== r.description) add(r, "twitter:description does not match description");
  }
  if (r.schemaInvalid) add(r, "invalid JSON-LD");
  if (r.schema.length === 0) add(r, "no JSON-LD");
  if (!isHome && !r.schema.includes("BreadcrumbList")) add(r, "no BreadcrumbList schema");
  const isTool = r.kind === "tool";
  if (isTool && !r.schema.includes("SoftwareApplication")) add(r, "tool page without SoftwareApplication schema");
  if ((r.kind === "blog" || r.kind === "guide") && !r.schema.some((t) => /Article|BlogPosting/.test(t))) add(r, "no Article schema");
  // Language alternates are optional (a page only English has none); when present they
  // must name English, x-default and the page's own language.
  if (r.hreflang.length > 0) {
    const own = TAGS[r.locale] ?? r.locale;
    for (const need of ["en", "x-default", own]) if (!r.hreflang.includes(need)) add(r, `hreflang without ${need}`);
  }
}
dup("title");
dup("description");

// Sitemap: /sitemap.xml is an index of the per-section sitemaps (/sitemap/<section>.xml).
// Every entry is an indexable prerendered page, every indexable page is listed, and
// every section the index names was prerendered.
const sitemapFile = join(appDir, "sitemap.xml.body");
if (existsSync(sitemapFile)) {
  const index = readFileSync(sitemapFile, "utf8");
  const parts = [...index.matchAll(/<sitemap>\s*<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1]));
  let xml = parts.length ? "" : index;
  for (const part of parts) {
    const rel = part.replace(ORIGIN, "").replace(/^\//, "");
    const file = join(appDir, `${rel}.body`);
    if (existsSync(file)) xml += readFileSync(file, "utf8");
    else problems.push(`sitemap: index lists ${part}, which was not prerendered`);
  }
  const locs = new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1]).replace(/\/$/, "")));
  const byUrl = new Map(rows.map((r) => [r.url.replace(/\/$/, ""), r]));
  for (const loc of locs) {
    const row = byUrl.get(loc);
    const { locale, rest } = splitLocale(loc.replace(ORIGIN, "") || "/");
    // Non-English tool and template pages render on first request; the English page stands in for them.
    if (!row && locale !== "en" && (toolPaths.has(rest) || byUrl.has(`${ORIGIN}${rest}`.replace(/\/$/, "")))) continue;
    if (!row) problems.push(`sitemap: ${loc} has no prerendered page`);
    else if (row.alternate) add(row, "page that canonicalises to English listed in sitemap");
    else if (!row.indexable) add(row, "noindex page listed in sitemap");
  }
  for (const r of indexable) if (!locs.has(r.url.replace(/\/$/, ""))) add(r, "indexable page missing from sitemap");
  for (const r of rows) r.inSitemap = locs.has(r.url.replace(/\/$/, ""));
  const lastmods = [...xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
  const today = new Date().toISOString().slice(0, 10);
  if (lastmods.length > 20 && lastmods.every((d) => d.slice(0, 10) === today)) problems.push("sitemap: every lastmod is today's date (build time, not a real modification date)");
} else {
  problems.push("sitemap: sitemap.xml was not prerendered");
}

if (csvPath) {
  const cell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const header = ["url", "kind", "indexable", "in_sitemap", "title", "title_length", "description", "description_length", "h1", "canonical", "og_title", "og_description", "hreflang", "schema_types", "issues"];
  const lines = rows.map((r) =>
    [r.url, r.kind, r.indexable, r.inSitemap ?? "", r.title, r.title.length, r.description, r.description.length, r.h1.join(" / "), r.canonical, r.ogTitle, r.ogDescription, r.hreflang.join(" "), r.schema.join(" "), (r.issues ?? []).join("; ")].map(cell).join(",")
  );
  writeFileSync(csvPath, [header.join(","), ...lines].join("\n") + "\n");
}

const failing = new Set(rows.filter((r) => r.issues).map((r) => r.path));
console.log(`validate-seo: ${rows.length} pages, ${indexable.length} indexable, ${failing.size} with problems, ${problems.length} problems.`);
if (problems.length) {
  const byKind = new Map();
  for (const p of problems) {
    const key = p.replace(/^[^:]+: /, "").replace(/\d+/g, "N").replace(/\(shared with [^)]+\)/, "").replace(/ is https?:\S+.*/, "");
    byKind.set(key, (byKind.get(key) ?? 0) + 1);
  }
  for (const [k, n] of [...byKind].sort((a, b) => b[1] - a[1]).slice(0, 25)) console.log(`  ${String(n).padStart(4)}  ${k}`);
  const limit = Number(process.env.SEO_CHECK_LIST ?? 40);
  for (const p of problems.slice(0, limit)) console.log(`  - ${p}`);
  if (problems.length > limit) console.log(`  … ${problems.length - limit} more (SEO_CHECK_LIST=1000 to list all, --csv <file> for a full report)`);
  if (!warnOnly) process.exit(1);
}
