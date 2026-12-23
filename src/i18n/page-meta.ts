import type { Metadata } from "next";
import { pageMetadata, type PageSeo } from "@/lib/seo";
import { PREFIXED_LOCALES, type Locale } from "./locales";
import { loadCatalog } from "./catalogs";
import { getLocale, getT } from "./server";
import { hasCopy, translateCopy } from "./copy";

/** Languages whose catalog translates every one of these strings (English always). */
export async function translatedLocales(strings: string[]): Promise<Locale[]> {
  const out: Locale[] = ["en"];
  for (const l of PREFIXED_LOCALES) {
    const cat = await loadCatalog(l);
    if (strings.every((s) => hasCopy(cat, s))) out.push(l);
  }
  return out;
}

/**
 * pageMetadata for a page whose copy lives in the interface catalogs: title and
 * description are translated, and the page lists (and is canonical in) every
 * language that translates them. `extra` are further strings the page needs
 * translated before it counts as translated (e.g. its H1).
 */
export async function localizedMetadata(page: PageSeo, extra: string[] = []): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getT(locale);
  const languages = await translatedLocales([page.title, page.description, ...extra]);
  return pageMetadata({ ...page, title: translateCopy(t, page.title), description: translateCopy(t, page.description), locale, languages });
}
