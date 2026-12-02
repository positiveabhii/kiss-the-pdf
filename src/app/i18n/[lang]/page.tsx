import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { siteConfig } from "@/config/site";
import { tools } from "@/config/tools";
import { HomeHero } from "@/components/home/home-hero";
import { CategoryGrid, PdfSpotlight } from "@/components/home/home-sections";
import { UseCases } from "@/components/home/use-cases";
import { GovtExamCallout } from "@/components/use-cases/govt-exam-callout";
import { RecentAndFavorites } from "@/components/home/recent-favorites";
import { FaqSection } from "@/components/landing/faq-section";
import { LandingFooter } from "@/components/landing/landing-footer";
import { PrivacySection } from "@/components/landing/privacy-section";
import { QuickActions } from "@/components/landing/showcase";
import { loadLocale, localizedMetadata } from "@/i18n/server";
import { jsonLd } from "@/lib/json-ld";

/**
 * The home page in a locale, e.g. /hi (served here through the rewrite in
 * next.config.ts). Same sections as the English home, minus the blog blocks:
 * the blog and guides are English only, and are linked from the sidebar and footer.
 */
export async function generateMetadata({ params }: PageProps<"/i18n/[lang]">): Promise<Metadata> {
  const bundle = await loadLocale((await params).lang);
  if (!bundle) return {};
  const { t } = bundle.i18n;
  return localizedMetadata(bundle, { path: "/", title: t("home.metaTitle"), description: t("home.metaDescription"), absoluteTitle: true });
}

export default async function LocalizedHome({ params }: PageProps<"/i18n/[lang]">) {
  const bundle = await loadLocale((await params).lang);
  if (!bundle) notFound();
  const { i18n, info } = bundle;
  const url = `${siteConfig.url}/${info.code}`;

  const jsonLdWebSite = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    alternateName: [siteConfig.shortName, "Kiss PDF"],
    url,
    inLanguage: info.htmlLang,
    description: i18n.t("home.metaDescription"),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(jsonLdWebSite) }} />
      <HomeHero
        toolCount={tools.filter((t) => t.status === "implemented").length}
        categoryCount={new Set(tools.map((t) => t.category)).size}
        posts={[]}
        i18n={i18n}
      />
      <QuickActions i18n={i18n} />
      <RecentAndFavorites />
      <UseCases i18n={i18n} />
      {info.code === "hi" && <GovtExamCallout locale="hi" />}
      <PdfSpotlight i18n={i18n} />
      <CategoryGrid i18n={i18n} />
      <PrivacySection />
      <FaqSection />
      <LandingFooter i18n={i18n} />
    </>
  );
}
