import type { ToolDefinition } from "@/types";
import { PREFIXED_LOCALES, type Locale } from "./locales";

/**
 * Translated tool copy, keyed by tool id (src/i18n/content/<locale>.json).
 * Any field left out stays in English. Server only: these files are large.
 */
export type ToolTranslation = Partial<
  Pick<
    ToolDefinition,
    | "name"
    | "description"
    | "seoTitle"
    | "seoDescription"
    | "seoH1"
    | "seoSubtitle"
    | "seoAboutHeading"
    | "seoH2s"
    | "introParagraph"
    | "howTo"
    | "faqs"
    | "features"
    | "notice"
    | "presetsHeading"
  >
> & { keywords?: string[] };

export type ToolTranslations = Record<string, ToolTranslation>;

const loaders: Record<Exclude<Locale, "en">, () => Promise<{ default: ToolTranslations }>> = {
  es: () => import("./content/es.json"),
  pt: () => import("./content/pt.json"),
  fr: () => import("./content/fr.json"),
  de: () => import("./content/de.json"),
  it: () => import("./content/it.json"),
  id: () => import("./content/id.json"),
  tr: () => import("./content/tr.json"),
  ru: () => import("./content/ru.json"),
  ja: () => import("./content/ja.json"),
  zh: () => import("./content/zh.json"),
  ar: () => import("./content/ar.json"),
  hi: () => import("./content/hi.json"),
  bn: () => import("./content/bn.json"),
  ta: () => import("./content/ta.json"),
};

const cache = new Map<Locale, Promise<ToolTranslations>>();

export function loadToolTranslations(locale: Locale): Promise<ToolTranslations> {
  if (locale === "en") return Promise.resolve({});
  let p = cache.get(locale);
  if (!p) {
    p = loaders[locale]().then((m) => m.default as ToolTranslations);
    cache.set(locale, p);
  }
  return p;
}

/** The tool with every translated field swapped in (English for the rest). */
export function applyToolTranslation(tool: ToolDefinition, tr: ToolTranslation | undefined): ToolDefinition {
  if (!tr) return tool;
  const out: ToolDefinition = { ...tool };
  for (const [key, value] of Object.entries(tr)) {
    if (value === undefined || value === "" || (Array.isArray(value) && value.length === 0)) continue;
    if (key === "howTo" && tool.howTo) {
      const h = value as NonNullable<ToolDefinition["howTo"]>;
      // Keep the English steps if the translation lost some.
      if (!h.steps || h.steps.length !== tool.howTo.steps.length) continue;
    }
    (out as Record<string, unknown>)[key] = value;
  }
  return out;
}

/**
 * A language version of a tool page is its own indexable page only once the
 * whole page reads in that language: headline copy, intro and FAQs. Until then
 * it points its canonical at the English page (no thin half-translations in search).
 */
export function isFullyTranslated(tool: ToolDefinition, tr: ToolTranslation | undefined): boolean {
  if (!tr?.seoTitle || !tr.seoDescription || !tr.name) return false;
  if (tool.introParagraph && !tr.introParagraph) return false;
  if (tool.faqs?.length && tr.faqs?.length !== tool.faqs.length) return false;
  if (tool.howTo && tr.howTo?.steps?.length !== tool.howTo.steps.length) return false;
  return true;
}

export async function localizeTool(tool: ToolDefinition, locale: Locale): Promise<{ tool: ToolDefinition; complete: boolean }> {
  if (locale === "en") return { tool, complete: true };
  const tr = (await loadToolTranslations(locale))[tool.id];
  return { tool: applyToolTranslation(tool, tr), complete: isFullyTranslated(tool, tr) };
}

/** Languages the tool's page is fully translated into (English first), for hreflang and the sitemap. */
export async function toolLanguages(tool: ToolDefinition): Promise<Locale[]> {
  const out: Locale[] = ["en"];
  for (const l of PREFIXED_LOCALES) {
    if (isFullyTranslated(tool, (await loadToolTranslations(l))[tool.id])) out.push(l);
  }
  return out;
}
