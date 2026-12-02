"use client";

import { createContext, useContext, useMemo } from "react";
import { usePathname } from "next/navigation";
import { createI18n, EN, type I18n, type ToolLabel } from "./core";
import { DEFAULT_LOCALE, splitLocale } from "./locales";
import type { Messages } from "./messages/en";

const I18nContext = createContext<I18n>(EN);

/**
 * Mounted only by the localized layout (src/app/i18n/[lang]/layout.tsx).
 * English pages have no provider and get the English default, so they render
 * exactly as before and ship no translations.
 */
export function I18nProvider({
  locale,
  messages,
  toolLabels,
  children,
}: {
  locale: string;
  messages: Messages;
  toolLabels: Record<string, ToolLabel>;
  children: React.ReactNode;
}) {
  const value = useMemo(() => createI18n(locale, messages, toolLabels), [locale, messages, toolLabels]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/** Strings, links and tool names in the page's language (English without a provider). */
export function useI18n(): I18n {
  return useContext(I18nContext);
}

/**
 * The current path as its English equivalent: "/merge-pdf" on /hi/merge-pdf.
 * Use it instead of `usePathname()` wherever a path is compared with a tool's
 * `href` or a section prefix. On English pages it is `usePathname()` itself.
 *
 * (Localized pages are served through a rewrite, so the server renders them at
 * /i18n/hi/… while the browser is at /hi/…; this hook gives the same answer
 * for both, which keeps hydration consistent.)
 */
export function useAppPathname(): string {
  const pathname = usePathname();
  const { locale } = useI18n();
  return locale === DEFAULT_LOCALE ? pathname : splitLocale(pathname).path;
}
