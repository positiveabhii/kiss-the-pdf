import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, CheckCircle2, Download, ExternalLink, FileSpreadsheet, ShieldCheck } from "lucide-react";

import { Breadcrumbs, FaqList, SectionHeading, TagChip } from "@/components/article/article-parts";
import { Steps } from "@/components/article/prose";
import { JsonLd } from "@/components/seo/json-ld";
import { siteConfig } from "@/config/site";
import { baseOpenGraph } from "@/lib/og";
import { authorRef, publisherRef } from "@/lib/schema";
import { getAllTemplates, getTemplate, googleSheetCopyUrl, templatePath } from "@/lib/templates";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllTemplates().map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const t = getTemplate(slug);
  if (!t) return {};

  const fullTitle = `${t.seoTitle} — ${siteConfig.name}`;
  const canonical = `${siteConfig.url}${templatePath(t.slug)}`;
  const previewImage = `${siteConfig.url}/templates/${t.slug}.png`;

  return {
    title: { absolute: fullTitle },
    description: t.description,
    keywords: t.keywords,
    alternates: { canonical },
    openGraph: {
      ...baseOpenGraph,
      title: fullTitle,
      description: t.description,
      url: canonical,
      images: [
        {
          url: previewImage,
          width: 1871,
          height: 1323,
          alt: `${t.title} spreadsheet preview`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: t.description,
      images: [previewImage],
    },
  };
}

export default async function TemplateDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = getTemplate(slug);
  if (!t) notFound();

  const url = `${siteConfig.url}${templatePath(t.slug)}`;
  const xlsxUrl = `${siteConfig.url}/templates/${t.slug}.xlsx`;
  const previewUrl = `${siteConfig.url}/templates/${t.slug}.png`;
  const sheetCopyUrl = googleSheetCopyUrl(t.google_sheet_id);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: t.title,
      description: t.description,
      url,
      downloadUrl: xlsxUrl,
      screenshot: previewUrl,
      applicationCategory: "SpreadsheetApplication",
      operatingSystem: "Microsoft Excel, Google Sheets, LibreOffice Calc",
      fileFormat: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      softwareVersion: "1.0",
      dateModified: t.updated,
      isAccessibleForFree: true,
      author: authorRef(),
      publisher: publisherRef(),
      inLanguage: "en",
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: t.faqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
        { "@type": "ListItem", position: 2, name: "Templates", item: `${siteConfig.url}/templates` },
        { "@type": "ListItem", position: 3, name: t.title, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: `How to use ${t.title}`,
      description: t.description,
      step: t.steps.map((text, idx) => ({
        "@type": "HowToStep",
        position: idx + 1,
        name: `Step ${idx + 1}`,
        text,
        url,
      })),
    },
  ];

  const siblings = getAllTemplates().filter((other) => other.slug !== t.slug);

  return (
    <div className="mx-auto max-w-4xl space-y-12 py-4">
      <JsonLd data={jsonLd} />

      <header className="space-y-4">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Spreadsheet Templates", href: "/templates" },
            { label: t.title },
          ]}
        />

        <div className="space-y-3">
          <h1 className="font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-ink sm:text-5xl">
            {t.title}
          </h1>
          <p className="text-lg leading-relaxed text-ink-soft">{t.description}</p>
        </div>

        <ul className="flex flex-wrap gap-2 text-xs font-bold text-ink">
          <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-butter px-3 py-1">
            <FileSpreadsheet size={13} aria-hidden="true" /> {t.category}
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-mint px-3 py-1">
            <CheckCircle2 size={13} aria-hidden="true" /> LibreOffice &amp; Sheets verified
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-white px-3 py-1">
            <ShieldCheck size={13} aria-hidden="true" /> No macros · {t.size} (.xlsx)
          </li>
        </ul>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a
            href={`/templates/${t.slug}.xlsx`}
            download
            className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-violet px-5 py-3 font-display text-base font-extrabold text-white shadow-chunky transition-transform hover:-translate-x-px hover:-translate-y-px"
          >
            <Download size={18} aria-hidden="true" /> Download .xlsx ({t.size})
          </a>

          {sheetCopyUrl ? (
            <a
              href={sheetCopyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-butter px-5 py-3 font-display text-base font-extrabold text-ink shadow-chunky transition-transform hover:-translate-x-px hover:-translate-y-px"
            >
              <ExternalLink size={17} aria-hidden="true" /> Open in Google Sheets
            </a>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-xl border-2 border-dashed border-ink bg-white px-4 py-3 text-sm font-bold text-ink-soft">
              Open in Google Sheets: Download, then upload to Google Drive and open with Sheets
            </span>
          )}
        </div>
      </header>

      {t.hasDisclaimer && (
        <aside className="rounded-2xl border-2 border-ink bg-butter-soft px-6 py-4 shadow-chunky-sm">
          <p className="flex items-start gap-2.5 text-sm font-semibold leading-relaxed text-ink">
            <AlertTriangle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>
              <strong>Estimates &amp; compliance notice:</strong> {t.disclaimerText || "Estimates only — verify rates, slabs, and rules with an official source or professional."}
            </span>
          </p>
        </aside>
      )}

      <section aria-label="Spreadsheet preview" className="kp-card space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-ink-muted">
          <span>
            Tabs included: <strong className="text-ink">Instructions</strong> · <strong className="text-ink">{t.primarySheet}</strong> ·{" "}
            <strong className="text-ink">Settings</strong>
          </span>
          <span>Light yellow = Inputs · Grey = Locked formulas</span>
        </div>
        <Image
          src={`/templates/${t.slug}.png`}
          alt={`${t.title} preview rendered in LibreOffice Calc`}
          width={1871}
          height={1323}
          unoptimized
          priority
          className="h-auto w-full rounded-xl border-2 border-ink bg-white object-contain"
        />
      </section>

      <section id="how-to-use" className="scroll-mt-20 space-y-4">
        <SectionHeading>How to use this template</SectionHeading>
        <Steps
          items={t.steps.map((text, idx) => ({
            title: `Step ${idx + 1}`,
            text,
          }))}
        />
      </section>

      <FaqList faqs={t.faqs} />

      <section className="space-y-4 border-t-2 border-ink pt-8">
        <SectionHeading>Related Tools &amp; More Templates</SectionHeading>
        <div className="flex flex-wrap gap-2.5">
          {t.relatedTools.map((rt) => (
            <TagChip key={rt.href} label={rt.label} href={rt.href} />
          ))}
          <TagChip label="All Spreadsheet Templates" href="/templates" />
          {siblings.slice(0, 3).map((s) => (
            <TagChip key={s.slug} label={s.title.replace(" Spreadsheet Template", "")} href={templatePath(s.slug)} />
          ))}
        </div>
        <p className="text-xs font-medium text-ink-muted">
          Updated <time dateTime={t.updated}>{t.updated}</time> · Need online tools instead?{" "}
          <Link href="/tools" className="font-bold text-ink underline">
            Browse all browser tools
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
