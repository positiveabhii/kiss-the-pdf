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
import { join, relative, dirname, resolve } from "node:path";
import { existsSync } from "node:fs";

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
const where = new Map(); // string -> Set of files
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
    if (!where.has(s)) where.set(s, new Set());
    where.get(s).add(file);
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
writeScopes();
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

/*
 * Which strings each page sends to the browser (src/i18n/catalog/_scopes.json).
 * "shell": strings reachable by static imports from client components outside
 * the tool folders and routes (header, sidebar, search, the tool kit). "pages":
 * client components that live in a route folder, by path under src/app. "areas": for each
 * src/features/tools/<area>/registry.ts, strings reachable from its tools
 * (dynamic and static imports), minus the shell. src/i18n/scoped.ts maps tool ids to areas.
 * Server Components translate with the full catalog; only client strings need this.
 */
function writeScopes() {
  const all = [...files(SRC)];
  const IMPORT = /(?:import|export)\s[^;]*?from\s*["']([^"']+)["']|import\s*["']([^"']+)["']/g;
  const DYNAMIC = /import\(\s*["']([^"']+)["']\s*\)/g;
  const resolveSpec = (from, spec) => {
    let base;
    if (spec.startsWith("@/")) base = join(SRC, spec.slice(2));
    else if (spec.startsWith(".")) base = resolve(dirname(from), spec);
    else return null;
    for (const ext of ["", ".ts", ".tsx", ".mjs", "/index.ts", "/index.tsx"]) {
      const f = base + ext;
      if (existsSync(f) && statSync(f).isFile() && /\.(tsx?|mjs)$/.test(f)) return f;
    }
    return null;
  };
  const edges = new Map();
  const graph = (file) => {
    if (edges.has(file)) return edges.get(file);
    const text = readFileSync(file, "utf8");
    const st = new Set(), dy = new Set();
    for (const m of text.matchAll(IMPORT)) { const r = resolveSpec(file, m[1] ?? m[2]); if (r) st.add(r); }
    for (const m of text.matchAll(DYNAMIC)) { const r = resolveSpec(file, m[1]); if (r) dy.add(r); }
    const e = { st, dy };
    edges.set(file, e);
    return e;
  };
  const closure = (seeds, followDynamic, stop = () => false) => {
    const seen = new Set();
    const stack = [...seeds];
    while (stack.length) {
      const f = stack.pop();
      if (seen.has(f)) continue;
      seen.add(f);
      const { st, dy } = graph(f);
      for (const n of followDynamic ? [...st, ...dy] : st) if (!seen.has(n) && !stop(n)) stack.push(n);
    }
    return seen;
  };
  const TOOLS = join(SRC, "features", "tools") + "/";
  const isArea = (f) => f.startsWith(TOOLS) && !/^(core|kit)\//.test(f.slice(TOOLS.length)) && f.slice(TOOLS.length).includes("/");
  const registry = join(SRC, "features", "tools", "registry.ts");
  // The browser only needs strings from client components ("use client") and what they import.
  const isClient = (f) => /^\s*(?:\/\/[^\n]*\n|\/\*[\s\S]*?\*\/\s*)*["']use client["']/.test(readFileSync(f, "utf8"));
  const APP = join(SRC, "app") + "/";
  const shellFiles = closure(all.filter((f) => isClient(f) && !isArea(f) && !f.startsWith(APP)), false, (f) => f === registry);
  // Client components that belong to one route get their own scope (see PAGE_SCOPES in src/i18n/scoped.ts).
  const routeClients = all.filter((f) => f.startsWith(APP) && isClient(f));
  const keysOf = (fileSet) => [...where.entries()].filter(([, fs]) => [...fs].some((f) => fileSet.has(f))).map(([k]) => k);
  const shell = new Set(keysOf(shellFiles));
  const areas = {};
  for (const name of readdirSync(TOOLS)) {
    const reg = join(TOOLS, name, "registry.ts");
    if (!existsSync(reg)) continue;
    areas[name] = keysOf(closure([reg], true)).filter((k) => !shell.has(k)).sort();
  }
  const pages = {};
  for (const f of routeClients) pages[relative(APP, f).replace(/\.(tsx?|mjs)$/, "")] = keysOf(closure([f], false, (n) => n === registry)).filter((k) => !shell.has(k)).sort();
  writeFileSync(join(CATALOG, "_scopes.json"), JSON.stringify({ shell: [...shell].sort(), areas, pages }) + "\n");
  const size = (ks) => ks.reduce((n, k) => n + k.length, 0);
  console.log(`scopes: shell ${shell.size} strings (${Math.round(size([...shell]) / 1024)} KB English); largest area ${Math.max(...Object.values(areas).map((a) => a.length))} strings`);
}
