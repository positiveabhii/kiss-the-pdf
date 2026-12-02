/**
 * The locale list: the single place a language is registered.
 *
 * English is the default and lives at the un-prefixed URLs (`/merge-pdf`).
 * Every locale below gets `/<code>` and `/<code>/<tool>` for the tools in
 * TRANSLATED_TOOL_IDS. To add a language: create `messages/<code>.ts` and add
 * one line here (see DEVELOPMENT.md, "Adding a language").
 *
 * This file is imported by next.config.ts and by client components, so keep it
 * free of `@/` imports and of anything heavy. The message files are only
 * reached through the lazy `load()` and never end up in the client bundle.
 */
import type { LocalePack } from "./messages/en";

export interface LocaleInfo {
  /** URL prefix, e.g. "pt" for /pt/merge-pdf. */
  code: string;
  /** BCP 47 tag for <html lang> and hreflang, e.g. "pt-BR". */
  htmlLang: string;
  /** Open Graph locale, e.g. "pt_BR". */
  ogLocale: string;
  /** The language's own name, shown in the language switcher. */
  label: string;
  load: () => Promise<LocalePack>;
}

export const LOCALES: LocaleInfo[] = [
  { code: "hi", htmlLang: "hi", ogLocale: "hi_IN", label: "हिन्दी", load: () => import("./messages/hi").then((m) => m.default) },
  { code: "pt", htmlLang: "pt-BR", ogLocale: "pt_BR", label: "Português", load: () => import("./messages/pt").then((m) => m.default) },
];

export const DEFAULT_LOCALE = "en";
export const DEFAULT_LOCALE_LABEL = "English";

/**
 * Tools that have a localized page in every locale. Each messages file must
 * translate all of them (checked by the compiler and by locales.test.ts).
 */
export const TRANSLATED_TOOL_IDS = [
  "merge-pdf",
  "split-pdf",
  "compress-pdf",
  "pdf-to-jpg",
  "jpg-to-pdf",
  "images-to-pdf",
  "pdf-to-word",
  "ocr-pdf",
  "edit-pdf",
  "rotate-pdf",
  "delete-pdf-pages",
  "extract-pdf-pages",
  "organize-pdf",
  "reorder-pages",
  "protect-pdf",
  "remove-pdf-password",
  "page-numbers",
  "watermark-pdf",
] as const;

export type TranslatedToolId = (typeof TRANSLATED_TOOL_IDS)[number];

/**
 * Localized pages live at this internal path (`src/app/i18n/[lang]/…`) and are
 * served at `/<code>/…` through rewrites in next.config.ts. The internal URLs
 * themselves redirect to the public ones.
 */
export const INTERNAL_PREFIX = "/i18n";

const TRANSLATED = new Set<string>(TRANSLATED_TOOL_IDS);

export function getLocale(code: string | undefined): LocaleInfo | undefined {
  return LOCALES.find((l) => l.code === code);
}

export function isTranslatedToolId(id: string): id is TranslatedToolId {
  return TRANSLATED.has(id);
}

/** True for English paths that exist in every locale: the home page and the translated tools. */
export function isTranslatedPath(path: string): boolean {
  return path === "/" || (path.startsWith("/") && TRANSLATED.has(path.slice(1)));
}

/**
 * The URL of an English path in `locale`. Pages without a translation keep
 * their English URL, so links on a localized page never lead to a 404.
 * A `#hash` or `?query` is carried over.
 */
export function localizePath(locale: string, href: string): string {
  if (locale === DEFAULT_LOCALE || !href.startsWith("/")) return href;
  const cut = href.search(/[?#]/);
  const path = cut === -1 ? href : href.slice(0, cut);
  const rest = cut === -1 ? "" : href.slice(cut);
  if (!isTranslatedPath(path)) return href;
  return `/${locale}${path === "/" ? "" : path}${rest}`;
}

/**
 * Splits a pathname into its locale and the English-equivalent path.
 * Understands both the public form (/hi/merge-pdf) and the internal one
 * (/i18n/hi/merge-pdf), which is what the server sees behind the rewrite.
 */
export function splitLocale(pathname: string): { locale: string; path: string } {
  const p = pathname.startsWith(`${INTERNAL_PREFIX}/`) ? pathname.slice(INTERNAL_PREFIX.length) : pathname;
  const [, first, ...rest] = p.split("/");
  if (getLocale(first)) return { locale: first, path: `/${rest.join("/")}` };
  return { locale: DEFAULT_LOCALE, path: pathname };
}

/** hreflang map for an English path that is translated: en, each locale, x-default. */
export function languageAlternates(siteUrl: string, path: string): Record<string, string> {
  const en = `${siteUrl}${path === "/" ? "" : path}`;
  return {
    en,
    ...Object.fromEntries(LOCALES.map((l) => [l.htmlLang, `${siteUrl}${localizePath(l.code, path)}`])),
    "x-default": en,
  };
}
