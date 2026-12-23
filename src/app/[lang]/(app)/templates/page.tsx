import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/i18n/link";
import { ArrowRight, Download, FileSpreadsheet, ShieldCheck } from "lucide-react";

import { Breadcrumbs, SectionHeading, TagChip } from "@/components/article/article-parts";
import { JsonLd } from "@/components/seo/json-ld";
import { siteConfig } from "@/config/site";
import { baseOpenGraph } from "@/lib/og";
import { authorRef, publisherRef } from "@/lib/schema";
import { getAllTemplates, getTemplatesByCategory, templatePath } from "@/lib/templates";
import { getLocale, getT } from "@/i18n/server";
import { DEFAULT_LOCALE, localizePath } from "@/i18n/locales";
import { rich } from "@/i18n/rich";

const TITLE = "Free Excel & Google Sheets Templates — KissThePDF";
const DESCRIPTION =
  "Download free Indian Excel and Google Sheets templates for monthly budgets, GST invoices, EMI schedules, study timetables, and daily habits.";
const CANONICAL = `${siteConfig.url}/templates`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "free excel templates india",
    "google sheets templates free",
    "gst invoice excel template",
    "monthly budget spreadsheet inr",
    "emi amortization excel sheet",
  ],
  alternates: { canonical: CANONICAL },
  openGraph: {
    ...baseOpenGraph,
    title: TITLE,
    description: DESCRIPTION,
    url: CANONICAL,
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [siteConfig.ogImage],
  },
};

/** The templates themselves are English workbooks: other languages translate the page chrome and keep the English canonical. */
export default async function TemplatesHubPage() {
  const locale = await getLocale();
  const t = await getT(locale);
  const groups = getTemplatesByCategory();
  const all = getAllTemplates();

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: TITLE,
      description: DESCRIPTION,
      url: CANONICAL,
      inLanguage: "en",
      author: authorRef(),
      publisher: publisherRef(),
      hasPart: all.map((tpl) => ({
        "@type": "SoftwareApplication",
        name: tpl.title,
        description: tpl.description,
        url: `${siteConfig.url}${templatePath(tpl.slug)}`,
        applicationCategory: "SpreadsheetApplication",
        operatingSystem: "Microsoft Excel, Google Sheets, LibreOffice Calc",
        offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t("Home"), item: `${siteConfig.url}${locale === DEFAULT_LOCALE ? "" : localizePath("/", locale)}` },
        { "@type": "ListItem", position: 2, name: t("Templates"), item: CANONICAL },
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-12 py-4">
      <JsonLd data={jsonLd} />

      <header className="space-y-4">
        <Breadcrumbs items={[{ label: t("Home"), href: "/" }, { label: t("Spreadsheet Templates") }]} />

        <div className="space-y-3">
          <h1 className="max-w-3xl text-balance font-display text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[40px]">
            {t("Free Excel & Google Sheets Templates")}
          </h1>
          <p className="max-w-2xl text-[16px] leading-relaxed text-ink-soft">
            {rich(
              t(
                "Original, formula-driven <c>.xlsx</c> workbooks formatted for Indian Rupees (₹) and <c>DD/MM/YYYY</c> dates. Every template includes an Instructions tab, a dedicated Settings tab, locked formulas, and LibreOffice verification.",
              ),
              { c: (c) => <code className="rounded bg-white px-1.5 py-0.5 text-sm">{c}</code> },
            )}
          </p>
        </div>

        <ul className="flex flex-wrap gap-2 text-xs font-bold text-ink">
          <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-butter px-3 py-1">
            <FileSpreadsheet size={13} aria-hidden="true" /> {t("{count} Verified Workbooks", { count: all.length })}
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-mint px-3 py-1">
            <ShieldCheck size={13} aria-hidden="true" /> {t("No macros · Live Excel & Sheets formulas")}
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-white px-3 py-1">
            {t("₹ Lakh/Crore & DD/MM/YYYY ready")}
          </li>
        </ul>

        <div className="flex flex-wrap gap-2 pt-1">
          {groups.map((g) => (
            <a
              key={g.category}
              href={`#${g.category.toLowerCase()}`}
              className="inline-flex items-center rounded-full border-2 border-ink bg-white px-3.5 py-1 font-display text-sm font-bold text-ink shadow-chunky-sm transition-transform hover:-translate-y-0.5 hover:bg-butter"
            >
              {g.category} ({g.items.length})
            </a>
          ))}
        </div>
      </header>

      {groups.map((group) => (
        <section key={group.category} id={group.category.toLowerCase()} className="scroll-mt-20 space-y-5">
          <div className="space-y-1">
            <SectionHeading>{group.category}</SectionHeading>
            <p className="text-sm font-medium text-ink-soft">{group.summary}</p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {group.items.map((tpl) => (
              <article key={tpl.slug} className="kp-card kp-card-hover flex flex-col overflow-hidden">
                <Link href={templatePath(tpl.slug)} className="block border-b-2 border-ink bg-cream/60 p-3">
                  <Image
                    src={`/templates/${tpl.slug}.png`}
                    alt={t("{title} spreadsheet preview", { title: tpl.title })}
                    width={1871}
                    height={1323}
                    unoptimized
                    className="h-auto w-full rounded-lg border border-ink/20 bg-white object-contain"
                  />
                </Link>

                <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs font-bold">
                      <span className="rounded-full border-2 border-ink bg-butter px-2.5 py-0.5 text-ink">{tpl.category}</span>
                      <span className="font-mono text-ink-muted">{tpl.size} · .xlsx</span>
                    </div>
                    <h3 className="font-display text-xl font-extrabold tracking-tight text-ink">
                      <Link href={templatePath(tpl.slug)} className="hover:underline">
                        {tpl.title}
                      </Link>
                    </h3>
                    <p className="text-sm leading-relaxed text-ink-soft">{tpl.description}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pt-2">
                    <Link
                      href={templatePath(tpl.slug)}
                      className="inline-flex items-center gap-1.5 rounded-xl border-2 border-ink bg-violet px-4 py-2 font-display text-sm font-extrabold text-white shadow-chunky-sm transition-transform hover:-translate-y-0.5"
                    >
                      {t("Open Template")} <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                    <a
                      href={`/templates/${tpl.slug}.xlsx`}
                      download
                      className="inline-flex items-center gap-1.5 rounded-xl border-2 border-ink bg-white px-3.5 py-2 font-display text-sm font-extrabold text-ink shadow-chunky-sm transition-transform hover:-translate-y-0.5 hover:bg-butter"
                    >
                      <Download size={14} aria-hidden="true" /> .xlsx
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}

      <section className="space-y-4 border-t-2 border-ink pt-8">
        <SectionHeading>{t("Related Browser Tools")}</SectionHeading>
        <div className="flex flex-wrap gap-2.5">
          <TagChip label={t("GST Invoice Generator")} href="/invoice-generator" />
          <TagChip label={t("GST Calculator")} href="/gst-calculator" />
          <TagChip label={t("EMI Calculator")} href="/emi-calculator" />
          <TagChip label={t("All Tools")} href="/tools" />
        </div>
      </section>
    </div>
  );
}
