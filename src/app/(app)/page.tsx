/** Home: the dashboard, inside the app shell (sidebar + top bar). */
import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { tools } from "@/config/tools";
import { FromTheBlog } from "@/components/landing/from-the-blog";
import { PrivacySection } from "@/components/landing/privacy-section";
import { FaqSection } from "@/components/landing/faq-section";
import { LandingFooter } from "@/components/landing/landing-footer";
import { QuickActions } from "@/components/landing/showcase";
import { HomeHero } from "@/components/home/home-hero";
import { RecentAndFavorites } from "@/components/home/recent-favorites";
import { CategorySections, MostUsed } from "@/components/home/home-sections";
import { posts } from "@/content/blog";
import { languageAlternates } from "@/i18n/locales";

export const metadata: Metadata = {
  title: {
    // Includes the short brand name: people search "kisspdf" (GSC, Oct 2026).
    absolute: `${siteConfig.name} (${siteConfig.shortName}) – Free PDF Tools, No Upload or Sign-Up`,
  },
  description: siteConfig.description,
  // A short list of head terms; each tool page carries its own (see the note on siteConfig.keywords).
  keywords: ["free pdf tools", "online pdf editor", "merge pdf", "split pdf", "compress pdf", "pdf converter", "pdf to word", "sign pdf", "redact pdf", "pdf tools without upload", "private pdf editor", "ilovepdf alternative"],
  alternates: {
    canonical: siteConfig.url,
    // hreflang: the home page exists in every locale (see src/i18n/locales.ts).
    languages: languageAlternates(siteConfig.url, "/"),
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
  // Organization and WebSite are emitted once for every page by the root layout.
  const jsonLdApp = {
    "@context": "https://schema.org",
    "@type": ["SoftwareApplication", "WebApplication"],
    "name": siteConfig.name,
    "alternateName": [siteConfig.shortName, "Kiss PDF", "Kiss The PDF"],
    "url": siteConfig.url,
    "description": siteConfig.description,
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All (Modern Web Browsers)",
    "browserRequirements": "Requires JavaScript and WebAssembly enabled.",
    "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdApp) }}
      />
      <HomeHero
        toolCount={tools.filter((t) => t.status === "implemented").length}
        categoryCount={new Set(tools.map((t) => t.category)).size}
        posts={(["Comparisons", "Tools & Privacy", "How-To"] as const)
          .map((c) => posts.find((p) => p.category === c))
          .filter((p) => p !== undefined)
          .map(({ slug, title, category }) => ({ slug, title, category }))}
      />
      <QuickActions />
      <RecentAndFavorites />
      <MostUsed />
      <CategorySections />
      <PrivacySection />
      <FromTheBlog />
      <FaqSection />
      <LandingFooter />
    </>
  );
}
