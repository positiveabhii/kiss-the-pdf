import { MetadataRoute } from "next";
import { tools } from "@/config/tools";
import { siteConfig } from "@/config/site";
import { CATEGORIES, categoryHref } from "@/config/categories";
import { isToolDocIndexable } from "@/lib/tool-docs";
import { CATEGORY_DETAILS } from "@/config/docs";
import { toolVariants } from "@/config/tool-variants";
import { guides } from "@/content/guides";
import { allTags, MIN_TAG_POSTS, posts } from "@/content/blog";
import { isTranslatedToolId, languageAlternates, LOCALES, localizePath } from "@/i18n/locales";
import { HUB_SLUG, casePath, useCases } from "@/content/use-cases";

export default function sitemap(): MetadataRoute.Sitemap {
  // hreflang alternates for a page that exists in every locale (the same set on each language's entry).
  const alternates = (path: string) => ({ alternates: { languages: languageAlternates(siteConfig.url, path) } });

  const toolRoutes = tools.map((tool) => ({
    url: `${siteConfig.url}${tool.href}`,
    changeFrequency: "weekly" as const,
    priority: 0.8,
    ...(isTranslatedToolId(tool.id) ? alternates(tool.href) : {}),
  }));

  // Localized pages: each locale's home and its translated tools.
  const localizedRoutes = LOCALES.flatMap((locale) => [
    { url: `${siteConfig.url}${localizePath(locale.code, "/")}`, changeFrequency: "daily" as const, priority: 0.9, ...alternates("/") },
    ...tools
      .filter((tool) => isTranslatedToolId(tool.id))
      .map((tool) => ({
        url: `${siteConfig.url}${localizePath(locale.code, tool.href)}`,
        changeFrequency: "weekly" as const,
        priority: 0.7,
        ...alternates(tool.href),
      })),
  ]);

  const variantRoutes = toolVariants.map((v) => ({
    url: `${siteConfig.url}/${v.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  // Use-case landing pages and their hub, in English and (when translated) Hindi.
  // lastModified is the date the official requirement was last verified.
  const casePair = (slug: string, hasHindi: boolean, lastModified?: string) => {
    const languages = hasHindi
      ? { en: `${siteConfig.url}${casePath("en", slug)}`, hi: `${siteConfig.url}${casePath("hi", slug)}`, "x-default": `${siteConfig.url}${casePath("en", slug)}` }
      : undefined;
    const entry = (locale: "en" | "hi") => ({
      url: `${siteConfig.url}${casePath(locale, slug)}`,
      ...(lastModified ? { lastModified: new Date(lastModified) } : {}),
      changeFrequency: "monthly" as const,
      priority: slug === HUB_SLUG ? 0.85 : 0.75,
      ...(languages ? { alternates: { languages } } : {}),
    });
    return hasHindi ? [entry("en"), entry("hi")] : [entry("en")];
  };
  const caseRoutes = [
    ...casePair(HUB_SLUG, true),
    ...useCases.flatMap((u) => casePair(u.slug, Boolean(u.hi), u.last_verified)),
  ];

  const guideRoutes = [
    {
      url: `${siteConfig.url}/guides`,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    },
    ...guides.map((g) => ({
      url: `${siteConfig.url}/guides/${g.slug}`,
      lastModified: new Date(g.updated ?? g.published),
      changeFrequency: "monthly" as const,
      priority: 0.75,
    })),
  ];

  const blogRoutes = [
    { url: `${siteConfig.url}/blog`, changeFrequency: "weekly" as const, priority: 0.85 },
    ...posts.map((p) => ({
      url: `${siteConfig.url}/blog/${p.slug}`,
      lastModified: new Date(p.updated ?? p.published),
      changeFrequency: "monthly" as const,
      priority: 0.75,
      images: [`${siteConfig.url}/blog/${p.slug}/cover.png`],
    })),
    // Only tag pages with enough posts to be indexable (see blog/tag/[tag]/page.tsx).
    ...allTags()
      .filter((t) => t.count >= MIN_TAG_POSTS)
      .map(({ tag }) => ({ url: `${siteConfig.url}/blog/tag/${tag}`, changeFrequency: "weekly" as const, priority: 0.5 })),
  ];

  // Only reference pages with real content; the rest are noindex (see docs/tools/[slug]/page.tsx).
  const toolDocRoutes = tools.filter((tool) => isToolDocIndexable(tool.id)).map((tool) => ({
    url: `${siteConfig.url}/docs/tools/${tool.id}`,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  // Category references are noindex until at least one of their tools has reference data (same rule as the page).
  const categoryDocRoutes = Object.values(CATEGORY_DETAILS)
    .filter((cat) => tools.some((t) => t.category.toLowerCase() === cat.name.toLowerCase() && isToolDocIndexable(t.id)))
    .map((cat) => ({
    url: `${siteConfig.url}/docs/tools/${cat.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const staticDocsRoutes = [
    "/docs",
    "/docs/getting-started",
    "/docs/tools",
    "/docs/how-it-works",
    "/docs/privacy",
    "/docs/architecture",
    "/docs/security",
    "/docs/faq",
    "/docs/changelog",
  ].map((route) => ({
    url: `${siteConfig.url}${route}`,
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  const staticRoutes = [
    {
      url: siteConfig.url,
      changeFrequency: "daily" as const,
      priority: 1.0,
      ...alternates("/"),
    },
    {
      url: `${siteConfig.url}/tools`,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
    {
      url: `${siteConfig.url}/ai-tools`,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    },
    {
      url: `${siteConfig.url}/contact`,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    },
  ];

  const categoryRoutes = CATEGORIES.map((category) => ({
    url: `${siteConfig.url}${categoryHref(category)}`,
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  const competitorRoutes = [
    "ilovepdf", "smallpdf", "pdf24", "sejda", "adobe-acrobat", "stirling-pdf"
  ].map((comp) => ({
    url: `${siteConfig.url}/${comp}-alternative`,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...categoryRoutes, ...staticDocsRoutes, ...categoryDocRoutes, ...toolDocRoutes, ...toolRoutes, ...localizedRoutes, ...variantRoutes, ...caseRoutes, ...guideRoutes, ...blogRoutes, ...competitorRoutes];
}
