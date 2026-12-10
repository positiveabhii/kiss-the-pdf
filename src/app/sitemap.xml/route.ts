import { sitemapIndexXml, xmlResponse } from "@/lib/sitemap";

/**
 * Sitemap index: lists the per-section sitemaps (src/app/sitemap/[file]/route.ts).
 * robots.txt and Search Console point here, so adding a section in
 * src/lib/sitemap.ts needs no change anywhere else.
 */
export const dynamic = "force-static";

export function GET() {
  return xmlResponse(sitemapIndexXml());
}
