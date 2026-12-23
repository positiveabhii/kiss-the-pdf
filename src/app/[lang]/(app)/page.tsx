/** Home: the dashboard, inside the app shell (sidebar + top bar). */
import { siteConfig } from "@/config/site";
import { FaqSection } from "@/components/landing/faq-section";
import { LandingFooter } from "@/components/landing/landing-footer";
import { HomeStart } from "@/components/home/home-start";
import { UniversalDrop } from "@/components/home/universal-drop";
import { Toolbox, homeAreas } from "@/components/home/home-sections";
import { ValueProps } from "@/components/home/value-props";
import { FocusRooms } from "@/components/home/focus-rooms";
import { OpenSource } from "@/components/home/open-source";
import { CONTRIBUTORS, REPO, REPO_LINKS } from "@/components/home/repo-snapshot";
import { localizedMetadata } from "@/i18n/page-meta";
import { getT } from "@/i18n/server";
import { PAGE_SEO } from "@/config/seo/pages";
import { jsonLd } from "@/lib/json-ld";
import { authorRef, publisherRef, sourceCodeJsonLd } from "@/lib/schema";
import { FILE_SIZE_STATEMENT, PDF_TOOL_COUNT, TOOL_COUNT, TOOL_COUNT_LABEL } from "@/lib/site-facts";
import { HOME_UPDATED } from "@/lib/tool-dates";

export function generateMetadata() {
  return localizedMetadata({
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
  },
  // The H1: the home page counts as translated only once its headline is.
  ["Free, open-source PDF & file tools that <m>never upload</m> your files"]);
}

/**
 * Section order: hero (H1, promise, file drop as the main action; search,
 * GitHub and contribute as secondary) → most-used tools (then recent and
 * favorites) → four value props with a way to check each (#how-it-works,
 * #verify) → the focus rooms (Book Reader, Video Player; #focus) → the toolbox (PDF as one tile, then every other category) → open
 * source and contributors (#open-source) → FAQ → footer.
 */
export default async function Home() {
  const t = await getT();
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
      t("{count} PDF tools: merge, split, compress, edit, sign, convert, protect and redact", { count: PDF_TOOL_COUNT }),
      t("Invoices, quotations and receipts as PDF, with GST support"),
      t("Free fonts, design, developer, data, text and everyday tools"),
      t("Files and text are processed in the browser and never uploaded"),
      t("Optional AI features with your own API key"),
      t("Open source under the MIT licence"),
    ],
    "license": "https://opensource.org/licenses/MIT",
    "isBasedOn": sourceCodeJsonLd(),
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
      <HomeStart
        toolCount={TOOL_COUNT}
        toolCountLabel={TOOL_COUNT_LABEL}
        repo={{ url: REPO_LINKS.repo, stars: REPO.stars, contributors: CONTRIBUTORS.length }}
        drop={<UniversalDrop />}
      />
      <ValueProps toolCountLabel={TOOL_COUNT_LABEL} areas={homeAreas()} />
      <FocusRooms />
      <Toolbox />
      <OpenSource />
      <FaqSection fileSizeAnswer={FILE_SIZE_STATEMENT} />
      <LandingFooter />
    </>
  );
}
