import { tools } from "@/config/tools";
import { siteConfig } from "@/config/site";
import { CATEGORIES, categoryHref, isPdfCategory } from "@/config/categories";
import { toolVariants } from "@/config/tool-variants";
import { ANSWER_PAGES } from "@/config/seo/pages";
import { isIndexable } from "@/config/seo/index-policy";
import { HUB_SLUG, casePath, useCases } from "@/content/use-cases";
import { getAllTemplates, templatePath } from "@/lib/templates";
import { CONTENT_REVIEWED } from "@/lib/site-facts";
import { HOME_UPDATED, toolDates } from "@/lib/tool-dates";
import { PAGE_SEO, CATEGORY_SEO } from "@/config/seo/pages";
import { categorySlug } from "@/config/categories";
import { PREFIXED_LOCALES, localizePath, type Locale } from "@/i18n/locales";
import { loadCatalog } from "@/i18n/catalogs";
import { hasCopy } from "@/i18n/copy";
import { isFullyTranslated, loadToolTranslations } from "@/i18n/tool-content";

/**
 * The sitemap is split by section: /sitemap.xml is an index
 * (src/app/sitemap.xml/route.ts) of /sitemap/<section>.xml
 * (src/app/sitemap/[file]/route.ts). Search Console then reports indexing per
 * section, which shows which kinds of page Google is holding back.
 *
 * Google ignores changefreq and priority, so entries carry only the URL and,
 * when known, the date the page's content really changed.
 *
 * Pages kept out of the index by src/config/seo/index-policy.ts are left out.
 */
export const SITEMAP_SECTIONS = ["pages", "pdf", "tools", "presets", "fonts", "templates"] as const;
export type SitemapSection = (typeof SITEMAP_SECTIONS)[number];

/** One sitemap per other language (/sitemap/lang-es.xml), listing only that language's fully translated pages. */
export const LOCALE_SITEMAPS = PREFIXED_LOCALES.map((l) => `lang-${l}` as const);

export type SitemapEntry = { url: string; lastModified?: string };

/** lastModified from the page's real last change (scripts/gen-tool-dates.mjs); omitted when unknown. */
const entry = (path: string, iso?: string): SitemapEntry => ({
  url: path === "/" ? siteConfig.url : `${siteConfig.url}${path}`,
  ...(iso ? { lastModified: new Date(iso).toISOString() } : {}),
});

const baseCategory = new Map<string, string>(tools.map((t) => [t.id, t.category]));

function sectionOf(category: string | undefined): SitemapSection {
  if (category && isPdfCategory(category)) return "pdf";
  if (category === "Fonts") return "fonts";
  return "tools";
}

function pages(): SitemapEntry[] {
  const categoryRoutes = CATEGORIES.map((category) => {
    const latest = tools
      .filter((t) => t.category === category)
      .map((t) => t.updated ?? toolDates(t.id).updated)
      .filter((d): d is string => Boolean(d))
      .sort()
      .pop();
    return entry(categoryHref(category), latest ?? CONTENT_REVIEWED);
  });
  return [
    entry("/", HOME_UPDATED ?? CONTENT_REVIEWED),
    entry("/tools", HOME_UPDATED ?? CONTENT_REVIEWED),
    entry("/ai-tools", CONTENT_REVIEWED),
    // Trust pages carry a visible "Last updated" date; lastModified matches it.
    entry("/about", CONTENT_REVIEWED),
    entry("/privacy", CONTENT_REVIEWED),
    entry("/security", CONTENT_REVIEWED),
    entry("/terms", CONTENT_REVIEWED),
    entry("/contact", CONTENT_REVIEWED),
    ...ANSWER_PAGES.map((p) => entry(p.path, p.reviewed)),
    ...categoryRoutes,
  ];
}

