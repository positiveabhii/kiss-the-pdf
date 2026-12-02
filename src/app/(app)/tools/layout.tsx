import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";
import { tools } from "@/config/tools";
import { baseOpenGraph } from "@/lib/og";
import { pageMetadata } from "@/lib/seo";
import { PAGE_SEO } from "@/config/seo/pages";
import { jsonLd as toJsonLd } from "@/lib/json-ld";

export const metadata: Metadata = pageMetadata({ ...PAGE_SEO.tools, path: "/tools" });

export default function ToolsLayout({ children }: { children: React.ReactNode }) {
  // The directory itself is a client component, so the list is described here for crawlers.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Free PDF Tools Directory",
    url: `${siteConfig.url}/tools`,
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
      {children}
    </>
  );
}
