#!/usr/bin/env node
// Builds the self-hosted font library in public/fonts/library/ from Google Fonts (build time only).
//
//   node scripts/fonts/fetch-library.mjs              fetch what is missing, prune what is no longer listed
//   node scripts/fonts/fetch-library.mjs --refresh    also re-download metadata and CSS (new font versions)
//   node scripts/fonts/fetch-library.mjs --only inter,lora
//
// For every family in scripts/fonts/families.mjs it:
//   1. reads METADATA.pb from github.com/google/fonts (ofl/, apache/ or ufl/) and refuses any licence
//      other than OFL, Apache 2.0 or the Ubuntu Font Licence;
//   2. saves the licence text next to the fonts (OFL.txt, LICENSE.txt or UFL.txt);
//   3. downloads WOFF2 preview files (latin + listed script subsets; one variable file when the family
//      has a weight axis) from the CSS2 API with a modern browser User-Agent;
//   4. downloads static TTFs of the chosen weights (the CSS2 API returns TTF when no User-Agent is sent);
//   5. writes src/features/tools/fonts/library.generated.ts, which the site reads. The site never
//      contacts Google at runtime: every URL in that file points at /fonts/library/.
//
// Re-runnable and idempotent: files that already exist are kept, and CSS/metadata are cached in
// scripts/fonts/cache/ so a second run makes no network requests unless --refresh is passed.

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { FAMILIES, slugify } from "./families.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const LIB = join(root, "public", "fonts", "library");
const CACHE = join(root, "scripts", "fonts", "cache");
const OUT_TS = join(root, "src", "features", "tools", "fonts", "library.generated.ts");

const args = process.argv.slice(2);
const refresh = args.includes("--refresh");
const onlyArg = args.includes("--only") ? args[args.indexOf("--only") + 1] : undefined;
const only = onlyArg ? new Set(onlyArg.split(",")) : undefined;

const MODERN_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
const LICENCES = { OFL: { dir: "ofl", file: "OFL.txt", name: "SIL Open Font License 1.1" }, APACHE2: { dir: "apache", file: "LICENSE.txt", name: "Apache License 2.0" }, UFL: { dir: "ufl", file: "UFL.txt", name: "Ubuntu Font Licence 1.0" } };
const WEIGHT_NAMES = { 100: "Thin", 200: "ExtraLight", 300: "Light", 400: "Regular", 500: "Medium", 600: "SemiBold", 700: "Bold", 800: "ExtraBold", 900: "Black" };

mkdirSync(LIB, { recursive: true });
mkdirSync(CACHE, { recursive: true });

async function get(url, { ua, binary } = {}) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { headers: ua ? { "User-Agent": ua } : {} });
      if (res.status === 404 || res.status === 400) return null; // 400: the API does not serve that axis/weight combination
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return binary ? new Uint8Array(await res.arrayBuffer()) : await res.text();
    } catch (err) {
      if (attempt >= 4) throw new Error(`${url}: ${err.message}`);
      await new Promise((r) => setTimeout(r, 500 * attempt));
    }
  }
}

/** Fetches text once and keeps it in scripts/fonts/cache (unless --refresh). */
async function cachedText(key, url, opts) {
  const file = join(CACHE, key);
  if (!refresh && existsSync(file)) return readFileSync(file, "utf8") || null; // empty file = remembered 404
  const text = await get(url, opts);
  writeFileSync(file, text ?? "");
  return text;
}

async function download(url, file) {
  if (existsSync(file) && statSync(file).size > 0) return;
  const bytes = await get(url, { binary: true });
  if (!bytes) throw new Error(`404 ${url}`);
  writeFileSync(file, bytes);
}

/** Minimal METADATA.pb (protobuf text format) reader: top-level scalars plus fonts/axes blocks. */
function parseMetadata(pb) {
  const str = (re) => pb.match(re)?.[1];
  const fonts = [...pb.matchAll(/fonts \{([\s\S]*?)\n\}/g)].map(([, b]) => ({
    style: b.match(/style: "(\w+)"/)?.[1] ?? "normal",
    weight: Number(b.match(/weight: (\d+)/)?.[1] ?? 400),
    copyright: b.match(/copyright: "((?:[^"\\]|\\.)*)"/)?.[1]?.replace(/\\"/g, '"') ?? "",
  }));
  const axes = [...pb.matchAll(/axes \{([\s\S]*?)\n\}/g)].map(([, b]) => ({
    tag: b.match(/tag: "(\w+)"/)?.[1],
    min: Number(b.match(/min_value: ([\d.]+)/)?.[1]),
    max: Number(b.match(/max_value: ([\d.]+)/)?.[1]),
  }));
  return {
    name: str(/^name: "([^"]+)"/m),
    designer: str(/^designer: "([^"]+)"/m),
    license: str(/^license: "([^"]+)"/m),
    category: str(/^category: "([^"]+)"/m),
    dateAdded: str(/^date_added: "([^"]+)"/m),
    subsets: [...pb.matchAll(/^subsets: "([^"]+)"/gm)].map((m) => m[1]).filter((s) => s !== "menu"),
    fonts,
    axes,
  };
}

