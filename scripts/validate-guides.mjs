// Checks the how-to guide data (src/content/guides). The guide pages were
// removed (Dec 2026), but each guide's FAQs and steps still fill in the
// visible "About" section of its tool page when the tool has none of its own,
// so the data must point at a real tool and contain only working links.
// Links to /guides/<slug> are rewritten to the guide's tool when rendered
// (see src/components/guides/guide-text.tsx).
//
// Usage: node scripts/validate-guides.mjs
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jiti = createJiti(root + "/", { alias: { "@": join(root, "src") } });
const load = (p) => jiti.import(join(root, p));

const { tools } = await load("src/config/tools.ts");
const { toolVariants } = await load("src/config/tool-variants.ts");
const { guides } = await load("src/content/guides/index.ts");
const { CATEGORIES, categoryHref } = await load("src/config/categories.ts");

const toolIds = new Set(tools.map((t) => t.id));
const slugs = new Set(guides.map((g) => g.slug));
const valid = new Set([
  "/", "/tools", "/ai-tools", "/about", "/contact", "/privacy", "/security", "/terms", "/government-exam-pdf-tools",
  ...tools.map((t) => t.href),
  ...toolVariants.map((v) => `/${v.slug}`),
  ...CATEGORIES.map((c) => categoryHref(c)),
]);
const validHref = (h) => /^(https?:|mailto:)/.test(h) || valid.has(h.split("#")[0]) || (h.startsWith("/guides/") && slugs.has(h.slice(8)));

const errors = [];
const err = (g, m) => errors.push(`${g.slug}: ${m}`);
const seen = new Map();
for (const g of guides) {
  if (seen.has(g.slug)) err(g, "duplicate slug");
  seen.set(g.slug, g);
  if (!toolIds.has(g.toolId)) err(g, `unknown toolId ${g.toolId}`);
  const texts = [g.summary, ...g.faqs.flatMap((f) => [f.question, f.answer])];
  for (const s of g.sections)
    for (const b of s.blocks) texts.push(...(b.type === "steps" ? b.items.flatMap((i) => [i.title, i.text]) : b.type === "list" ? b.items : [b.text]));
  for (const t of texts) {
    for (const m of t.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)) if (!validHref(m[2])) err(g, `broken link ${m[2]}`);
    const stripped = t.replace(/\[([^\]]+)\]\(([^)]+)\)/g, "").replace(/\*\*[^*]+\*\*/g, "");
    if (/\[|\]\(|\*\*/.test(stripped)) err(g, `malformed markup in: ${t.slice(0, 80)}`);
  }
}

console.log(`${guides.length} guides checked`);
for (const e of errors) console.log("ERROR:", e);
process.exit(errors.length ? 1 : 0);
