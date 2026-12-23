import { LOCALE_SITEMAPS, SITEMAP_SECTIONS, type SitemapSection, localeSitemapEntries, sitemapEntries, urlsetXml, xmlResponse } from "@/lib/sitemap";
import { isLocale } from "@/i18n/locales";

/** One section of the sitemap, e.g. /sitemap/pdf.xml. Listed by the index at /sitemap.xml. */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return [...SITEMAP_SECTIONS, ...LOCALE_SITEMAPS].map((id) => ({ file: `${id}.xml` }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const section = file.replace(/\.xml$/, "") as SitemapSection;
  const lang = /^lang-(\w+)$/.exec(section)?.[1];
  if (lang && isLocale(lang) && lang !== "en") return xmlResponse(urlsetXml(await localeSitemapEntries(lang)));
  if (!SITEMAP_SECTIONS.includes(section)) return new Response("Not found", { status: 404 });
  return xmlResponse(urlsetXml(sitemapEntries(section)));
}
