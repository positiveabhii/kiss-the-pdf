import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/i18n/link";
import { notFound } from "next/navigation";
import { AlertTriangle, CheckCircle2, Download, ExternalLink, FileSpreadsheet, ShieldCheck } from "lucide-react";

import { Breadcrumbs, FaqList, SectionHeading, TagChip } from "@/components/article/article-parts";
import { Steps } from "@/components/article/prose";
import { JsonLd } from "@/components/seo/json-ld";
import { siteConfig } from "@/config/site";
import { baseOpenGraph } from "@/lib/og";
import { authorRef, publisherRef } from "@/lib/schema";
import { getAllTemplates, getTemplate, googleSheetCopyUrl, templatePath } from "@/lib/templates";
import { getLocale, getT } from "@/i18n/server";
import { DEFAULT_LOCALE, localizePath } from "@/i18n/locales";
import { rich } from "@/i18n/rich";

export const dynamicParams = true;

/** English is prebuilt; other languages (English workbook, translated chrome) render on first visit. Unknown slugs 404 in the page. */
export async function generateStaticParams({ params }: { params: { lang: string } }) {
  // The language comes from the parent [lang] params; root params aren't readable here.
  // Every language must return at least one entry: if any returns [], Next skips prerendering
  // the whole route, English included.
  if (params.lang !== DEFAULT_LOCALE) return getAllTemplates().slice(0, 1).map((tpl) => ({ slug: tpl.slug }));
  return getAllTemplates().map((tpl) => ({ slug: tpl.slug }));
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
  const tpl = getTemplate(slug);
  if (!tpl) notFound();
  const locale = await getLocale();
  const t = await getT(locale);

  const url = `${siteConfig.url}${templatePath(tpl.slug)}`;
  const xlsxUrl = `${siteConfig.url}/templates/${tpl.slug}.xlsx`;
  const previewUrl = `${siteConfig.url}/templates/${tpl.slug}.png`;
  const sheetCopyUrl = googleSheetCopyUrl(tpl.google_sheet_id);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: tpl.title,
      description: tpl.description,
      url,
      downloadUrl: xlsxUrl,
      screenshot: previewUrl,
      applicationCategory: "SpreadsheetApplication",
      operatingSystem: "Microsoft Excel, Google Sheets, LibreOffice Calc",
      fileFormat: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      softwareVersion: "1.0",
      dateModified: tpl.updated,
      isAccessibleForFree: true,
      author: authorRef(),
      publisher: publisherRef(),
      inLanguage: "en",
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: tpl.faqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t("Home"), item: `${siteConfig.url}${locale === DEFAULT_LOCALE ? "" : localizePath("/", locale)}` },
        { "@type": "ListItem", position: 2, name: t("Templates"), item: `${siteConfig.url}/templates` },
        { "@type": "ListItem", position: 3, name: tpl.title, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: t("How to use {name}", { name: tpl.title }),
      description: tpl.description,
      step: tpl.steps.map((text, idx) => ({
        "@type": "HowToStep",
        position: idx + 1,
        name: t("Step {n}", { n: idx + 1 }),
        text,
        url,
      })),
    },
  ];

  const siblings = getAllTemplates().filter((other) => other.slug !== tpl.slug);

  return (
    <div className="mx-auto max-w-4xl space-y-12 py-4">
      <JsonLd data={jsonLd} />

      <header className="space-y-4">
        <Breadcrumbs
          items={[
            { label: t("Home"), href: "/" },
            { label: t("Spreadsheet Templates"), href: "/templates" },
            { label: tpl.title },
          ]}
        />

        <div className="space-y-3">
          <h1 className="font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-ink sm:text-5xl">
            {tpl.title}
          </h1>
          <p className="text-lg leading-relaxed text-ink-soft">{tpl.description}</p>
        </div>

        <ul className="flex flex-wrap gap-2 text-xs font-bold text-ink">
          <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-butter px-3 py-1">
            <FileSpreadsheet size={13} aria-hidden="true" /> {tpl.category}
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-mint px-3 py-1">
            <CheckCircle2 size={13} aria-hidden="true" /> {t("LibreOffice & Sheets verified")}
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-white px-3 py-1">
            <ShieldCheck size={13} aria-hidden="true" /> {t("No macros · {size} (.xlsx)", { size: tpl.size })}
          </li>
        </ul>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a
            href={`/templates/${tpl.slug}.xlsx`}
            download
            className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-violet px-5 py-3 font-display text-base font-extrabold text-white shadow-chunky transition-transform hover:-translate-x-px hover:-translate-y-px"
          >
            <Download size={18} aria-hidden="true" /> {t("Download .xlsx ({size})", { size: tpl.size })}
          </a>

          {sheetCopyUrl ? (
            <a
              href={sheetCopyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-butter px-5 py-3 font-display text-base font-extrabold text-ink shadow-chunky transition-transform hover:-translate-x-px hover:-translate-y-px"
            >
              <ExternalLink size={17} aria-hidden="true" /> {t("Open in Google Sheets")}
            </a>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-xl border-2 border-dashed border-ink bg-white px-4 py-3 text-sm font-bold text-ink-soft">
              {t("Open in Google Sheets: Download, then upload to Google Drive and open with Sheets")}
            </span>
          )}
        </div>
      </header>

      {tpl.hasDisclaimer && (
        <aside className="rounded-2xl border-2 border-ink bg-butter-soft px-6 py-4 shadow-chunky-sm">
          <p className="flex items-start gap-2.5 text-sm font-semibold leading-relaxed text-ink">
            <AlertTriangle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>
              <strong>{t("Estimates & compliance notice:")}</strong>{" "}
              {tpl.disclaimerText || t("Estimates only — verify rates, slabs, and rules with an official source or professional.")}
            </span>
          </p>
        </aside>
      )}

      <section aria-label={t("Spreadsheet preview")} className="kp-card space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-ink-muted">
          <span>
            {rich(t("Tabs included: <b>Instructions</b> · <b>{sheet}</b> · <b>Settings</b>", { sheet: tpl.primarySheet }), {
              b: (c) => <strong className="text-ink">{c}</strong>,
            })}
          </span>
          <span>{t("Light yellow = Inputs · Grey = Locked formulas")}</span>
        </div>
        <Image
          src={`/templates/${tpl.slug}.png`}
          alt={t("{title} preview rendered in LibreOffice Calc", { title: tpl.title })}
          width={1871}
          height={1323}
          unoptimized
          priority
          className="h-auto w-full rounded-xl border-2 border-ink bg-white object-contain"
        />
      </section>

      <section id="how-to-use" className="scroll-mt-20 space-y-4">
        <SectionHeading>{t("How to use this template")}</SectionHeading>
        <Steps
          items={tpl.steps.map((text, idx) => ({
            title: t("Step {n}", { n: idx + 1 }),
            text,
          }))}
        />
      </section>

      <FaqList faqs={tpl.faqs} />

      <section className="space-y-4 border-t-2 border-ink pt-8">
        <SectionHeading>{t("Related Tools & More Templates")}</SectionHeading>
        <div className="flex flex-wrap gap-2.5">
          {tpl.relatedTools.map((rt) => (
            <TagChip key={rt.href} label={rt.label} href={rt.href} />
          ))}
          <TagChip label={t("All Spreadsheet Templates")} href="/templates" />
          {siblings.slice(0, 3).map((s) => (
            <TagChip key={s.slug} label={s.title.replace(" Spreadsheet Template", "")} href={templatePath(s.slug)} />
          ))}
        </div>
        <p className="text-xs font-medium text-ink-muted">
          {rich(t("Updated <d>{date}</d> · Need online tools instead? <a>Browse all browser tools</a>.", { date: tpl.updated }), {
            d: (c) => <time dateTime={tpl.updated}>{c}</time>,
            a: (c) => (
              <Link href="/tools" className="font-bold text-ink underline">
                {c}
              </Link>
            ),
          })}
        </p>
      </section>
    </div>
  );
}
