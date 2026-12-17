/**
 * Which tool and preset pages Google is asked to index.
 *
 * A page listed here still works and is still linked from the site, but it is
 * served with `<meta name="robots" content="noindex, follow">` and left out of
 * the sitemap. Use it for pages that are thin, near-duplicates of another
 * page, or have little search demand, so a young domain's limited crawl budget
 * goes to the pages that can rank. Take a page off the list to index it again.
 *
 * src/lib/sitemap.ts and src/app/(app)/[tool]/page.tsx both read isIndexable(),
 * and scripts/validate-seo.mjs fails the build if the two ever disagree.
 */

/** Single pages by slug, e.g. "lobster-font" or "compress-pdf-to-20kb". */
const NOINDEX_SLUGS: ReadonlySet<string> = new Set<string>([
  // Same job as another indexed page; the other page is the one that ranks.
  "sha256-checksum", // sha256-generator
  "image-metadata-viewer", // exif-viewer
  "date-format-converter", // date-formatter
  "time-duration-calculator", // time-calculator
  "svg-inspector", // svg-viewer
  "sort-and-filter-csv", // csv-viewer
  // Very little search demand on their own.
  "dot-case-converter",
  "path-case-converter",
  "constant-case-converter",
  "decimal-to-octal",
  "octal-to-decimal",
  "octal-to-text",
  "httpie-command-generator",
  "css-noise-generator",
  "css-pattern-generator",
  "smart-quotes-to-straight-quotes",
  "random-base64-generator",
  "random-hex-generator",
  "targz-create",
  "missing-value-finder",
  "merge-csv-columns",
  "split-csv-column",
  "semver-parser",
]);

/**
 * Every preset page built on one of these base tools, e.g. "free-fonts" holds
 * the per-font pages (/lobster-font, /roboto-font, ...). The base tool's own
 * page is not affected; list its slug in NOINDEX_SLUGS for that.
 */
const NOINDEX_PRESETS_OF: ReadonlySet<string> = new Set<string>([
  // 41 "<paid font> alternative" pages built from one template. The hub
  // /premium-font-alternatives stays indexed and links to every one of them.
  "premium-font-alternatives",
]);

/** Whether the page at /<slug> should be indexed. `baseToolId` is set for preset pages. */
export function isIndexable(slug: string, baseToolId?: string): boolean {
  if (NOINDEX_SLUGS.has(slug)) return false;
  if (baseToolId && NOINDEX_PRESETS_OF.has(baseToolId)) return false;
  return true;
}
