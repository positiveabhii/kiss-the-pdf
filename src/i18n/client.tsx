"use client";

import { createContext, useContext, useMemo } from "react";
import { usePathname } from "next/navigation";
import { DEFAULT_LOCALE, LOCALE_INFO, localizePath, splitLocale, type Locale } from "./locales";
import { makeTranslate, type Catalog, type Translate } from "./format";

type I18nValue = { locale: Locale; t: Translate; catalog: Catalog };

const I18nContext = createContext<I18nValue>({ locale: DEFAULT_LOCALE, t: makeTranslate(undefined), catalog: {} });

/** Hands the page's language and its interface strings to client components. */
export function I18nProvider({ locale, catalog, children }: { locale: Locale; catalog: Catalog; children: React.ReactNode }) {
  const value = useMemo(() => ({ locale, catalog, t: makeTranslate(catalog, LOCALE_INFO[locale].tag) }), [locale, catalog]);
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
