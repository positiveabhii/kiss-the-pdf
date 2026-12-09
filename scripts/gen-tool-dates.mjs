// Honest "Updated" dates per tool page, from git history.
//
// Writes src/config/generated/tool-dates.json, which the tool pages read for
// the visible "Updated" line, schema.org dateModified and the short
// "Recent changes" list. The file is committed: Vercel clones shallowly, so
// the dates can't be computed at build time there.
//
// Method (per tool, and per preset/variant page):
//   1. Definition entry: the object literal in src/config/** or
//      src/features/tools/** that defines the tool (`id: "<id>"`, or
//      `slug: "<slug>"` for a preset page), plus the tool's search copy entry
//      (`"<id>": {` in src/config/seo/tool-metadata.data.ts). `git blame -w` on
//      those lines gives the commit that last changed each line; the newest one
//      counts. (Deleted lines don't show in blame, so a pure deletion is missed;
//      acceptable for a proxy.)
//   2. Component: the file(s) the tool's registry entry imports
//      (src/features/tools/**/registry.ts), or the whole folder when the import
//      is a folder. The newest commit touching them counts (`git log`).
//   3. Uncommitted changes to any of those lines or files count as today, so
//      running this just before committing gives the date the commit will have.
//   4. A preset page uses its own definition entry plus the base tool's
//      component. A preset built by code (no literal `slug: "…"`) uses the base
//      tool's date. A tool with neither a definition nor a component found gets
//      no date at all (the page then shows none) rather than a guessed one.
//   Commits whose subject starts with chore/style/format/lint are ignored, as
//   are the commits listed in IGNORE (mechanical reformatting).
//
// "Recent changes": the subjects of the last 3 commits behind that date,
// cleaned (conventional-commit prefix dropped, first letter capitalised), and
// only when they are clearly about this tool: the commit touched at most
// SWEEP_LIMIT tools (so site-wide sweeps don't show up as a change to one
// tool) and its subject names the tool (a distinctive word of its id or name,
// e.g. "merge" for merge-pdf). Presets built by code show no list.
//
// Usage: node scripts/gen-tool-dates.mjs            write the JSON
//        node scripts/gen-tool-dates.mjs --check    compare with the committed JSON; warn (exit 0) when stale
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(root, "src/config/generated/tool-dates.json");
const check = process.argv.includes("--check");

const jiti = createJiti(root + "/", { alias: { "@": join(root, "src") } });
const load = (p) => jiti.import(join(root, p));
const git = (args) => execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
// The app has lived at the repo root, then in a kissthepdf-web/ folder, then at the root again.
// Git prints repo-root paths, so read history under every place it has lived and strip the folder,
// so "src/…" means the same file before and after each move. The move commits are "chore:"
// commits, which IGNORE_SUBJECT skips, so they never count as an update.
const PREFIX = git(["rev-parse", "--show-prefix"]).trim();
const PREFIXES = [...new Set([PREFIX, "kissthepdf-web/"].filter(Boolean))];
const unprefix = (p) => {
  const hit = PREFIXES.find((pre) => p.startsWith(pre));
  return hit ? p.slice(hit.length) : p;
};
const SRC_SPECS = [":(top)src", ...PREFIXES.map((pre) => `:(top)${pre}src`)];

/** Hashes of purely mechanical commits (reformatting) that must not move a date. */
const IGNORE = new Set([]);
const IGNORE_SUBJECT = /^(chore|style|format|lint)(\(.+\))?!?:/i;
const SWEEP_LIMIT = 12;
const MAX_CHANGES = 3;
const UNCOMMITTED = "0".repeat(40);
const today = new Date().toISOString().slice(0, 10);

const shallow = git(["rev-parse", "--is-shallow-repository"]).trim() === "true";
if (shallow) {
  const msg = "gen-tool-dates: this is a shallow clone, so dates can't be computed. Fetch full history (fetch-depth: 0).";
  if (check) {
    console.log(`::warning::${msg}`);
    process.exit(0);
  }
  console.error(msg);
  process.exit(1);
}

/* ------------------------------------------------------------------ inputs */

const { tools } = await load("src/config/tools.ts");
const { toolVariants } = await load("src/config/tool-variants.ts");

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (/\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name)) out.push(p);
  }
  return out;
}
const rel = (p) => relative(root, p).split("\\").join("/");
const sourceFiles = [...walk(join(root, "src/config")), ...walk(join(root, "src/features/tools"))].filter((p) => !p.includes("/generated/"));
const text = new Map(sourceFiles.map((p) => [rel(p), readFileSync(p, "utf8")]));

