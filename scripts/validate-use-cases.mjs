// Checks src/content/use-cases/use-cases.json and fails (exit 1) when a record:
//   - has no official source: missing/non-https source_url, a host that is not on
//     the official allow-list below, no source_title, or no verbatim requirement_text
//   - has a missing, malformed, future or stale (> 1 year) last_verified date
//   - duplicates another page's slug, title, description or H1 (English and Hindi,
//     and against existing tool/preset titles and routes)
//   - breaks the SEO limits: title > 60 chars, description outside 110–140 chars
//   - does not have exactly 3 steps and 5 FAQs (unique questions) in each language
//   - embeds a tool that does not exist, or presets a target above the official max
//   - links to a related page that does not exist
// Warns when a record was last verified more than 180 days ago.
//
// Usage: node scripts/validate-use-cases.mjs  (also: npm run check:use-cases; runs in prebuild and CI)
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");
const records = JSON.parse(read("src/content/use-cases/use-cases.json"));

/** Hosts we accept as official: government domains and the bodies that run the exams. */
const OFFICIAL_HOSTS = [
  /\.gov\.in$/, /\.nic\.in$/, /\.ac\.in$/, /\.edu\.in$/, /\.res\.in$/,
  /(^|\.)nta\.ac\.in$/, /(^|\.)ibps\.in$/, /(^|\.)sbi\.co\.in$/, /(^|\.)bank\.sbi$/,
  /(^|\.)proteantech\.in$/, /(^|\.)protean-tinpan\.com$/, /(^|\.)utiitsl\.com$/,
  /(^|\.)samarth\.ac\.in$/, /(^|\.)iimcat\.ac\.in$/,
];
const TOOLS = ["compress-pdf", "jpg-to-pdf", "redact-pdf", "merge-pdf"];
const KINDS = ["document", "exam", "format"];
const HUB_SLUG = "government-exam-pdf-tools";
const TITLE_MAX = 60;
const DESC_MIN = 110;
const DESC_MAX = 140;

const errors = [];
const warnings = [];
const err = (slug, msg) => errors.push(`${slug ?? "(no slug)"}: ${msg}`);

// Existing routes and titles a use-case page must not collide with.
// Read from source text (not imported), like validate-seo.mjs, so this runs without a TS loader.
const toolsetDir = join(root, "src/config/toolsets");
const configSrc = ["src/config/tools.ts", "src/config/tool-variants.ts"]
  .concat(existsSync(toolsetDir) ? readdirSync(toolsetDir).map((f) => `src/config/toolsets/${f}`) : [])
  .map(read)
  .join("\n");
