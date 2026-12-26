"use client";

import { createContext, use, useContext, useMemo } from "react";
import { usePathname } from "next/navigation";
import { DEFAULT_LOCALE, LOCALE_INFO, localizePath, splitLocale, type Locale } from "./locales";
import { makeTranslate, type Catalog, type Translate } from "./format";
import { loadClientData } from "./client-data";

type I18nValue = { locale: Locale; t: Translate; catalog: Catalog };

const I18nContext = createContext<I18nValue>({ locale: DEFAULT_LOCALE, t: makeTranslate(undefined), catalog: {} });

const NONE: Catalog = {};

/** A generated catalog file for a language; English needs none (its strings are the keys). */
function useCatalogFile(locale: Locale, scope: string): Catalog {
  return locale === DEFAULT_LOCALE ? NONE : use(loadClientData<Catalog>(`${scope}.${locale}`));
}

/**
 * Hands the page's language and its interface strings to client components.
 * The strings come from a static file per language (scripts/gen-client-data.mjs),
 * not from the page, so they're downloaded once instead of with every page.
 */
export function I18nProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const catalog = useCatalogFile(locale, "shell");
  const value = useMemo(() => ({ locale, catalog, t: makeTranslate(catalog, LOCALE_INFO[locale].tag) }), [locale, catalog]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/** Adds a scope's strings (a tool area's interface, see src/i18n/scope-names.ts) to the ones the layout provided. */
export function I18nExtend({ scope, children }: { scope: string; children: React.ReactNode }) {
  const parent = useContext(I18nContext);
  const catalog = useCatalogFile(parent.locale, scope);
  const value = useMemo(() => {
    const merged = { ...parent.catalog, ...catalog };
    return { locale: parent.locale, catalog: merged, t: makeTranslate(merged, LOCALE_INFO[parent.locale].tag) };
  }, [parent, catalog]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useLocale(): Locale {
  return useContext(I18nContext).locale;
}

/** `const t = useT(); t("Merge PDF")`. Untranslated strings stay in English. */
export function useT(): Translate {
  return useContext(I18nContext).t;
}

/** Turns a site path into the current language's version ("/merge-pdf" → "/es/merge-pdf"). */
export function useLocalizePath(): (path: string) => string {
  const locale = useLocale();
  return (path: string) => localizePath(path, locale);
}

/** The current path without its language prefix ("/es/merge-pdf" → "/merge-pdf"). */
export function usePagePath(): string {
  return splitLocale(usePathname() ?? "/").path;
}
