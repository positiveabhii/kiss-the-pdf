import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

/**
 * One place that builds a page's search and social metadata, so the title,
 * description, canonical, Open Graph and Twitter tags can never drift apart.
 * `scripts/validate-seo.mjs` checks the built HTML against the same rules.
 */

/** Longest <title> that is shown in full in search results. */
export const TITLE_MAX = 60;
/** Meta description range: long enough to say something specific, short enough not to be cut on mobile. */
export const DESCRIPTION_MIN = 110;
export const DESCRIPTION_MAX = 140;

/**
 * The full <title>: the page title plus the site name, unless that would run
 * past 60 characters, in which case the page title stands alone.
 */
export function fullTitle(title: string, suffix: string = siteConfig.name): string {
  if (title.includes(siteConfig.name)) return title;
  const withBrand = `${title} | ${suffix}`;
  return withBrand.length <= TITLE_MAX ? withBrand : title;
}

/** Absolute URL on the canonical (www) origin for a site path such as "/merge-pdf". */
export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return path === "/" ? siteConfig.url : `${siteConfig.url}${path}`;
}

export type PageSeo = {
  /** Page title without the site name. */
  title: string;
  description: string;
  /** Site path of the page, e.g. "/merge-pdf". Becomes the self-referencing canonical. */
  path: string;
  /** Appended after the title when it fits (defaults to the site name). */
  titleSuffix?: string;
  /** Use `title` exactly as given. */
  absoluteTitle?: boolean;
  /** Social image; defaults to the site card. */
  image?: { url: string; alt?: string };
  keywords?: string[];
  /** Article fields for blog posts and guides. */
  article?: { publishedTime: string; modifiedTime?: string; section?: string; tags?: string[] };
  /** Keep the page out of the index but let its links be followed. */
  noindex?: boolean;
};

export function pageMetadata(page: PageSeo): Metadata {
  const title = page.absoluteTitle ? page.title : fullTitle(page.title, page.titleSuffix);
  const url = absoluteUrl(page.path);
  const image = absoluteUrl(page.image?.url ?? siteConfig.ogImage);
  return {
    title: { absolute: title },
    description: page.description,
    ...(page.keywords?.length ? { keywords: page.keywords } : {}),
    alternates: { canonical: url },
    ...(page.noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title,
      description: page.description,
      url,
      siteName: siteConfig.name,
      locale: "en_US",
      images: [{ url: image, width: 1200, height: 630, alt: page.image?.alt ?? title }],
      ...(page.article ? { type: "article", ...page.article } : { type: "website" }),
    },
    twitter: { card: "summary_large_image", title, description: page.description, images: [image] },
  };
}

/** The tool's or preset page's own share card, rendered by src/app/og/[slug]/route.tsx. */
export function toolOgImage(slug: string, name: string): { url: string; alt: string } {
  return { url: `/og/${slug}.png`, alt: `${name}: free, runs in your browser, no upload` };
}

export type Crumb = { name: string; path: string };

/** schema.org BreadcrumbList; "Home" is added in front. Pass the trail down to the current page. */
export function breadcrumbJsonLd(trail: Crumb[], home: Crumb = { name: "Home", path: "/" }) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [home, ...trail].map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

/**
 * For templated pages: the first candidate whose length fits the description
 * range, otherwise the one closest to it. List candidates longest first.
 */
export function pickDescription(candidates: string[]): string {
  const fits = candidates.find((c) => c.length >= DESCRIPTION_MIN && c.length <= DESCRIPTION_MAX);
  if (fits) return fits;
  const distance = (c: string) => (c.length < DESCRIPTION_MIN ? DESCRIPTION_MIN - c.length : c.length - DESCRIPTION_MAX);
  return [...candidates].sort((a, b) => distance(a) - distance(b))[0];
}

/** The first candidate that fits in a title (list them longest first); the last one if none does. */
export function pickTitle(candidates: string[]): string {
  return candidates.find((c) => c.length <= TITLE_MAX) ?? candidates[candidates.length - 1];
}
