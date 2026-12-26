#!/usr/bin/env node
/**
 * Writes the data client components load as static files, into src/i18n/generated/
 * (git-ignored; runs before `next dev` and `next build`):
 *
 *   shell.<locale>.json        interface strings every page needs (header, sidebar, search…)
 *   area-<area>.<locale>.json  strings one tool area's interfaces show
 *   page-<name>.<locale>.json  strings of a client component in a route folder
 *   index.<locale>.json        the tool list (names, categories, icons), packed
 *
 * These used to be passed from the server as props, which embedded them in every
 * page's HTML and RSC payload (and in each prefetch segment Vercel stores), so the
 * same 100–250 KB was cached and served again for every page. As static chunks
 * the browser downloads each once and the host serves them as plain files.
 *
 * Which string belongs where comes from src/i18n/catalog/_scopes.json
 * (scripts/i18n-extract.mjs). English needs no catalog files: its strings are the keys.
 */
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "src/i18n/generated");
const jiti = createJiti(root + "/", { alias: { "@": join(root, "src") } });
const load = (p) => jiti.import(join(root, p));

const { LOCALES } = await load("src/i18n/locales.ts");
const { buildToolIndex } = await load("src/config/tool-index.ts");
const { packToolIndex } = await load("src/config/tool-index-pack.ts");
const { pageScopeName } = await load("src/i18n/scope-names.ts");
const scopes = JSON.parse(readFileSync(join(root, "src/i18n/catalog/_scopes.json"), "utf8"));

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const write = (name, data) => writeFileSync(join(out, `${name}.json`), JSON.stringify(data));
const pick = (catalog, keys) => {
  const picked = {};
  for (const key of keys) if (catalog[key] !== undefined) picked[key] = catalog[key];
  return picked;
};

const allAreaKeys = [...new Set(Object.values(scopes.areas).flat())];
for (const locale of LOCALES) {
  write(`index.${locale}`, packToolIndex(await buildToolIndex(locale)));
  if (locale === "en") continue;
  const catalog = JSON.parse(readFileSync(join(root, `src/i18n/catalog/${locale}.json`), "utf8"));
  write(`shell.${locale}`, pick(catalog, scopes.shell));
  for (const [area, keys] of Object.entries(scopes.areas)) write(`area-${area}.${locale}`, pick(catalog, keys));
  // For a tool whose area is unknown: every tool string.
  write(`area-_all.${locale}`, pick(catalog, allAreaKeys));
  for (const [path, keys] of Object.entries(scopes.pages)) write(`${pageScopeName(path)}.${locale}`, pick(catalog, keys));
}

console.log(`gen-client-data: ${readdirSync(out).length} files in src/i18n/generated`);
