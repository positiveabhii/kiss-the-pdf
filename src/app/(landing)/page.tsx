import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/landing-page";
import { siteConfig } from "@/config/site";
import { tools } from "@/config/tools";
import { FromTheBlog } from "@/components/landing/from-the-blog";
import { posts } from "@/content/blog";

export const metadata: Metadata = {
  title: {
    // Includes the short brand name: people search "kisspdf" (GSC, Oct 2026).
    absolute: `${siteConfig.name} (${siteConfig.shortName}) – Free PDF Tools, No Upload or Sign-Up`,
  },
  description: siteConfig.description,
  alternates: {
    canonical: siteConfig.url,
  },
  openGraph: {
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: siteConfig.name,
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: `${siteConfig.name} — Free, Privacy-First PDF Toolkit`,
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
    images: [siteConfig.ogImage],
  },
};

export default function Home() {
  const jsonLdOrg = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": siteConfig.name,
    "alternateName": [siteConfig.shortName, "Kiss PDF", "Kiss The PDF"],
    "url": siteConfig.url,
    "logo": `${siteConfig.url}${siteConfig.logo}`,
    "sameAs": [
      siteConfig.contact.linkedin,
      siteConfig.contact.instagram,
      siteConfig.contact.github
    ]
  };

  const jsonLdWebSite = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": siteConfig.name,
    "alternateName": [siteConfig.shortName, "Kiss PDF"],
    "url": siteConfig.url,
    "potentialAction": {
      "@type": "SearchAction",
      "target": `${siteConfig.url}/tools?q={search_term_string}`,
      "query-input": "required name=search_term_string"
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdOrg) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdWebSite) }}
      />
      <LandingPage
        toolCount={tools.filter((t) => t.status === "implemented").length}
        learnSection={<FromTheBlog />}
        featuredPosts={(["Comparisons", "Tools & Privacy", "How-To"] as const)
          .map((c) => posts.find((p) => p.category === c))
          .filter((p) => p !== undefined)
          .map(({ slug, title, category }) => ({ slug, title, category }))}
      />
    </>
  );
}
