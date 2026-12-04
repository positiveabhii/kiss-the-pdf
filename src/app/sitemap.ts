import { MetadataRoute } from "next";
import { tools } from "@/config/tools";
import { siteConfig } from "@/config/site";
import { CATEGORIES, categoryHref } from "@/config/categories";
import { toolVariants } from "@/config/tool-variants";
import { guides } from "@/content/guides";
import { HUB_SLUG, casePath, useCases } from "@/content/use-cases";

export default function sitemap(): MetadataRoute.Sitemap {
  const toolRoutes = tools.map((tool) => ({
    url: `${siteConfig.url}${tool.href}`,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const variantRoutes = toolVariants.map((v) => ({
    url: `${siteConfig.url}/${v.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  // Use-case landing pages and their hub. lastModified is the date the
  // official requirement was last verified.
  const caseRoute = (slug: string, lastModified?: string) => ({
    url: `${siteConfig.url}${casePath(slug)}`,
    ...(lastModified ? { lastModified: new Date(lastModified) } : {}),
    changeFrequency: "monthly" as const,
    priority: slug === HUB_SLUG ? 0.85 : 0.75,
  });
  const caseRoutes = [caseRoute(HUB_SLUG), ...useCases.map((u) => caseRoute(u.slug, u.last_verified))];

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

  const staticRoutes = [
    {
      url: siteConfig.url,
      changeFrequency: "daily" as const,
      priority: 1.0,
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
    { url: `${siteConfig.url}/privacy`, changeFrequency: "monthly" as const, priority: 0.5 },
    { url: `${siteConfig.url}/security`, changeFrequency: "monthly" as const, priority: 0.4 },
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

  return [...staticRoutes, ...categoryRoutes, ...toolRoutes, ...variantRoutes, ...caseRoutes, ...guideRoutes,  ...competitorRoutes];
}
