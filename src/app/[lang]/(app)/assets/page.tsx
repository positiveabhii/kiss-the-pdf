import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/i18n/link";
import { ArrowRight, Download, FileSpreadsheet, Layers, ShieldCheck, Sparkles, Type } from "lucide-react";

import { Breadcrumbs, SectionHeading, TagChip } from "@/components/article/article-parts";
import { JsonLd } from "@/components/seo/json-ld";
import { siteConfig } from "@/config/site";
import { useCases, casePath } from "@/content/use-cases";
import { PROMPTS } from "@/features/tools/prompts/prompt-library-data";
import { authorRef, publisherRef } from "@/lib/schema";
import { getAllTemplates, templatePath } from "@/lib/templates";
import { localizedMetadata } from "@/i18n/page-meta";
import { getLocale, getT } from "@/i18n/server";
import { DEFAULT_LOCALE, LOCALE_INFO, localizePath } from "@/i18n/locales";
import { msg } from "@/i18n/msg";

const TITLE = msg("Free Excel Templates, Fonts & Assets — KissThePDF");
const DESCRIPTION = msg(
  "Browse all free downloadable KissThePDF assets: Excel & Google Sheets templates, open-source fonts, prompt packs, and PDF generators.",
);
const CANONICAL = `${siteConfig.url}/assets`;

export function generateMetadata(): Promise<Metadata> {
  return localizedMetadata(
    {
      title: TITLE,
      absoluteTitle: true,
      description: DESCRIPTION,
      path: "/assets",
      keywords: [
        "free downloadable assets kissthepdf",
        "excel templates free download india",
        "google sheets templates free",
        "free open source fonts download",
        "claude prompt library free",
      ],
    },
    [H1, LEAD],
  );
}

const H1 = "All Free Templates, Fonts & Downloadable Assets";
const LEAD =
  "Every downloadable asset collection on KissThePDF in one place — Indian Excel & Google Sheets templates, open-source font families, AI prompt packs, business doc builders, and official exam presets.";

const ASSET_COLLECTIONS = [
  {
    title: msg("Free Open-Source Fonts"),
    badge: msg("OFL · .ttf & .woff"),
    description: msg("Download commercial-friendly OFL font families, find free alternatives to paid typefaces, and test pairings."),
    href: "/free-fonts",
    cta: msg("Browse Fonts"),
    bg: "bg-lilac-soft",
    links: [
      { label: msg("Free Font Library"), href: "/free-fonts" },
      { label: msg("Premium Font Alternatives"), href: "/premium-font-alternatives" },
      { label: msg("Font Pairing Tool"), href: "/font-pairing" },
      { label: msg("TTF to WOFF Converter"), href: "/ttf-to-woff" },
    ],
  },
  {
    title: msg("Curated AI Prompt Packs"),
    badge: msg("{count} Prompts"),
    count: PROMPTS.length,
    description: msg("Copy-ready system & task prompts for Claude, ChatGPT, and coding workflows — zero paywalls or sign-up."),
    href: "/tools/prompts",
    cta: msg("Open Prompts"),
    bg: "bg-sky-soft",
    links: [
      { label: msg("Claude Prompt Library"), href: "/claude-prompts" },
      { label: msg("All Prompt Packs"), href: "/tools/prompts" },
      { label: msg("AI Tools (BYOK)"), href: "/ai-tools" },
    ],
  },
  {
    title: msg("Invoice, Resume & Business Docs"),
    badge: msg("Instant PDF Export"),
    description: msg("Generate GST invoices, quotations, purchase orders, payment receipts, expense reports, and ATS resumes in-browser."),
    href: "/tools/business",
    cta: msg("Open Business Tools"),
    bg: "bg-butter-soft",
    links: [
      { label: msg("GST Invoice Generator"), href: "/invoice-generator" },
      { label: msg("Quotation Generator"), href: "/quotation-generator" },
      { label: msg("Purchase Order Generator"), href: "/purchase-order-generator" },
      { label: msg("Resume Maker"), href: "/resume-maker" },
    ],
  },
  {
    title: msg("Exam & Govt ID Upload Presets"),
    badge: msg("{count} Official Specs"),
    count: useCases.length,
    description: msg("Pre-configured KB size & DPI presets matching UPSC, SSC, NTA JEE/NEET, Aadhaar, PAN, and Passport portals."),
    href: casePath(),
    cta: msg("Explore Exam Presets"),
    bg: "bg-mint",
    links: [
      { label: msg("All Govt & Exam Presets"), href: casePath() },
      { label: msg("Compress PDF to 100 KB"), href: "/compress-pdf-to-100kb" },
      { label: msg("Passport Photo Maker"), href: "/passport-photo-maker" },
    ],
  },
] as const;

