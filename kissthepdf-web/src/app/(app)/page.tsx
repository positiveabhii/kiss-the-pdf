/** Home: the dashboard, inside the app shell (sidebar + top bar). */
import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { PrivacySection } from "@/components/landing/privacy-section";
import { FaqSection } from "@/components/landing/faq-section";
import { LandingFooter } from "@/components/landing/landing-footer";
import { HomeStart } from "@/components/home/home-start";
import { UniversalDrop } from "@/components/home/universal-drop";
import { Toolbox, homeAreas } from "@/components/home/home-sections";
import { UseCases } from "@/components/home/use-cases";
import { GovtExamCallout } from "@/components/use-cases/govt-exam-callout";
import { SendFileCallout } from "@/components/home/send-file-callout";
import { pageMetadata } from "@/lib/seo";
import { PAGE_SEO } from "@/config/seo/pages";
import { jsonLd } from "@/lib/json-ld";
import { authorRef, publisherRef } from "@/lib/schema";
import { FILE_SIZE_STATEMENT, PDF_TOOL_COUNT, TOOL_COUNT } from "@/lib/site-facts";
import { HOME_UPDATED } from "@/lib/tool-dates";

export const metadata: Metadata = pageMetadata({
  ...PAGE_SEO.home,
  path: "/",
  absoluteTitle: true,
  // A short list of head terms; each tool page carries its own (see the note on siteConfig.keywords).
  keywords: [
    "kisspdf",
    "free online pdf editor",
    "free pdf tools",
    "online pdf editor no sign up",
    "free pdf editor mac",
    "merge pdf",
    "compress pdf",
    "pdf to word",
    "full screen pdf viewer",
    "duplicate pdf page",
    "pdf highlighter",
    "sign pdf",
    "free online tools",
    "tools without upload",
  ],
});

/**
 * Section order: H1 with search, a chip per kind of tool and the file drop
 * strip → most-used tools across categories (then recent and favorites) → the
 * toolbox (PDF as one tile, then every other category) → use cases by job →
 * how no-upload works and "verify it yourself" → exam-form callout → FAQ → footer.
 */
export default function Home() {
  // Organization and WebSite are emitted once for every page by the root layout.
  const jsonLdApp = {
    "@context": "https://schema.org",
    "@type": ["SoftwareApplication", "WebApplication"],
    "name": siteConfig.name,
    "alternateName": siteConfig.alternateNames,
    "url": siteConfig.url,
    "description": siteConfig.description,
    "applicationCategory": "UtilitiesApplication",
    "operatingSystem": "All (Modern Web Browsers)",
    // A few tools (password and permission tools, OCR) also need WebAssembly; that is stated on their own pages.
    "browserRequirements": "Requires JavaScript.",
    "isAccessibleForFree": true,
    "featureList": [
      `${PDF_TOOL_COUNT} PDF tools: merge, split, compress, edit, sign, convert, protect and redact`,
      "Invoices, quotations and receipts as PDF, with GST support",
      "Free fonts, design, developer, data, text and everyday tools",
      "Files and text are processed in the browser and never uploaded",
      "Optional AI features with your own API key",
    ],
    // The last real change to the home page's own components (git history, see scripts/gen-tool-dates.mjs).
    ...(HOME_UPDATED ? { "dateModified": HOME_UPDATED } : {}),
    "author": authorRef(),
    "publisher": publisherRef(),
    "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(jsonLdApp) }}
      />
      <HomeStart toolCount={TOOL_COUNT} areas={homeAreas()} drop={<UniversalDrop />} />
      <SendFileCallout />
      <Toolbox />
      <UseCases />
      <PrivacySection />
      <GovtExamCallout />
      <FaqSection fileSizeAnswer={FILE_SIZE_STATEMENT} />
      <LandingFooter />
    </>
  );
}
