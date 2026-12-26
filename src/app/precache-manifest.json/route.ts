import { readdirSync } from "node:fs";
import path from "node:path";

/**
 * Every static file the app can request at runtime: the hashed build output
 * (JS, CSS, fonts, workers such as pdf.js), the engines in public/vendor and
 * the icon sprite in public/i.
 * "Make all tools available offline" hands this list to the service worker.
 *
 * Generated once at build time, after the client assets have been written,
 * and never read by anything else, so it has no effect on normal browsing.
 */
export const dynamic = "force-static";

function walk(dir: string, urlPrefix: string): string[] {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  return entries.flatMap((entry) => {
    const url = `${urlPrefix}/${encodeURIComponent(entry.name)}`;
    if (entry.isDirectory()) return walk(path.join(dir, entry.name), url);
    if (!entry.isFile() || entry.name.endsWith(".map") || entry.name.startsWith(".")) return [];
    return [url];
  });
}

export function GET() {
  const root = /* turbopackIgnore: true */ process.cwd();
  const assets = [
    ...walk(path.join(root, ".next", "static"), "/_next/static"),
    ...walk(path.join(root, "public", "vendor"), "/vendor"),
    // The icon sprite (scripts/gen-icon-sprite.mjs), so icons show offline too.
    ...walk(path.join(root, "public", "i"), "/i"),
    // Descriptions and keywords for the ⌘K search, so it searches them offline too.
    "/tool-search.json",
  ].sort();
  return Response.json({ assets });
}
