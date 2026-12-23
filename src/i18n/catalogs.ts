import type { Locale } from "./locales";
import type { Catalog } from "./format";

/**
 * Interface strings for each language, keyed by the English text
 * (src/i18n/catalog/<locale>.json). Regenerate the list of source strings with
 * `node scripts/i18n-extract.mjs`; English needs no file.
 */
const loaders: Record<Exclude<Locale, "en">, () => Promise<{ default: Catalog }>> = {
  es: () => import("./catalog/es.json"),
  pt: () => import("./catalog/pt.json"),
  fr: () => import("./catalog/fr.json"),
  de: () => import("./catalog/de.json"),
  it: () => import("./catalog/it.json"),
  id: () => import("./catalog/id.json"),
  tr: () => import("./catalog/tr.json"),
  ru: () => import("./catalog/ru.json"),
  ja: () => import("./catalog/ja.json"),
  zh: () => import("./catalog/zh.json"),
  ar: () => import("./catalog/ar.json"),
  hi: () => import("./catalog/hi.json"),
  bn: () => import("./catalog/bn.json"),
  ta: () => import("./catalog/ta.json"),
};

const cache = new Map<Locale, Promise<Catalog>>();

export function loadCatalog(locale: Locale): Promise<Catalog> {
  if (locale === "en") return Promise.resolve({});
  let p = cache.get(locale);
  if (!p) {
    p = loaders[locale]().then((m) => m.default);
    cache.set(locale, p);
  }
  return p;
}
