import { SITEMAP_SECTIONS, type SitemapSection, sitemapEntries, urlsetXml, xmlResponse } from "@/lib/sitemap";

/** One section of the sitemap, e.g. /sitemap/pdf.xml. Listed by the index at /sitemap.xml. */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return SITEMAP_SECTIONS.map((id) => ({ file: `${id}.xml` }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const section = file.replace(/\.xml$/, "") as SitemapSection;
  if (!SITEMAP_SECTIONS.includes(section)) return new Response("Not found", { status: 404 });
  return xmlResponse(urlsetXml(sitemapEntries(section)));
}
