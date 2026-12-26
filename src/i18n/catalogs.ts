import type { Locale } from "./locales";
import type { Catalog } from "./format";

/**
 * Interface strings for each language, keyed by the English text
 * (src/i18n/catalog/<locale>.json). Regenerate the list of source strings with
 * `node scripts/i18n-extract.mjs`; English needs no file.
 */
/**
 * Loads ./catalog/<locale>.json. The path is built from the language code on purpose: the bundler
 * still includes every file, but TypeScript doesn't parse and type each multi-megabyte
 * JSON (with fixed paths, type-checking all languages peaked at 2.7 GB and ran builds
 * out of memory).
 */
const load = (locale: Exclude<Locale, "en">): Promise<{ default: Catalog }> => import(`./catalog/${locale}.json`);

const cache = new Map<Locale, Promise<Catalog>>();

export function loadCatalog(locale: Locale): Promise<Catalog> {
  if (locale === "en") return Promise.resolve({});
  let p = cache.get(locale);
  if (!p) {
    p = load(locale).then((m) => m.default);
    cache.set(locale, p);
  }
  return p;
}