export default async function AssetsHubPage() {
  const locale = await getLocale();
  const t = await getT(locale);
  const templates = getAllTemplates();

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: t(TITLE),
      description: t(DESCRIPTION),
      url: CANONICAL,
      inLanguage: LOCALE_INFO[locale].tag,
      author: authorRef(),
      publisher: publisherRef(),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t("Home"), item: `${siteConfig.url}${locale === DEFAULT_LOCALE ? "" : localizePath("/", locale)}` },
        { "@type": "ListItem", position: 2, name: t("Free Assets"), item: CANONICAL },
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-12 py-4">
      <JsonLd data={jsonLd} />

      <header className="space-y-4">
        <Breadcrumbs items={[{ label: t("Home"), href: "/" }, { label: t("Free Assets") }]} />

        <div className="space-y-3">
          <h1 className="font-display text-4xl font-extrabold leading-[1.04] tracking-tight text-ink sm:text-5xl">
            {t(H1)}
          </h1>
          <p className="max-w-3xl text-lg leading-relaxed text-ink-soft">
            {t(LEAD)}
          </p>
        </div>

        <ul className="flex flex-wrap gap-2 text-xs font-bold text-ink">
          <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-butter px-3 py-1">
            <FileSpreadsheet size={13} aria-hidden="true" /> {t("{count} Excel & Sheets Templates", { count: templates.length })}
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-lilac-soft px-3 py-1">
            <Type size={13} aria-hidden="true" /> {t("Free Commercial Fonts")}
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-sky-soft px-3 py-1">
            <Sparkles size={13} aria-hidden="true" /> {t("{count} AI Prompts", { count: PROMPTS.length })}
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-mint px-3 py-1">
            <ShieldCheck size={13} aria-hidden="true" /> {t("100% Free · No sign-up")}
          </li>
        </ul>
      </header>

      <section id="spreadsheets" className="scroll-mt-20 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <SectionHeading>{t("Excel & Google Sheets Templates (.xlsx)")}</SectionHeading>
            <p className="text-sm font-medium text-ink-soft">
              {t("Live-formula workbooks with Indian Rupee (₹) lakh/crore formatting, DD/MM/YYYY dates, dropdowns, and LibreOffice verification.")}
            </p>
          </div>
          <Link
            href={templatePath()}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-ink bg-butter px-4 py-2 font-display text-sm font-extrabold text-ink shadow-chunky-sm transition-transform hover:-translate-y-0.5"
          >
            {t("Open Templates Hub")} <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((tpl) => (
            <article key={tpl.slug} className="kp-card kp-card-hover flex flex-col overflow-hidden">
              <Link href={templatePath(tpl.slug)} className="block border-b-2 border-ink bg-cream/60 p-2.5">
                <Image
                  src={`/templates/${tpl.slug}.png`}
                  alt={t("{title} preview", { title: tpl.title })}
                  width={1871}
                  height={1323}
                  unoptimized
                  className="h-auto w-full rounded-lg border border-ink/20 bg-white object-contain"
                />
              </Link>
              <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="rounded-full border-2 border-ink bg-butter px-2 py-0.5 text-ink">{tpl.category}</span>
                    <span className="font-mono text-ink-muted">{tpl.size}</span>
                  </div>
                  <h3 className="font-display text-lg font-extrabold tracking-tight text-ink">
                    <Link href={templatePath(tpl.slug)} className="hover:underline">
                      {tpl.title}
                    </Link>
                  </h3>
                  <p className="text-xs leading-relaxed text-ink-soft">{tpl.description}</p>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Link
                    href={templatePath(tpl.slug)}
                    className="inline-flex items-center gap-1 rounded-xl border-2 border-ink bg-violet px-3 py-1.5 font-display text-xs font-extrabold text-white shadow-chunky-sm hover:-translate-y-0.5"
                  >
                    {t("Details")} <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                  <a
                    href={`/templates/${tpl.slug}.xlsx`}
                    download
                    className="inline-flex items-center gap-1 rounded-xl border-2 border-ink bg-white px-3 py-1.5 font-display text-xs font-extrabold text-ink shadow-chunky-sm hover:bg-butter"
                  >
                    <Download size={13} aria-hidden="true" /> .xlsx
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="asset-collections" className="scroll-mt-20 space-y-5">
        <div className="space-y-1">
          <SectionHeading>{t("Fonts, Prompts, Document Generators & Exam Presets")}</SectionHeading>
          <p className="text-sm font-medium text-ink-soft">
            {t("More downloadable resource libraries and ready-to-export generators across KissThePDF.")}
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {ASSET_COLLECTIONS.map((col) => (
            <article key={col.title} className="kp-card flex flex-col overflow-hidden">
              <div className={`flex items-center justify-between gap-3 border-b-2 border-ink px-5 py-3.5 ${col.bg}`}>
                <h3 className="flex items-center gap-2 font-display text-lg font-extrabold tracking-tight text-ink">
                  <Layers size={17} aria-hidden="true" /> {t(col.title)}
                </h3>
                <span className="rounded-full border-2 border-ink bg-white px-2.5 py-0.5 font-mono text-[11px] font-bold text-ink">
                  {"count" in col ? t(col.badge, { count: col.count }) : t(col.badge)}
                </span>
              </div>
              <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                <p className="text-sm leading-relaxed text-ink-soft">{t(col.description)}</p>
                <div className="flex flex-wrap gap-2">
                  {col.links.map((lk) => (
                    <TagChip key={lk.href} label={t(lk.label)} href={lk.href} />
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-4 border-t-2 border-ink pt-8">
        <SectionHeading>{t("Quick Navigation")}</SectionHeading>
        <div className="flex flex-wrap gap-2.5">
          <TagChip label={t("All Spreadsheet Templates")} href="/templates" />
          <TagChip label={t("All Browser Tools")} href="/tools" />
          <TagChip label={t("Free Fonts")} href="/free-fonts" />
          <TagChip label={t("Open Source (MIT)")} href="/open-source" />
        </div>
      </section>
    </div>
  );
}
