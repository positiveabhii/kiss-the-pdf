#!/usr/bin/env node
// Checks the Google Play listing text in listing/<locale>/ against Play's limits
// and a few house rules. Run from anywhere: node store/google-play/check-listing.mjs
//
// - character limits (title 30, short description 80, full description 4000,
//   release notes 500), counted in Unicode code points after trimming
// - the tool count quoted in the text matches the PORTED list in src/registry/status.ts
// - no emoji, no email addresses, no ranking or superlative claims
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const appRoot = join(here, "..", "..");

const LIMITS = {
  "title.txt": 30,
  "short-description.txt": 80,
  "full-description.txt": 4000,
};
const NOTES_LIMIT = 500;

// Tool count, computed from the registry rather than typed by hand.
const status = readFileSync(join(appRoot, "src/registry/status.ts"), "utf8");
const start = status.indexOf("export const PORTED = [");
const end = status.indexOf("] as const", start);
if (start < 0 || end < 0) throw new Error("Couldn't find the PORTED list in src/registry/status.ts");
const ported = new Set([...status.slice(start, end).matchAll(/^\s*"([^"]+)",/gm)].map((m) => m[1]));
const toolCount = ported.size;

const BANNED = [
  /#\s?1\b/i,
  /\bnumber one\b/i,
  /\bbest\b/i,
  /\btop[- ]rated\b/i,
  /\bworld'?s\b/i,
  /\bleading\b/i,
  /\bmost (popular|downloaded|trusted)\b/i,
  /\bmillions? of (users|downloads)\b/i,
  /\bfastest\b/i,
];
const EMOJI = /\p{Extended_Pictographic}/u;
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.]+/;

const listingDir = join(here, "listing");
let failed = false;
const rows = [];

function check(locale, file, limit) {
  const path = join(listingDir, locale, file);
  if (!existsSync(path)) {
    if (file in LIMITS) {
      failed = true;
      rows.push([locale, file, "-", limit, "MISSING"]);
    }
    return;
  }
  const text = readFileSync(path, "utf8").trim();
  const length = [...text].length;
  const problems = [];
  if (length > limit) problems.push(`over by ${length - limit}`);
  if (length === 0) problems.push("empty");
  if (EMOJI.test(text)) problems.push("contains emoji");
  if (EMAIL.test(text)) problems.push("contains an email address");
  for (const re of BANNED) if (re.test(text)) problems.push(`banned phrase ${re}`);
  for (const m of text.matchAll(/(\d+)\+? tools\b/g)) {
    if (Number(m[1]) !== toolCount) problems.push(`says "${m[0]}" but the registry has ${toolCount} ported tools`);
  }
  if (file === "title.txt" && /\bfree\b/i.test(text)) problems.push("Play discourages price words in the title");
  if (problems.length) failed = true;
  rows.push([locale, file, length, limit, problems.length ? problems.join("; ") : "ok"]);
}

const locales = readdirSync(listingDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
for (const locale of locales) {
  for (const [file, limit] of Object.entries(LIMITS)) check(locale, file, limit);
  for (const file of readdirSync(join(listingDir, locale)).sort()) {
    if (/^release-notes-.+\.txt$/.test(file)) check(locale, file, NOTES_LIMIT);
  }
}

console.log(`Ported tools in src/registry/status.ts: ${toolCount}\n`);
const widths = [7, 28, 6, 6];
console.log(["locale", "file", "chars", "limit", "result"].map((c, i) => String(c).padEnd(widths[i] ?? 0)).join(" "));
for (const r of rows) console.log(r.map((c, i) => String(c).padEnd(widths[i] ?? 0)).join(" "));
if (failed) {
  console.error("\nListing check failed.");
  process.exit(1);
}
console.log("\nAll listing files are within limits.");
