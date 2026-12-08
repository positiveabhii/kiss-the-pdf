/**
 * Run from kissthepdf-web/ by scripts/sync-from-web.mjs (needs the web's tsconfig
 * paths). Writes the website's tool index — the same small per-tool record the
 * website's own search uses — to the path given as the first argument.
 */
import { writeFileSync } from "node:fs";
import { buildToolIndex } from "@/config/tool-index";
import { CATEGORY_BLURB, CATEGORY_HEADING } from "@/config/category-copy";
import { CATEGORY_STYLE } from "@/config/category-style";

const idx = buildToolIndex();
const categories = Object.entries(CATEGORY_STYLE).map(([id, s]) => ({
  id,
  heading: CATEGORY_HEADING[id] ?? id,
  blurb: CATEGORY_BLURB[id] ?? "",
  color: s.hex,
  icon: s.icon,
}));
const tools = idx.tools.map((t) => ({ id: t.id, name: t.name, description: t.description, category: t.category, icon: t.icon, keywords: t.keywords ?? [] }));
writeFileSync(process.argv[2], JSON.stringify({ source: "kissthepdf-web/src/config/tool-index.ts", tools, categories, prompts: idx.prompts }, null, 1) + "\n");
console.log(`${tools.length} tools, ${categories.length} categories, ${idx.prompts.length} prompts`);