/** Splits Google's CSS into @font-face rules with the subset named in the preceding comment. */
function parseCss(css) {
  const out = [];
  const re = /(?:\/\*\s*([\w-]+)\s*\*\/\s*)?@font-face\s*\{([^}]*)\}/g;
  for (const [, subset, body] of css.matchAll(re)) {
    out.push({
      subset: subset ?? "all",
      style: body.match(/font-style:\s*(\w+)/)?.[1] ?? "normal",
      weight: body.match(/font-weight:\s*([\d ]+);/)?.[1].trim() ?? "400",
      url: body.match(/url\(([^)]+)\)/)?.[1],
      unicodeRange: body.match(/unicode-range:\s*([^;]+);/)?.[1].trim(),
    });
  }
  return out;
}

const repoName = (family) => family.toLowerCase().replace(/[^a-z0-9]/g, "");

async function buildFamily(spec) {
  const slug = slugify(spec.family);
  const dir = join(LIB, slug);
  const log = [];

  // 1. Metadata and licence, from whichever licence folder holds the family.
  let meta, licence;
  for (const [key, lic] of Object.entries(LICENCES)) {
    const pb = await cachedText(`${slug}.${lic.dir}.METADATA.pb`, `https://raw.githubusercontent.com/google/fonts/main/${lic.dir}/${repoName(spec.family)}/METADATA.pb`);
    if (pb) {
      meta = parseMetadata(pb);
      licence = { key, ...lic };
      break;
    }
  }
  if (!meta) throw new Error(`${spec.family}: not found under ofl/, apache/ or ufl/ in google/fonts`);
  const declared = meta.license === "APACHE2" ? "APACHE2" : meta.license;
  if (!LICENCES[declared] || declared !== licence.key) throw new Error(`${spec.family}: licence "${meta.license}" in ${licence.dir}/ is not allowed`);
  if (meta.name !== spec.family) throw new Error(`${spec.family}: METADATA names "${meta.name}"`);

  mkdirSync(join(dir, "preview"), { recursive: true });
  const licenceText = await cachedText(`${slug}.${licence.file}`, `https://raw.githubusercontent.com/google/fonts/main/${licence.dir}/${repoName(spec.family)}/${licence.file}`);
  if (!licenceText) throw new Error(`${spec.family}: ${licence.file} missing in google/fonts`);
  writeFileSync(join(dir, licence.file), licenceText);

  // 2. Which weights exist.
  const wght = meta.axes.find((a) => a.tag === "wght");
  const normalWeights = [...new Set(meta.fonts.filter((f) => f.style === "normal").map((f) => f.weight))].sort((a, b) => a - b);
  const italicWeights = [...new Set(meta.fonts.filter((f) => f.style === "italic").map((f) => f.weight))];
  const available = wght ? [100, 200, 300, 400, 500, 600, 700, 800, 900].filter((w) => w >= wght.min && w <= wght.max) : normalWeights;
  const hasItalic = italicWeights.length > 0;
  const wantItalic = Boolean(spec.italic && hasItalic);

  // 3. Preview WOFF2s.
  const fam = spec.family.replace(/ /g, "+");
  const staticAxis = wantItalic
    ? `ital,wght@${[...available.map((w) => `0,${w}`), ...italicWeights.map((w) => `1,${w}`)].join(";")}`
    : `wght@${available.join(";")}`;
  const range = wght ? `${wght.min}..${wght.max}` : null;
  const rangeAxis = range && (wantItalic ? `ital,wght@0,${range};1,${range}` : `wght@${range}`);
  // Some variable families are only served as static instances by the CSS2 API: fall back to those.
  let previewCss = rangeAxis ? await cachedText(`${slug}.preview.css`, `https://fonts.googleapis.com/css2?family=${fam}:${rangeAxis}&display=swap`, { ua: MODERN_UA }) : null;
  if (!previewCss) previewCss = await cachedText(`${slug}.preview-static.css`, `https://fonts.googleapis.com/css2?family=${fam}:${staticAxis}&display=swap`, { ua: MODERN_UA });
  if (!previewCss) throw new Error(`${spec.family}: preview CSS request failed`);
  const subsets = ["latin", ...(spec.scripts ?? [])];
  const faces = parseCss(previewCss).filter((f) => subsets.includes(f.subset) || f.subset === "all");
  const preview = [];
  for (const f of faces) {
    const file = `preview/${slug}-${f.subset}-${f.style}-${f.weight.replace(" ", "-")}.woff2`;
    await download(f.url, join(dir, file));
    preview.push({ file, subset: f.subset, style: f.style, weight: f.weight, unicodeRange: f.unicodeRange ?? null });
  }
  for (const s of subsets) if (!faces.some((f) => f.subset === s || f.subset === "all")) log.push(`no ${s} preview subset`);

  // 4. Download TTFs.
  let ttfWeights = (spec.ttf ?? [400, 700]).filter((w) => available.includes(w));
  if (!ttfWeights.length) ttfWeights = [available.includes(400) ? 400 : available[0]];
  const ttfPairs = [...ttfWeights.map((w) => [0, w]), ...(wantItalic ? ttfWeights.filter((w) => wght || italicWeights.includes(w)).map((w) => [1, w]) : [])];
  const ttfCss = await cachedText(`${slug}.ttf.css`, `https://fonts.googleapis.com/css2?family=${fam}:ital,wght@${ttfPairs.map((p) => p.join(",")).join(";")}`);
  if (!ttfCss) throw new Error(`${spec.family}: TTF CSS request failed`);
  const base = spec.family.replace(/[^A-Za-z0-9]/g, "");
  const ttf = [];
  for (const f of parseCss(ttfCss)) {
    const w = Number(f.weight);
    const file = `${base}-${w === 400 && f.style === "italic" ? "" : WEIGHT_NAMES[w]}${f.style === "italic" ? "Italic" : ""}.ttf`;
    await download(f.url, join(dir, file));
    ttf.push({ file, weight: w, style: f.style, bytes: statSync(join(dir, file)).size });
  }

  // 5. Prune files from an earlier plan.
  const keep = new Set([licence.file, ...ttf.map((t) => t.file)]);
  for (const name of readdirSync(dir)) if (name !== "preview" && !keep.has(name)) rmSync(join(dir, name));
  const keepPreview = new Set(preview.map((p) => p.file.slice("preview/".length)));
  for (const name of readdirSync(join(dir, "preview"))) if (!keepPreview.has(name)) rmSync(join(dir, "preview", name));

  const copyright = meta.fonts.find((f) => f.copyright)?.copyright ?? "";
  return {
    slug,
    family: spec.family,
    designer: meta.designer ?? "Unknown",
    license: licence.key,
    licenseName: licence.name,
    licenseFile: licence.file,
    copyright,
    gfCategory: meta.category ?? "",
    dateAdded: meta.dateAdded ?? "",
    subsets: meta.subsets,
    variable: Boolean(wght),
    weights: available,
    italic: hasItalic,
    preview,
    ttf,
    log,
  };
}

