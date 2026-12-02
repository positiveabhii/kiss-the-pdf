import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { ToolDoc } from "@/content/tool-docs/types";

/**
 * Loads the per-tool reference data behind /docs/tools/<id>. Read from disk at
 * build time (the docs pages are statically generated), so adding a tool's
 * docs is one JSON file with no index to maintain. Server only.
 */
const DIR = join(process.cwd(), "src/content/tool-docs/data");
const cache = new Map<string, ToolDoc | null>();

export function getToolDoc(id: string): ToolDoc | null {
  if (!/^[a-z0-9-]+$/.test(id)) return null;
  // In development, re-read every time so an edited or new JSON file shows up without a restart.
  if (process.env.NODE_ENV !== "production" || !cache.has(id)) {
    const file = join(DIR, `${id}.json`);
    cache.set(id, existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as ToolDoc) : null);
  }
  return cache.get(id) ?? null;
}

/** Only pages with real reference content are indexable; the rest are noindex and stay out of the sitemap. */
export function isToolDocIndexable(id: string): boolean {
  return getToolDoc(id)?.index === true;
}