/** [startLine, endLine] (1-based) of the object literal around index `at` in `src`. */
function objectRange(src, at) {
  // Walk back to the "{" that opens the object holding `at`.
  let depth = 0;
  let open = -1;
  for (let i = at; i >= 0; i--) {
    const c = src[i];
    if (c === "}") depth++;
    else if (c === "{") {
      if (depth === 0) {
        open = i;
        break;
      }
      depth--;
    }
  }
  if (open < 0) return null;
  // Forward to its matching "}" (strings may hold braces; good enough for data files, which keep them balanced).
  depth = 0;
  let close = -1;
  let quote = null;
  for (let i = open; i < src.length; i++) {
    const c = src[i];
    if (quote) {
      if (c === "\\") i++;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") quote = c;
    else if (c === "{") depth++;
    else if (c === "}") {
      depth--;
      if (depth === 0) {
        close = i;
        break;
      }
    }
  }
  if (close < 0) return null;
  const line = (i) => src.slice(0, i).split("\n").length;
  return [line(open), line(close)];
}

/** Definition entries for a key: [{ file, range }]. */
function findEntries(key, kind) {
  const found = [];
  const needles =
    kind === "slug"
      ? [`slug: "${key}"`]
      : [`id: "${key}"`];
  for (const [file, src] of text) {
    for (const needle of needles) {
      let at = src.indexOf(needle);
      while (at >= 0) {
        // Only the property itself, not e.g. `baseToolId: "x"` or `id: "x-y"` (the closing quote guards the latter).
        const before = src[at - 1];
        if (!before || /[\s{,]/.test(before)) {
          const range = objectRange(src, at);
          if (range) found.push({ file, range });
        }
        at = src.indexOf(needle, at + needle.length);
      }
    }
  }
  if (kind === "id") {
    const file = "src/config/seo/tool-metadata.data.ts";
    const src = text.get(file);
    const needle = `\n  "${key}": {`;
    const at = src?.indexOf(needle) ?? -1;
    if (at >= 0) {
      const range = objectRange(src, at + needle.length - 1 + 1);
      if (range) found.push({ file, range });
    }
  }
  return found;
}

/** Tool id → component files/folders, from every registry.ts. */
function componentPaths() {
  const map = new Map();
  for (const [file, src] of text) {
    if (!file.endsWith("/registry.ts") || !file.startsWith("src/features/tools/")) continue;
    const dir = dirname(join(root, file));
    const helpers = new Map();
    for (const m of src.matchAll(/const\s+(\w+)\s*=[\s\S]*?import\("([^"]+)"\)/g)) helpers.set(m[1], m[2]);
    const entries = [...src.matchAll(/^\s*"([a-z0-9-]+)":/gm)];
    entries.forEach((m, i) => {
      const seg = src.slice(m.index, entries[i + 1]?.index ?? src.length);
      const specs = [...seg.matchAll(/import\("([^"]+)"\)/g)].map((x) => x[1]);
      const helper = seg.match(/:\s*(\w+)\(/);
      if (!specs.length && helper && helpers.has(helper[1])) specs.push(helpers.get(helper[1]));
      const paths = specs.map((spec) => resolveSpec(spec, dir)).filter(Boolean);
      if (paths.length) map.set(m[1], [...new Set([...(map.get(m[1]) ?? []), ...paths])]);
    });
  }
  return map;
}
function resolveSpec(spec, fromDir) {
  const base = spec.startsWith("@/") ? join(root, "src", spec.slice(2)) : spec.startsWith(".") ? resolve(fromDir, spec) : null;
  if (!base) return null;
  for (const ext of [".tsx", ".ts"]) if (existsSync(base + ext)) return rel(base + ext);
  if (existsSync(base) && statSync(base).isDirectory()) return rel(base) + "/";
  return null;
}

/* ------------------------------------------------------------------ git data */

const commits = new Map(); // hash → { date, subject }
const fileLog = new Map(); // path → [hash, …] newest first
{
  const out = git(["log", "--no-renames", "--name-only", "--format=@@%H\t%cs\t%s", "--", ...SRC_SPECS]);
  let current = null;
  for (const line of out.split("\n")) {
    if (line.startsWith("@@")) {
      const [hash, date, ...rest] = line.slice(2).split("\t");
      current = hash;
      commits.set(hash, { date, subject: rest.join("\t") });
    } else if (line && current) {
      const file = unprefix(line);
      if (!fileLog.has(file)) fileLog.set(file, []);
      if (fileLog.get(file).at(-1) !== current) fileLog.get(file).push(current);
    }
  }
}
const ignored = (hash) => hash !== UNCOMMITTED && (IGNORE.has(hash) || IGNORE_SUBJECT.test(commits.get(hash)?.subject ?? ""));
const dirty = new Set(
  git(["status", "--porcelain", "--untracked-files=all", "--", "src"])
    .split("\n")
    .filter(Boolean)
    .map((l) => unprefix(l.slice(3).replace(/^.* -> /, ""))),
);

/** Commits (newest first) that last touched a file or any file under a folder. */
function commitsFor(path) {
  const hashes = new Set();
  if (path.endsWith("/")) {
    for (const [file, list] of fileLog) if (file.startsWith(path)) list.forEach((h) => hashes.add(h));
    if ([...dirty].some((f) => f.startsWith(path))) hashes.add(UNCOMMITTED);
  } else {
    (fileLog.get(path) ?? []).forEach((h) => hashes.add(h));
    if (dirty.has(path)) hashes.add(UNCOMMITTED);
  }
  return [...hashes];
}

const blameCache = new Map();
/** Line (1-based) → commit hash, for the working-tree file. */
function blame(file) {
  if (blameCache.has(file)) return blameCache.get(file);
  const lines = [];
  let out = "";
  try {
    out = git(["blame", "-w", "--porcelain", "--", file]);
  } catch {
    blameCache.set(file, lines);
    return lines;
  }
  const meta = new Map();
  let hash = null;
  let finalLine = 0;
  for (const line of out.split("\n")) {
    const head = line.match(/^([0-9a-f]{40}) \d+ (\d+)/);
    if (head) {
      hash = head[1];
      finalLine = Number(head[2]);
      continue;
    }
    if (line.startsWith("committer-time ")) meta.set(hash, Number(line.slice(15)));
    else if (line.startsWith("summary ") && !commits.has(hash) && hash !== UNCOMMITTED) {
      commits.set(hash, { date: new Date((meta.get(hash) ?? 0) * 1000).toISOString().slice(0, 10), subject: line.slice(8) });
    } else if (line.startsWith("\t")) lines[finalLine] = hash;
  }
  blameCache.set(file, lines);
  return lines;
}
function entryCommits(entries) {
  const hashes = new Set();
  for (const { file, range } of entries) {
    const lines = blame(file);
    for (let l = range[0]; l <= range[1]; l++) if (lines[l]) hashes.add(lines[l]);
  }
  return [...hashes];
}

/* ------------------------------------------------------------------ compute */

const components = componentPaths();
const dateOf = (hash) => (hash === UNCOMMITTED ? today : commits.get(hash)?.date);
const newest = (hashes) => hashes.filter((h) => !ignored(h)).map(dateOf).filter(Boolean).sort().at(-1);

/** Words too generic to tie a commit subject to one tool. */
const GENERIC = new Set(["pdf", "pdfs", "tool", "tools", "free", "online", "file", "files", "text", "image", "images", "generator", "converter", "calculator", "maker", "checker", "viewer", "editor", "page", "pages", "font", "fonts", "with", "from", "into", "and", "the", "add", "remove", "to", "of", "for", "your", "new", "data", "code"]);
/** Distinctive words of a tool's id and name ("merge-pdf" → ["merge"]). */
function wordsOf(id, name) {
  const words = `${id.replace(/-/g, " ")} ${name}`.toLowerCase().split(/[^a-z0-9]+/);
  return [...new Set(words.filter((w) => w.length >= 3 && !GENERIC.has(w)))];
}
/** Whether the subject names one of the words, allowing simple inflections ("merging", "redaction"). */
const mentions = (subject, words) => {
  const s = subject.toLowerCase();
  return words.some((w) => new RegExp(`\\b${w.replace(/e$/, "")}(e|es|ed|er|ers|ing|ion|ions|s)?\\b`).test(s));
};

/** key → { hashes, found, words, inherited } */
const raw = new Map();
for (const tool of tools) {
  const entries = findEntries(tool.id, "id");
  const comp = components.get(tool.id) ?? [];
  const hashes = [...new Set([...entryCommits(entries), ...comp.flatMap(commitsFor)])];
  raw.set(tool.id, { hashes, found: entries.length > 0 || comp.length > 0, words: wordsOf(tool.id, tool.name) });
}
for (const v of toolVariants) {
  const entries = findEntries(v.slug, "slug");
  const base = raw.get(v.baseToolId);
  if (!entries.length) {
    raw.set(v.slug, { hashes: base?.hashes ?? [], found: !!base?.found, inherited: true });
    continue;
  }
  const comp = components.get(v.baseToolId) ?? [];
  raw.set(v.slug, {
    hashes: [...new Set([...entryCommits(entries), ...comp.flatMap(commitsFor)])],
    found: true,
    words: [...new Set([...(base?.words ?? []), ...wordsOf(v.slug, v.definition.name)])],
  });
}

// How many tools each commit touched (own entries only, so inherited presets don't inflate it).
const reach = new Map();
for (const [, r] of raw) if (!r.inherited) for (const h of r.hashes) reach.set(h, (reach.get(h) ?? 0) + 1);

function clean(subject) {
  let s = subject.replace(/^[a-z]+(\([^)]*\))?!?:\s*/i, "").trim().replace(/\.$/, "");
  if (s.length < 12 || /^(wip|merge |revert |update$)/i.test(s)) return null;
  s = s.replace(/\btoola\b/g, "tool"); // known typos in old commit subjects
  return s[0].toUpperCase() + s.slice(1);
}

/** A commit that touched more than SWEEP_LIMIT tools is a site-wide sweep, not a change to this page. */
const isSweep = (h) => (reach.get(h) ?? 0) > SWEEP_LIMIT;

const result = {};
for (const [key, r] of [...raw].sort(([a], [b]) => a.localeCompare(b))) {
  if (!r.found) continue;
  // The newest commit that was about this page. Site-wide sweeps (copy passes,
  // refactors) would otherwise give hundreds of pages the same date, and the
  // sitemap's <lastmod> would claim they all changed that day, which teaches
  // Google to ignore it. A page only ever touched by sweeps keeps the date it
  // was created (its oldest commit).
  const own = r.hashes.filter((h) => !isSweep(h));
  const updated = own.length ? newest(own) : r.hashes.filter((h) => !ignored(h)).map(dateOf).filter(Boolean).sort()[0];
  if (!updated) continue;
  const changes = (r.inherited ? [] : r.hashes)
    .filter((h) => h !== UNCOMMITTED && !ignored(h) && (reach.get(h) ?? 0) <= SWEEP_LIMIT)
    .filter((h) => mentions(commits.get(h)?.subject ?? "", r.words))
    .map((h) => ({ date: dateOf(h), subject: clean(commits.get(h)?.subject ?? "") }))
    .filter((c) => c.date && c.subject)
    .sort((a, b) => b.date.localeCompare(a.date) || a.subject.localeCompare(b.subject))
    .filter((c, i, all) => all.findIndex((o) => o.subject === c.subject) === i)
    .slice(0, MAX_CHANGES);
  result[key] = changes.length ? { updated, changes } : { updated };
}

// Home page: its own components.
const homeHashes = [
  "src/app/(app)/page.tsx",
  "src/components/home/",
  "src/components/landing/",
].flatMap(commitsFor);
const pages = { home: newest(homeHashes) };

const json =
  JSON.stringify(
    {
      $comment: "Generated by scripts/gen-tool-dates.mjs from git history. Do not edit; run `npm run dates` and commit the result.",
      pages,
      tools: result,
    },
    null,
    2,
  ) + "\n";

if (check) {
  const current = existsSync(OUT) ? readFileSync(OUT, "utf8") : "";
  const strip = (s) => s.replace(new RegExp(today, "g"), "TODAY");
  if (current === json || strip(current) === strip(json)) {
    console.log(`tool-dates.json is up to date (${Object.keys(result).length} pages).`);
  } else {
    const old = current ? JSON.parse(current).tools ?? {} : {};
    const stale = Object.keys(result).filter((k) => old[k]?.updated !== result[k].updated);
    console.log(
      `::warning::src/config/generated/tool-dates.json is stale (${stale.length} dates differ, e.g. ${stale.slice(0, 5).join(", ")}). Run \`npm run dates\` and commit it.`,
    );
  }
  process.exit(0);
}

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, json);
const missing = [...raw].filter(([k]) => !result[k]).map(([k]) => k);
console.log(`Wrote ${rel(OUT)}: ${Object.keys(result).length} pages dated${missing.length ? `, ${missing.length} without a date (${missing.slice(0, 8).join(", ")}${missing.length > 8 ? ", …" : ""})` : ""}.`);