async function pool(items, size, fn) {
  const results = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (next < items.length) {
        const i = next++;
        results[i] = await fn(items[i]).catch((err) => ({ error: err.message, family: items[i].family }));
      }
    })
  );
  return results;
}

const dirSize = (p) => readdirSync(p, { withFileTypes: true }).reduce((s, e) => s + (e.isDirectory() ? dirSize(join(p, e.name)) : statSync(join(p, e.name)).size), 0);

const list = FAMILIES.filter((f) => !only || only.has(slugify(f.family)));
const results = await pool(list, 6, buildFamily);
const failed = results.filter((r) => r.error);
for (const r of failed) console.error(`DROPPED ${r.family}: ${r.error}`);
const ok = results.filter((r) => !r.error);
for (const r of ok) for (const l of r.log) console.warn(`note ${r.family}: ${l}`);

if (!only) {
  // Families no longer listed (or dropped) lose their folder; the generated catalogue lists only what shipped.
  const slugs = new Set(ok.map((r) => r.slug));
  for (const name of readdirSync(LIB)) if (!slugs.has(name) && statSync(join(LIB, name)).isDirectory()) rmSync(join(LIB, name), { recursive: true });

  const data = ok.map(({ log: _log, ...r }) => r);
  writeFileSync(
    OUT_TS,
    `// Generated by scripts/fonts/fetch-library.mjs. Do not edit by hand: change scripts/fonts/families.mjs and re-run.\n` +
      `import type { GeneratedFamily } from "./library-types";\n\n` +
      `export const GENERATED_LIBRARY: GeneratedFamily[] = ${JSON.stringify(data, null, 2)};\n`
  );
  const total = dirSize(LIB);
  const ttfTotal = data.reduce((s, f) => s + f.ttf.reduce((a, t) => a + t.bytes, 0), 0);
  console.log(`fonts: ${ok.length} families (${failed.length} dropped), ${(total / 1048576).toFixed(1)} MB in public/fonts/library (TTF ${(ttfTotal / 1048576).toFixed(1)} MB)`);
  const byLicence = data.reduce((m, f) => ((m[f.license] = (m[f.license] ?? 0) + 1), m), {});
  console.log("licences:", byLicence);
} else {
  console.log(`fonts: refreshed ${ok.length} families; run without --only to regenerate the catalogue`);
}
if (failed.length) process.exitCode = 1;
