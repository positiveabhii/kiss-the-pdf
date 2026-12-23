import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Download, FileSpreadsheet, ShieldCheck } from "lucide-react";

import { Breadcrumbs, SectionHeading, TagChip } from "@/components/article/article-parts";
import { JsonLd } from "@/components/seo/json-ld";
import { siteConfig } from "@/config/site";
import { baseOpenGraph } from "@/lib/og";
import { authorRef, publisherRef } from "@/lib/schema";
import { getAllTemplates, getTemplatesByCategory, templatePath } from "@/lib/templates";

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

export default function TemplatesHubPage() {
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
      hasPart: all.map((t) => ({
        "@type": "SoftwareApplication",
        name: t.title,
        description: t.description,
        url: `${siteConfig.url}${templatePath(t.slug)}`,
        applicationCategory: "SpreadsheetApplication",
        operatingSystem: "Microsoft Excel, Google Sheets, LibreOffice Calc",
        offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
        { "@type": "ListItem", position: 2, name: "Templates", item: CANONICAL },
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-12 py-4">
      <JsonLd data={jsonLd} />

      <header className="space-y-4">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Spreadsheet Templates" }]} />

        <div className="space-y-3">
          <h1 className="max-w-3xl text-balance font-display text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[40px]">
            Free Excel &amp; Google Sheets Templates
          </h1>
          <p className="max-w-2xl text-[16px] leading-relaxed text-ink-soft">
            Original, formula-driven <code className="rounded bg-white px-1.5 py-0.5 text-sm">.xlsx</code> workbooks formatted for Indian Rupees (₹) and{" "}
            <code className="rounded bg-white px-1.5 py-0.5 text-sm">DD/MM/YYYY</code> dates. Every template includes an Instructions tab, a dedicated Settings tab, locked formulas, and LibreOffice verification.
          </p>
        </div>

        <ul className="flex flex-wrap gap-2 text-xs font-bold text-ink">
          <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-butter px-3 py-1">
            <FileSpreadsheet size={13} aria-hidden="true" /> {all.length} Verified Workbooks
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-mint px-3 py-1">
            <ShieldCheck size={13} aria-hidden="true" /> No macros · Live Excel &amp; Sheets formulas
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-white px-3 py-1">
            ₹ Lakh/Crore &amp; DD/MM/YYYY ready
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
            {group.items.map((t) => (
              <article key={t.slug} className="kp-card kp-card-hover flex flex-col overflow-hidden">
                <Link href={templatePath(t.slug)} className="block border-b-2 border-ink bg-cream/60 p-3">
                  <Image
                    src={`/templates/${t.slug}.png`}
                    alt={`${t.title} spreadsheet preview`}
                    width={1871}
                    height={1323}
                    unoptimized
                    className="h-auto w-full rounded-lg border border-ink/20 bg-white object-contain"
                  />
                </Link>

                <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs font-bold">
                      <span className="rounded-full border-2 border-ink bg-butter px-2.5 py-0.5 text-ink">{t.category}</span>
                      <span className="font-mono text-ink-muted">{t.size} · .xlsx</span>
                    </div>
                    <h3 className="font-display text-xl font-extrabold tracking-tight text-ink">
                      <Link href={templatePath(t.slug)} className="hover:underline">
                        {t.title}
                      </Link>
                    </h3>
                    <p className="text-sm leading-relaxed text-ink-soft">{t.description}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pt-2">
                    <Link
                      href={templatePath(t.slug)}
                      className="inline-flex items-center gap-1.5 rounded-xl border-2 border-ink bg-violet px-4 py-2 font-display text-sm font-extrabold text-white shadow-chunky-sm transition-transform hover:-translate-y-0.5"
                    >
                      Open Template <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                    <a
                      href={`/templates/${t.slug}.xlsx`}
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
        <SectionHeading>Related Browser Tools</SectionHeading>
        <div className="flex flex-wrap gap-2.5">
          <TagChip label="GST Invoice Generator" href="/invoice-generator" />
          <TagChip label="GST Calculator" href="/gst-calculator" />
          <TagChip label="EMI Calculator" href="/emi-calculator" />
          <TagChip label="All Tools" href="/tools" />
        </div>
      </section>
    </div>
  );
}
