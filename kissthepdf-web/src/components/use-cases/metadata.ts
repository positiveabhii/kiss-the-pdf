import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { baseOpenGraph } from "@/lib/og";
import { getUseCase, HUB_SLUG, UC_TEXT, casePath } from "@/content/use-cases";

function build(slug: string, title: string, description: string): Metadata {
  const url = `${siteConfig.url}${casePath(slug)}`;
  return {
    // Absolute: the titles are written to match the search and already fit in 60 characters.
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { ...baseOpenGraph, title, description, url },
    twitter: { card: "summary_large_image", title, description, images: [siteConfig.ogImage] },
  };
}

/** Metadata for a use-case page or the hub; undefined when that page does not exist. */
export function caseMetadata(slug: string): Metadata | undefined {
  if (slug === HUB_SLUG) return build(slug, UC_TEXT.hubTitle, UC_TEXT.hubDescription);
  const u = getUseCase(slug);
  return u && build(slug, u.copy.title, u.copy.description);
}
