// Checks the per-tool docs data and that each docs page is not a copy of its tool page.
//
//   node scripts/check-tool-docs.mjs                 data checks only (schema, sources, word count)
//   node scripts/check-tool-docs.mjs --url <base>    also fetch every docs page and its tool page from a
//                                                    running site (e.g. http://localhost:3000) and compare
//   node scripts/check-tool-docs.mjs --build         the same, reading the HTML of the last `next build`
//   ... --only merge-pdf,split-pdf                   limit to some tools
//
// Fails (exit 1) when an indexable docs page has under 300 words of its own data, shares more than 40% of
// its text with its tool page, shares more than 60% of its data with another indexable docs page (tools
// built on the same code), or its data is malformed. Writes reports/tool-docs-report.md.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const flag = (name) => (args.includes(name) ? (args[args.indexOf(name) + 1] ?? true) : undefined);
const baseUrl = typeof flag("--url") === "string" ? flag("--url").replace(/\/$/, "") : undefined;
const fromBuild = args.includes("--build");
const only = typeof flag("--only") === "string" ? new Set(flag("--only").split(",")) : undefined;

const MAX_OVERLAP = 0.4;
const MIN_WORDS = 300;
const MAX_SIBLING_OVERLAP = 0.6;
const SHINGLE = 4;

// ------------------------------------------------------------------ tools

const configFiles = [
  "src/config/tools.ts",
  ...readdirSync(join(root, "src/config/toolsets")).filter((f) => f.endsWith(".ts") && !f.includes(".variants.")).map((f) => `src/config/toolsets/${f}`),
];
const tools = configFiles.flatMap((file) =>
  [...readFileSync(join(root, file), "utf8").matchAll(/\bid: "([^"]+)",\s*\n\s*name: "([^"]+)",[\s\S]*?category: "([^"]+)",\s*\n\s*href: "([^"]+)"/g)].map(([, id, name, category, href]) => ({ id, name, category, href }))
);
const toolIds = new Set(tools.map((t) => t.id));
const categories = [...new Set(tools.map((t) => t.category))];

// ------------------------------------------------------------------- data

const dataDir = join(root, "src/content/tool-docs/data");
const errors = [];
const docs = new Map();

const isText = (v) => typeof v === "string" && v.trim().length > 0;
const isTextList = (v) => Array.isArray(v) && v.every(isText);

/** The words a doc contributes to its page: every prose field, not ids or file paths. */
export function docWords(doc) {
  const parts = [
    doc.intro,
    ...(doc.howItWorks?.engine ?? []),
    ...(doc.howItWorks?.body ?? []),
    ...(doc.options ?? []).flatMap((o) => [o.name, o.default, o.description]),
    ...Object.values(doc.limits ?? {}).flat(),
    ...(doc.errors ?? []).flatMap((e) => [e.message, e.cause, e.fix]),
    doc.privacy?.summary,
    ...(doc.privacy?.steps ?? []),
    ...(doc.useCases ?? []),
  ];
  return parts.filter(isText).join(" ").trim().split(/\s+/).length;
}