function toolEntries(section: SitemapSection): SitemapEntry[] {
  return tools
    .filter((tool) => sectionOf(tool.category) === section && isIndexable(tool.href.replace(/^\//, "")))
    .map((tool) => entry(tool.href, tool.updated ?? toolDates(tool.id).updated ?? CONTENT_REVIEWED));
}

/** Preset pages. PDF and font presets sit with their base tools; every other preset has its own section. */
function presetEntries(section: SitemapSection): SitemapEntry[] {
  return toolVariants
    .filter((v) => {
      const own = sectionOf(baseCategory.get(v.baseToolId));
      return (own === "tools" ? "presets" : own) === section && isIndexable(v.slug, v.baseToolId);
    })
    .map((v) => entry(`/${v.slug}`, toolDates(v.slug).updated ?? toolDates(v.baseToolId).updated ?? CONTENT_REVIEWED));
}

/** Use-case landing pages and their hub; lastModified is the date the official requirement was last verified. */
function caseEntries(): SitemapEntry[] {
  return [entry(casePath(HUB_SLUG), CONTENT_REVIEWED), ...useCases.map((u) => entry(casePath(u.slug), u.last_verified ?? CONTENT_REVIEWED))];
}

function templateEntries(): SitemapEntry[] {
  const all = getAllTemplates();
  const latest = all[0]?.updated ?? CONTENT_REVIEWED;
  return [entry(templatePath(), latest), entry("/assets", latest), ...all.map((t) => entry(templatePath(t.slug), t.updated || CONTENT_REVIEWED))];
}

export function sitemapEntries(section: SitemapSection): SitemapEntry[] {
  switch (section) {
    case "pages":
      return pages();
    case "pdf":
      return [...toolEntries("pdf"), ...presetEntries("pdf"), ...caseEntries()];
    case "tools":
      return toolEntries("tools");
    case "presets":
      return presetEntries("presets");
    case "fonts":
      return [...toolEntries("fonts"), ...presetEntries("fonts")];
    case "templates":
      return templateEntries();
  }
}

/**
 * A language's indexable pages: the same rule the pages use for their own
 * canonical (src/i18n/page-meta.ts, src/i18n/tool-content.ts), so the sitemap
 * never lists a page that points its canonical at English.
 */
export async function localeSitemapEntries(locale: Locale): Promise<SitemapEntry[]> {
  const catalog = await loadCatalog(locale);
  const has = (copy: { title: string; description: string } | undefined) => !!copy && hasCopy(catalog, copy.title) && hasCopy(catalog, copy.description);
  const out: SitemapEntry[] = [];
  const add = (path: string, iso?: string) => out.push(entry(localizePath(path, locale), iso));
  const seo = PAGE_SEO as Record<string, { title: string; description: string }>;
  for (const [key, copy] of Object.entries(seo)) {
    if (has(copy)) add(key === "home" ? "/" : `/${key}`, key === "home" || key === "tools" ? (HOME_UPDATED ?? CONTENT_REVIEWED) : CONTENT_REVIEWED);
  }
  for (const category of CATEGORIES) {
    if (has(CATEGORY_SEO[categorySlug(category)])) add(categoryHref(category), CONTENT_REVIEWED);
  }
  const trs = await loadToolTranslations(locale);
  for (const tool of tools) {
    if (isIndexable(tool.href.replace(/^\//, "")) && isFullyTranslated(tool, trs[tool.id])) {
      add(tool.href, tool.updated ?? toolDates(tool.id).updated ?? CONTENT_REVIEWED);
    }
  }
  return out;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function xmlResponse(xml: string): Response {
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}

export function urlsetXml(entries: SitemapEntry[]): string {
  const urls = entries
    .map((e) => `<url>\n<loc>${esc(e.url)}</loc>${e.lastModified ? `\n<lastmod>${e.lastModified}</lastmod>` : ""}\n</url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function sitemapIndexXml(): string {
  const items = [...SITEMAP_SECTIONS, ...LOCALE_SITEMAPS].map((id) => `<sitemap>\n<loc>${siteConfig.url}/sitemap/${id}.xml</loc>\n</sitemap>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</sitemapindex>\n`;
}
