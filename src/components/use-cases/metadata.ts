import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { baseOpenGraph } from "@/lib/og";
import { getUseCase, HUB_SLUG, UC_TEXT, useCaseCopy, useCasePath, type UseCaseLocale } from "@/content/use-cases";

/**
 * hreflang for a use-case page or the hub. These pages exist in English and
 * Hindi only, so Portuguese is not listed.
 */
function alternates(slug: string, hasHindi: boolean) {
  const en = `${siteConfig.url}${useCasePath("en", slug)}`;
  return hasHindi ? { en, hi: `${siteConfig.url}${useCasePath("hi", slug)}`, "x-default": en } : undefined;
}

function build(locale: UseCaseLocale, slug: string, title: string, description: string, hasHindi: boolean): Metadata {
  const url = `${siteConfig.url}${useCasePath(locale, slug)}`;
  return {
    // Absolute: the titles are written to match the search and already fit in 60 characters.
    title: { absolute: title },
    description,
    alternates: { canonical: url, languages: alternates(slug, hasHindi) },
    openGraph: { ...baseOpenGraph, locale: locale === "hi" ? "hi_IN" : "en_US", title, description, url },
    twitter: { card: "summary_large_image", title, description, images: [siteConfig.ogImage] },
  };
}

/** Metadata for /<slug> or /hi/<slug>; undefined when that page does not exist. */
export function useCaseMetadata(slug: string, locale: UseCaseLocale): Metadata | undefined {
  if (slug === HUB_SLUG) {
    const text = UC_TEXT[locale];
    return build(locale, slug, text.hubTitle, text.hubDescription, true);
  }
  const u = getUseCase(slug);
  const copy = u && useCaseCopy(u, locale);
  if (!u || !copy) return undefined;
  return build(locale, slug, copy.title, copy.description, Boolean(u.hi));
}
