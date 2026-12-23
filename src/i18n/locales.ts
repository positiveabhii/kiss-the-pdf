/**
 * The site's languages. English is the default and keeps the unprefixed URLs
 * (/merge-pdf); every other language lives under its own path segment with the
 * same slugs (/es/merge-pdf). Safe to import from client components.
 */
export const LOCALES = ["en", "es", "pt", "fr", "de", "it", "id", "tr", "ru", "ja", "zh", "ar", "hi", "bn", "ta"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

/** Every language except English (the ones with a path prefix). */
export const PREFIXED_LOCALES = LOCALES.filter((l) => l !== DEFAULT_LOCALE) as Exclude<Locale, "en">[];

export type LocaleInfo = {
  /** The language's own name, shown in the language menu. */
  native: string;
  /** English name, for screen readers and docs. */
  english: string;
  /** BCP 47 tag for hreflang and <html lang>. */
  tag: string;
  /** Open Graph locale. */
  og: string;
  dir: "ltr" | "rtl";
};

export const LOCALE_INFO: Record<Locale, LocaleInfo> = {
  en: { native: "English", english: "English", tag: "en", og: "en_US", dir: "ltr" },
  es: { native: "Español", english: "Spanish", tag: "es", og: "es_ES", dir: "ltr" },
  pt: { native: "Português (Brasil)", english: "Portuguese (Brazil)", tag: "pt-BR", og: "pt_BR", dir: "ltr" },
  fr: { native: "Français", english: "French", tag: "fr", og: "fr_FR", dir: "ltr" },
  de: { native: "Deutsch", english: "German", tag: "de", og: "de_DE", dir: "ltr" },
  it: { native: "Italiano", english: "Italian", tag: "it", og: "it_IT", dir: "ltr" },
  id: { native: "Bahasa Indonesia", english: "Indonesian", tag: "id", og: "id_ID", dir: "ltr" },
  tr: { native: "Türkçe", english: "Turkish", tag: "tr", og: "tr_TR", dir: "ltr" },
  ru: { native: "Русский", english: "Russian", tag: "ru", og: "ru_RU", dir: "ltr" },
  ja: { native: "日本語", english: "Japanese", tag: "ja", og: "ja_JP", dir: "ltr" },
  zh: { native: "简体中文", english: "Chinese (Simplified)", tag: "zh-Hans", og: "zh_CN", dir: "ltr" },
  ar: { native: "العربية", english: "Arabic", tag: "ar", og: "ar_AR", dir: "rtl" },
  hi: { native: "हिन्दी", english: "Hindi", tag: "hi", og: "hi_IN", dir: "ltr" },
  bn: { native: "বাংলা", english: "Bengali", tag: "bn", og: "bn_IN", dir: "ltr" },
  ta: { native: "தமிழ்", english: "Tamil", tag: "ta", og: "ta_IN", dir: "ltr" },
};

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (LOCALES as readonly string[]).includes(value);
}

/** "/merge-pdf" in Spanish → "/es/merge-pdf"; English and external links are unchanged. */
export function localizePath(path: string, locale: Locale): string {
  if (locale === DEFAULT_LOCALE || !path.startsWith("/") || path.startsWith("//")) return path;
  if (splitLocale(path).locale !== DEFAULT_LOCALE) return path;
  // Files and non-page routes have no language versions.
  if (/^\/(api|og|sitemap|_next|vendor|audio|fonts|icons|templates|proof|screenshots|contributors)(\/|$)/.test(path) || /\.[a-z0-9]+(\?|#|$)/i.test(path.split(/[?#]/)[0])) {
    return path;
  }
  if (path === "/") return `/${locale}`;
  if (path.startsWith("/#") || path.startsWith("/?")) return `/${locale}${path.slice(1)}`;
  return `/${locale}${path}`;
}

/** "/es/merge-pdf" → { locale: "es", path: "/merge-pdf" }; "/merge-pdf" → { locale: "en", path: "/merge-pdf" }. */
export function splitLocale(pathname: string): { locale: Locale; path: string } {
  const m = /^\/([a-z]{2})(?=\/|$|\?|#)(.*)$/.exec(pathname);
  if (m && isLocale(m[1]) && m[1] !== DEFAULT_LOCALE) return { locale: m[1], path: m[2] || "/" };
  return { locale: DEFAULT_LOCALE, path: pathname };
}
