// Loads Playwright without adding it to package.json: the project's own
// install if present, otherwise the newest copy in the npx cache
// (`npx playwright install chromium` puts one there).
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export async function loadPlaywright() {
  try {
    return await import("playwright");
  } catch {
    /* not installed locally */
  }
  const base = process.env.PLAYWRIGHT_DIR ? [process.env.PLAYWRIGHT_DIR] : [];
  const npx = join(homedir(), ".npm", "_npx");
  if (existsSync(npx)) for (const d of readdirSync(npx)) base.push(join(npx, d, "node_modules", "playwright"));
  const found = base
    .filter((d) => existsSync(join(d, "package.json")))
    .map((d) => ({ d, v: JSON.parse(readFileSync(join(d, "package.json"), "utf8")).version }))
    .sort((a, b) => b.v.localeCompare(a.v, undefined, { numeric: true }));
  if (!found.length) throw new Error("Playwright not found. Run `npx playwright install chromium` once (or set PLAYWRIGHT_DIR).");
  const mod = await import(pathToFileURL(join(found[0].d, "index.mjs")).href);
  return mod.default ?? mod;
}
