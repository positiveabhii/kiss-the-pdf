import { MetadataRoute } from "next";
import { tools } from "@/config/tools";
import { siteConfig } from "@/config/site";
import { CATEGORIES, categoryHref, isPdfCategory } from "@/config/categories";
import { toolVariants } from "@/config/tool-variants";
import { HUB_SLUG, casePath, useCases } from "@/content/use-cases";
import { CONTENT_REVIEWED } from "@/lib/site-facts";
import { HOME_UPDATED, toolDates } from "@/lib/tool-dates";

/** lastModified from the page's real last change (scripts/gen-tool-dates.mjs); omitted when unknown. */
const modified = (iso?: string) => (iso ? { lastModified: new Date(iso) } : {});

export default function sitemap(): MetadataRoute.Sitemap {
  const toolRoutes = tools.map((tool) => ({
    url: `${siteConfig.url}${tool.href}`,
    ...modified(tool.updated ?? toolDates(tool.id).updated ?? CONTENT_REVIEWED),
    changeFrequency: "weekly" as const,
    priority: isPdfCategory(tool.category) ? 0.85 : 0.8,
  }));

  const variantRoutes = toolVariants.map((v) => ({
    url: `${siteConfig.url}/${v.slug}`,
    ...modified(toolDates(v.slug).updated ?? toolDates(v.baseToolId).updated ?? CONTENT_REVIEWED),
    changeFrequency: "weekly" as const,
    priority: 0.75,
  }));

  // Use-case landing pages and their hub. lastModified is the date the
  // official requirement was last verified.
  const caseRoute = (slug: string, lastModified?: string) => ({
    url: `${siteConfig.url}${casePath(slug)}`,
    ...(lastModified ? { lastModified: new Date(lastModified) } : modified(CONTENT_REVIEWED)),
    changeFrequency: "monthly" as const,
    priority: slug === HUB_SLUG ? 0.85 : 0.75,
  });
  const caseRoutes = [caseRoute(HUB_SLUG), ...useCases.map((u) => caseRoute(u.slug, u.last_verified))];

  const staticRoutes = [
    {
      url: siteConfig.url,
      ...modified(HOME_UPDATED ?? CONTENT_REVIEWED),
      changeFrequency: "daily" as const,
      priority: 1.0,
    },
    {
      url: `${siteConfig.url}/tools`,
      ...modified(HOME_UPDATED ?? CONTENT_REVIEWED),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
    {
      url: `${siteConfig.url}/ai-tools`,
      ...modified(CONTENT_REVIEWED),
      changeFrequency: "weekly" as const,
      priority: 0.85,
    },
    // Trust pages carry a visible "Last updated" date; lastModified matches it.
    { url: `${siteConfig.url}/about`, lastModified: new Date(CONTENT_REVIEWED), changeFrequency: "monthly" as const, priority: 0.6 },
    { url: `${siteConfig.url}/privacy`, lastModified: new Date(CONTENT_REVIEWED), changeFrequency: "monthly" as const, priority: 0.5 },
    { url: `${siteConfig.url}/security`, lastModified: new Date(CONTENT_REVIEWED), changeFrequency: "monthly" as const, priority: 0.4 },
    { url: `${siteConfig.url}/terms`, lastModified: new Date(CONTENT_REVIEWED), changeFrequency: "yearly" as const, priority: 0.3 },
    {
      url: `${siteConfig.url}/contact`,
      lastModified: new Date(CONTENT_REVIEWED),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    },
  ];

  const categoryRoutes = CATEGORIES.map((category) => {
    const latest = tools
      .filter((t) => t.category === category)
      .map((t) => t.updated ?? toolDates(t.id).updated)
      .filter((d): d is string => Boolean(d))
      .sort()
      .pop();
    return {
      url: `${siteConfig.url}${categoryHref(category)}`,
      ...modified(latest ?? CONTENT_REVIEWED),
      changeFrequency: "weekly" as const,
      priority: 0.85,
    };
  });

  return [...staticRoutes, ...categoryRoutes, ...toolRoutes, ...variantRoutes, ...caseRoutes];
}
