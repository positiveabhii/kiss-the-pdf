import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { tools } from "@/config/tools";
import { baseOpenGraph } from "@/lib/og";

export const metadata: Metadata = {
  title: "Free PDF Tools Directory (All 100+ Tools)",
  description:
    "Explore all 100+ free browser-local PDF tools. Merge, split, compress, edit, convert, organize, and secure PDF documents 100% client-side with KissThePDF.",
  alternates: {
    canonical: `${siteConfig.url}/tools`,
  },
  openGraph: {
    ...baseOpenGraph,
    title: `Free PDF Tools Directory (All 100+ Tools) | ${siteConfig.name}`,
    description:
      "Explore all 100+ free browser-local PDF tools. Merge, split, compress, edit, convert, organize, and secure PDF documents 100% client-side with KissThePDF.",
    url: `${siteConfig.url}/tools`,
    siteName: siteConfig.name,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `Free PDF Tools Directory (All 100+ Tools) | ${siteConfig.name}`,
    description:
      "Explore all 100+ free browser-local PDF tools. Merge, split, compress, edit, convert, organize, and secure PDF documents 100% client-side with KissThePDF.",
  },
};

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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {children}
    </>
  );
}
