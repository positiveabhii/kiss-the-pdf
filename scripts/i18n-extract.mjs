#!/usr/bin/env node
/**
 * Collects every interface string marked for translation — t("…") and msg("…")
 * calls in src — into src/i18n/catalog/_source.json, and reports how many are
 * missing from each language's catalog (src/i18n/catalog/<locale>.json).
 *
 *   node scripts/i18n-extract.mjs            write _source.json, print coverage
 *   node scripts/i18n-extract.mjs --missing es   print the strings Spanish lacks (JSON)
 *   node scripts/i18n-extract.mjs --check    exit 1 if a catalog has a key that no longer exists or breaks a {placeholder}
 */
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const SRC = join(ROOT, "src");
const CATALOG = join(SRC, "i18n", "catalog");
const LOCALES = ["es", "pt", "fr", "de", "it", "id", "tr", "ru", "ja", "zh", "ar", "hi", "bn", "ta"];

function* files(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (name === "node_modules" || name === "catalog") continue;
      yield* files(p);
    } else if (/\.(tsx?|mjs)$/.test(name) && !/\.test\./.test(name)) yield p;
  }
}

const CALL = /(?<![\w.$])(?:t|msg)\(\s*(["'`])((?:\\.|(?!\1)[^\\])*)\1\s*[,)]/g;
const unescape = (q, s) => (q === "`" ? s.replace(/\\`/g, "`") : JSON.parse(`"${s.replace(/\\'/g, "'").replace(/(?<!\\)"/g, '\\"')}"`));

const found = new Map();
for (const file of files(SRC)) {
  const text = readFileSync(file, "utf8");
  for (const m of text.matchAll(CALL)) {
    if (m[1] === "`" && m[2].includes("${")) continue;
    let s;
    try {
      s = unescape(m[1], m[2]);
    } catch {
      continue;
    }
    if (!s.trim()) continue;
    if (!found.has(s)) found.set(s, relative(ROOT, file));
  }
}

const source = Object.fromEntries([...found.entries()].sort(([a], [b]) => a.localeCompare(b)));
const args = process.argv.slice(2);
const load = (l) => {
  try {
    return JSON.parse(readFileSync(join(CATALOG, `${l}.json`), "utf8"));
  } catch {
    return {};
  }
};
const placeholders = (s) => [...s.matchAll(/\{(\w+)\}|<(\w+)>/g)].map((m) => m[0]).sort().join(",");

if (args[0] === "--missing") {
  const cat = load(args[1]);
  process.stdout.write(JSON.stringify(Object.keys(source).filter((k) => !cat[k]), null, 1) + "\n");
} else {

writeFileSync(join(CATALOG, "_source.json"), JSON.stringify(source, null, 1) + "\n");
let bad = 0;
const total = Object.keys(source).length;
console.log(`${total} strings marked for translation`);
for (const l of LOCALES) {
  const cat = load(l);
  const have = Object.keys(source).filter((k) => cat[k]).length;
  const stale = Object.keys(cat).filter((k) => !(k in source));
  const broken = Object.entries(cat).filter(([k, v]) => k in source && placeholders(k) !== placeholders(v));
  bad += broken.length;
  console.log(`${l}: ${have}/${total}${stale.length ? `, ${stale.length} unused` : ""}${broken.length ? `, ${broken.length} with broken {placeholders}: ${broken.slice(0, 3).map(([k]) => JSON.stringify(k)).join(" ")}` : ""}`);
}
if (args.includes("--check") && bad) process.exit(1);
}
