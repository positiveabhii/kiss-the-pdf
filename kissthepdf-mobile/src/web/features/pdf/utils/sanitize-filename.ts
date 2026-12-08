// Copied from kissthepdf-web/src/features/pdf/utils/sanitize-filename.ts by scripts/sync-from-web.mjs (source sha256 4a21cfa54a90).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
export function sanitizeFilename(name: string): string {
  return name
    .replace(/\.[^/.]+$/, "")
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 100) || "document";
}
