// Joins two reports written by `validate-seo.mjs --csv` into one before/after
// CSV, one row per URL.  Usage: node scripts/seo-compare.mjs before.csv after.csv out.csv
import { readFileSync, writeFileSync } from "node:fs";

const [beforePath, afterPath, outPath] = process.argv.slice(2);
if (!outPath) {
  console.error("usage: node scripts/seo-compare.mjs <before.csv> <after.csv> <out.csv>");
  process.exit(1);
}

function parse(path) {
  const text = readFileSync(path, "utf8");
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') (cell += '"'), i++;
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") row.push(cell), (cell = "");
    else if (c === "\n") row.push(cell), rows.push(row), (row = []), (cell = "");
    else cell += c;
  }
  const [header, ...body] = rows;
  return new Map(body.map((r) => [r[0], Object.fromEntries(header.map((h, i) => [h, r[i] ?? ""]))]));
}

const before = parse(beforePath);
const after = parse(afterPath);
const urls = [...new Set([...before.keys(), ...after.keys()])].sort();
const fields = ["title", "title_length", "description", "description_length", "h1", "canonical", "schema_types", "issues"];
const header = ["url", "kind", "indexable", "status", ...fields.flatMap((f) => [`${f}_before`, `${f}_after`])];
const cell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;

const lines = urls.map((url) => {
  const b = before.get(url);
  const a = after.get(url);
  const status = !b ? "new" : !a ? "removed" : fields.some((f) => b[f] !== a[f]) ? "changed" : "unchanged";
  return [url, (a ?? b).kind, (a ?? b).indexable, status, ...fields.flatMap((f) => [b?.[f] ?? "", a?.[f] ?? ""])].map(cell).join(",");
});
writeFileSync(outPath, [header.join(","), ...lines].join("\n") + "\n");

const count = (s) => lines.filter((l) => l.split(",")[3] === `"${s}"`).length;
console.log(`seo-compare: ${urls.length} URLs: ${count("changed")} changed, ${count("unchanged")} unchanged, ${count("new")} new, ${count("removed")} removed → ${outPath}`);