const toolIds = new Set([...configSrc.matchAll(/^\s+id: "([^"]+)"/gm)].map((m) => m[1]));
const variantSlugs = new Set([...configSrc.matchAll(/\bslug: [`"]([a-z0-9-]+)[`"]/g)].map((m) => m[1]));
// Size presets are generated from a template: /compress-pdf-to-<n>kb|mb.
for (const m of read("src/config/tool-variants.ts").matchAll(/kb: (\d+),/g)) {
  const kb = Number(m[1]);
  variantSlugs.add(`compress-pdf-to-${kb >= 1024 ? `${kb / 1024}mb` : `${kb}kb`}`);
}
const existingTitles = new Set([...configSrc.matchAll(/seoTitle: "([^"]+)"/g)].map((m) => m[1]));
const takenRoutes = new Set([...toolIds, ...variantSlugs, HUB_SLUG, "tools", "guides", "blog", "docs", "contact", "privacy", "security", "about", "terms", "ai-tools", "open-source", "offline-pdf-tools", "check-if-pdf-tool-uploads-files", "are-online-pdf-tools-safe"]);

const today = new Date().toISOString().slice(0, 10);
const slugs = new Set(records.map((r) => r.slug));
const seen = { slug: new Map(), title: new Map(), description: new Map(), h1: new Map() };
const claim = (kind, value, owner) => {
  if (!value) return;
  const key = value.trim().toLowerCase();
  if (seen[kind].has(key)) err(owner, `duplicate ${kind} "${value}" (also on ${seen[kind].get(key)})`);
  else seen[kind].set(key, owner);
};
const nonEmpty = (v) => typeof v === "string" && v.trim().length > 0;

function checkCopy(slug, c) {
  const where = slug;
  if (!c) return err(slug, "missing copy");
  for (const f of ["title", "description", "h1", "intro"]) if (!nonEmpty(c[f])) err(where, `missing ${f}`);
  if (c.title?.length > TITLE_MAX) err(where, `title is ${c.title.length} chars (max ${TITLE_MAX}): "${c.title}"`);
  if (c.description && (c.description.length < DESC_MIN || c.description.length > DESC_MAX))
    err(where, `description is ${c.description.length} chars (${DESC_MIN}–${DESC_MAX})`);
  if (existingTitles.has(c.title)) err(where, `title duplicates an existing tool page: "${c.title}"`);
  claim("title", c.title, where);
  claim("description", c.description, where);
  claim("h1", c.h1, where);
  if (!Array.isArray(c.steps) || c.steps.length !== 3) err(where, `needs exactly 3 steps (has ${c.steps?.length ?? 0})`);
  else c.steps.forEach((s, i) => (!nonEmpty(s.name) || !nonEmpty(s.text)) && err(where, `step ${i + 1} is empty`));
  if (!Array.isArray(c.faqs) || c.faqs.length !== 5) err(where, `needs exactly 5 FAQs (has ${c.faqs?.length ?? 0})`);
  else {
    const qs = new Set();
    for (const f of c.faqs) {
      if (!nonEmpty(f.question) || !nonEmpty(f.answer)) err(where, "empty FAQ");
      if (qs.has(f.question)) err(where, `repeated FAQ "${f.question}"`);
      qs.add(f.question);
    }
  }
  // Internal links in copy must point at pages that exist.
  const text = JSON.stringify(c);
  for (const [, href] of text.matchAll(/\]\((\/[^)\s]*)\)/g)) {
    const path = href.replace(/[?#].*$/, "");
    const seg = path.slice(1);
    if (!(toolIds.has(seg) || slugs.has(seg) || seg === HUB_SLUG || variantSlugs.has(seg)))
      err(where, `link to unknown page ${href}`);
  }
}

for (const r of records) {
  const slug = r.slug;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug ?? "")) err(slug, "slug must be lowercase-kebab-case");
  claim("slug", slug, slug);
  if (takenRoutes.has(slug)) err(slug, "slug collides with an existing route");
  if (!KINDS.includes(r.kind)) err(slug, `kind must be one of ${KINDS.join(", ")}`);
  if (!nonEmpty(r.document) && !nonEmpty(r.exam)) err(slug, "needs a document or an exam");
  if (!TOOLS.includes(r.tool) || !toolIds.has(r.tool)) err(slug, `unknown tool "${r.tool}"`);

  // Source: the whole point of these pages. No source, no page.
  if (!nonEmpty(r.requirement_text)) err(slug, "missing requirement_text (verbatim official requirement)");
  if (!nonEmpty(r.requirement_item)) err(slug, "missing requirement_item");
  if (!nonEmpty(r.source_title)) err(slug, "missing source_title");
  let host = "";
  try {
    const u = new URL(r.source_url);
    if (u.protocol !== "https:") err(slug, `source_url must be https: ${r.source_url}`);
    host = u.hostname;
  } catch {
    err(slug, `missing or invalid source_url: ${r.source_url ?? "(none)"}`);
  }
  if (host && !OFFICIAL_HOSTS.some((re) => re.test(host))) err(slug, `source host "${host}" is not on the official allow-list`);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(r.last_verified ?? "") || Number.isNaN(Date.parse(r.last_verified))) err(slug, "missing or invalid last_verified (YYYY-MM-DD)");
  else {
    if (r.last_verified > today) err(slug, `last_verified ${r.last_verified} is in the future`);
    const days = (Date.parse(today) - Date.parse(r.last_verified)) / 86_400_000;
    if (days > 365) err(slug, `last_verified ${r.last_verified} is over a year old: re-verify or remove`);
    else if (days > 180) warnings.push(`${slug}: last verified ${r.last_verified} (${Math.round(days)} days ago)`);
  }

  if (!r.target || !nonEmpty(r.target.format) || !nonEmpty(r.target.label)) err(slug, "missing target format/label");
  if (r.tool === "compress-pdf") {
    const kb = r.tool_props?.initialTargetKb;
    if (r.tool_props?.initialMode !== "target-size" || typeof kb !== "number") err(slug, "compress-pdf needs tool_props { initialMode: \"target-size\", initialTargetKb }");
    else if (r.target?.max_kb && kb > r.target.max_kb) err(slug, `preset ${kb} KB is above the official max ${r.target.max_kb} KB`);
    else if (r.target?.min_kb && kb < r.target.min_kb) err(slug, `preset ${kb} KB is below the official min ${r.target.min_kb} KB`);
  }

  if (!Array.isArray(r.related) || r.related.length === 0) err(slug, "needs at least one related page");
  for (const rel of r.related ?? []) {
    if (rel === slug) err(slug, "related links to itself");
    else if (!slugs.has(rel)) err(slug, `related page "${rel}" does not exist`);
  }

  checkCopy(slug, r.copy);
}

for (const w of warnings) console.warn(`warn  ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`error ${e}`);
  console.error(`\nvalidate-use-cases: ${errors.length} problem(s) in ${records.length} record(s).`);
  process.exit(1);
}
console.log(`validate-use-cases: ${records.length} record(s) OK (${records.length} pages + hub).`);
