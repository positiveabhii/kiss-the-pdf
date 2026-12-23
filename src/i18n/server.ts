import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { DEFAULT_LOCALE, LOCALE_INFO, isLocale, type Locale } from "./locales";
import { loadCatalog } from "./catalogs";
import { makeTranslate, type Translate } from "./format";

/**
 * The current page's language, from the [lang] root segment. English pages are
 * served at unprefixed URLs and rewritten to /en/... internally (next.config.ts).
 * Server Components only.
 */
export async function getLocale(): Promise<Locale> {
  const value = await lang();
  if (value === undefined) return DEFAULT_LOCALE;
  if (!isLocale(value)) notFound();
  return value;
}

/** `t("Merge PDF")` for the current page's language. */
export async function getT(locale?: Locale): Promise<Translate> {
  const l = locale ?? (await getLocale());
  return makeTranslate(await loadCatalog(l), LOCALE_INFO[l].tag);
}
