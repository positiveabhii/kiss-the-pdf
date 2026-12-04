import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";
import { tools } from "@/config/tools";
import { pageMetadata } from "@/lib/seo";
import { PAGE_SEO } from "@/config/seo/pages";
import { jsonLd as toJsonLd } from "@/lib/json-ld";
import { publisherRef } from "@/lib/schema";
import { ToolDirectory } from "./tool-directory";

export const metadata: Metadata = pageMetadata({ ...PAGE_SEO.tools, path: "/tools" });

/** /tools: the searchable directory (client) plus the full list as structured data for crawlers. */
export default function AllToolsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "All free tools",
    url: `${siteConfig.url}/tools`,
    publisher: publisherRef(),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: tools.length,
      itemListElement: tools.map((tool, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: tool.name,
        url: `${siteConfig.url}${tool.href}`,
      })),
    },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLd) }} />
      <BreadcrumbJsonLd trail={[{ name: "All tools", path: "/tools" }]} />
      <ToolDirectory />
    </>
  );
}