for (const file of existsSync(dataDir) ? readdirSync(dataDir).filter((f) => f.endsWith(".json")) : []) {
  const id = file.replace(/\.json$/, "");
  const bad = (message) => errors.push(`${file}: ${message}`);
  let doc;
  try {
    doc = JSON.parse(readFileSync(join(dataDir, file), "utf8"));
  } catch (e) {
    bad(`not valid JSON (${e.message})`);
    continue;
  }
  docs.set(id, doc);
  if (doc.id !== id) bad(`"id" must be "${id}"`);
  if (!toolIds.has(id)) bad("no tool with this id in src/config");
  if (typeof doc.index !== "boolean") bad('"index" must be true or false');
  if (doc.index === false && !isText(doc.noindexReason)) bad('"noindexReason" is required when "index" is false');
  if (!isTextList(doc.sources) || doc.sources.length === 0) bad('"sources" must list the files this was derived from');
  for (const source of Array.isArray(doc.sources) ? doc.sources : []) if (!existsSync(join(root, source))) bad(`source does not exist: ${source}`);
  if (!isText(doc.metaDescription) || doc.metaDescription.length < 110 || doc.metaDescription.length > 158) bad(`"metaDescription" must be 110 to 158 characters (is ${doc.metaDescription?.length ?? 0})`);
  if (!isText(doc.intro)) bad('"intro" is required');
  if (!isTextList(doc.howItWorks?.engine) || !isTextList(doc.howItWorks?.body) || doc.howItWorks.body.length === 0) bad('"howItWorks" needs "engine" and "body"');
  if (!Array.isArray(doc.options) || !doc.options.every((o) => isText(o.name) && isText(o.default) && isText(o.description))) bad('"options" entries need name, default and description');
  for (const key of ["inputs", "output", "fileSize", "browsers", "mobile"]) if (!isText(doc.limits?.[key])) bad(`"limits.${key}" is required`);
  if (!Array.isArray(doc.limits?.notes) || !doc.limits.notes.every(isText)) bad('"limits.notes" must be a list');
  if (!Array.isArray(doc.errors) || !doc.errors.every((e) => isText(e.message) && isText(e.cause) && isText(e.fix))) bad('"errors" entries need message, cause and fix');
  if (!isText(doc.privacy?.summary) || !isTextList(doc.privacy?.steps)) bad('"privacy" needs "summary" and "steps"');
  if (!isTextList(doc.useCases)) bad('"useCases" must be a list');
  if (!isTextList(doc.related) || doc.related.some((r) => !toolIds.has(r) || r === id)) bad('"related" must list other existing tool ids');
  if (doc.index === true && docWords(doc) < MIN_WORDS) bad(`only ${docWords(doc)} words of content; an indexable page needs ${MIN_WORDS} (add real detail or set "index": false)`);
}

// ---------------------------------------------------------------- overlap

/** A doc's prose as one string (the same fields docWords counts). */
function docText(doc) {
  return [
    doc.intro,
    ...doc.howItWorks.body,
    ...doc.options.flatMap((o) => [o.name, o.default, o.description]),
    ...Object.values(doc.limits).flat(),
    ...doc.errors.flatMap((e) => [e.message, e.cause, e.fix]),
    doc.privacy.summary,
    ...doc.privacy.steps,
    ...doc.useCases,
  ].join(" . ").toLowerCase();
}

