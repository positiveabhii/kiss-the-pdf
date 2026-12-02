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
import { CategoryGrid, PdfSpotlight } from "@/components/home/home-sections";
import { UseCases } from "@/components/home/use-cases";
import { GovtExamCallout } from "@/components/use-cases/govt-exam-callout";
import { posts } from "@/content/blog";
import { languageAlternates } from "@/i18n/locales";
import { pageMetadata } from "@/lib/seo";
import { PAGE_SEO } from "@/config/seo/pages";
import { jsonLd } from "@/lib/json-ld";

export const metadata: Metadata = pageMetadata({
  // The title includes the short brand name: people search "kisspdf" (GSC, Oct 2026).
  ...PAGE_SEO.home,
  path: "/",
  absoluteTitle: true,
  // A short list of head terms; each tool page carries its own (see the note on siteConfig.keywords).
  keywords: ["free pdf tools", "online pdf editor", "merge pdf", "compress pdf", "pdf to word", "sign pdf", "free online tools", "gst invoice generator", "free fonts", "json formatter", "emi calculator", "tools without upload"],
  // hreflang: the home page exists in every locale (see src/i18n/locales.ts).
  languages: languageAlternates(siteConfig.url, "/"),
});

/**
 * Section order: hero (with the universal drop) → quick actions → recent and
 * favorites → use cases by audience → exam-form callout → PDF spotlight →
 * all categories → how it works → blog → FAQ → footer.
 */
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
        dangerouslySetInnerHTML={{ __html: jsonLd(jsonLdApp) }}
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
      <UseCases />
      <GovtExamCallout locale="en" />
      <PdfSpotlight />
      <CategoryGrid />
      <PrivacySection />
      <FromTheBlog />
      <FaqSection />
      <LandingFooter />
    </>
  );
}