function mainText(html) {
  const main = /<main\b[^>]*>([\s\S]*)<\/main>/i.exec(html)?.[1] ?? html;
  // <aside> stays: the tool page's About / how-to / FAQ copy lives in a drawer that is an <aside> inside <main>.
  return main
    .replace(/<(script|style|svg|nav|footer|noscript|template)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(?:amp|lt|gt|quot|#x27|#39|nbsp|rarr|middot);/g, " ")
    .toLowerCase();
}
const tokens = (text) => text.match(/[a-z0-9][a-z0-9'’-]*/g) ?? [];
function shingles(words) {
  const set = new Set();
  for (let i = 0; i + SHINGLE <= words.length; i++) set.add(words.slice(i, i + SHINGLE).join(" "));
  return set;
}
/** Share of the docs page's word sequences that also appear on the tool page. */
function overlap(docsHtml, toolHtml) {
  const docsWords = tokens(mainText(docsHtml));
  const a = shingles(docsWords);
  const b = shingles(tokens(mainText(toolHtml)));
  let shared = 0;
  for (const s of a) if (b.has(s)) shared++;
  return { words: docsWords.length, overlap: a.size ? shared / a.size : 0 };
}

// Docs pages against each other: tools that share one component must not publish the same reference twice.
const siblings = new Map();
if (errors.length === 0) {
  const sets = [...docs].filter(([, d]) => d.index === true).map(([id, d]) => ({ id, set: shingles(tokens(docText(d))) }));
  for (const a of sets) {
    let best = { id: "", share: 0 };
    for (const b of sets) {
      if (a === b) continue;
      let shared = 0;
      for (const s of a.set) if (b.set.has(s)) shared++;
      if (shared / a.set.size > best.share) best = { id: b.id, share: shared / a.set.size };
    }
    siblings.set(a.id, best);
    if (best.share > MAX_SIBLING_OVERLAP && (!only || only.has(a.id))) {
      errors.push(`${a.id}: ${(best.share * 100).toFixed(0)}% of its reference is also in ${best.id} (limit ${MAX_SIBLING_OVERLAP * 100}%); keep one indexable and set the other to "index": false`);
    }
  }
}

async function page(path) {
  if (baseUrl) {
    const res = await fetch(`${baseUrl}${path}`);
    if (!res.ok) throw new Error(`${path} returned ${res.status}`);
    return res.text();
  }
  const file = join(root, ".next/server/app", `${path.replace(/^\//, "")}.html`);
  if (!existsSync(file)) throw new Error(`${file} not found (run "next build" first)`);
  return readFileSync(file, "utf8");
}

const slug = (category) => category.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const rows = [];
if (baseUrl || fromBuild) {
  const pairs = [
    ...tools.filter((t) => !only || only.has(t.id)).map((t) => ({ label: t.id, docs: `/docs/tools/${t.id}`, tool: t.href, indexable: docs.get(t.id)?.index === true })),
    ...(only ? [] : categories.map((c) => ({ label: `category: ${c}`, docs: `/docs/tools/${slug(c)}`, tool: `/tools/${slug(c)}`, indexable: true }))),
  ];
  for (const pair of pairs) {
    try {
      const result = overlap(await page(pair.docs), await page(pair.tool));
      rows.push({ ...pair, ...result });
      if (pair.indexable && result.overlap > MAX_OVERLAP) errors.push(`${pair.docs}: ${(result.overlap * 100).toFixed(0)}% of its text is also on ${pair.tool} (limit ${MAX_OVERLAP * 100}%)`);
    } catch (e) {
      errors.push(`${pair.label}: ${e.message}`);
    }
  }
}

// ----------------------------------------------------------------- report

const scoped = tools.filter((t) => !only || only.has(t.id));
const noindex = scoped.filter((t) => docs.get(t.id)?.index !== true);
const indexable = scoped.filter((t) => docs.get(t.id)?.index === true);
const row = (id) => rows.find((r) => r.label === id);
const pct = (r) => (r ? `${(r.overlap * 100).toFixed(0)}%` : "not measured");

const report = [
  "# Tool docs report",
  "",
  `Generated by \`scripts/check-tool-docs.mjs\`${baseUrl ? ` against ${baseUrl}` : fromBuild ? " against the last build" : " (data checks only; overlap not measured)"}.`,
  "",
  `- Tools: ${scoped.length}`,
  `- Indexable docs pages: ${indexable.length}`,
  `- Noindex docs pages: ${noindex.length}`,
  `- Problems: ${errors.length}`,
  "",
  "## Noindex pages",
  "",
  noindex.length ? "| Tool | Reason |\n| --- | --- |" : "None.",
  ...noindex.map((t) => `| ${t.id} | ${docs.get(t.id)?.noindexReason ?? "No reference data written for this tool yet."} |`),
  "",
  "## Indexable pages",
  "",
  "| Tool | Words in data | Text shared with tool page | Closest other docs page |\n| --- | --- | --- | --- |",
  ...indexable.map((t) => `| ${t.id} | ${docWords(docs.get(t.id))} | ${pct(row(t.id))} | ${siblings.get(t.id)?.id ? `${siblings.get(t.id).id} (${(siblings.get(t.id).share * 100).toFixed(0)}%)` : "-"} |`),
  "",
  ...(rows.some((r) => r.label.startsWith("category:"))
    ? ["## Category pages", "", "| Category | Text shared with /tools/<category> |\n| --- | --- |", ...rows.filter((r) => r.label.startsWith("category:")).map((r) => `| ${r.label.slice(10)} | ${pct(r)} |`), ""]
    : []),
  ...(errors.length ? ["## Problems", "", ...errors.map((e) => `- ${e}`), ""] : []),
].join("\n");

if (!only) {
  mkdirSync(join(root, "reports"), { recursive: true });
  writeFileSync(join(root, "reports/tool-docs-report.md"), report);
}

console.log(`${indexable.length} indexable, ${noindex.length} noindex, ${rows.length} page pairs compared.`);
if (rows.length) {
  const worst = [...rows].sort((a, b) => b.overlap - a.overlap).slice(0, 5);
  console.log(`Highest overlap: ${worst.map((r) => `${r.label} ${pct(r)}`).join(", ")}`);
}
if (errors.length) {
  console.error(`\n${errors.length} problem(s):\n${errors.map((e) => `  - ${e}`).join("\n")}`);
  process.exit(1);
}
console.log("Tool docs OK.");
