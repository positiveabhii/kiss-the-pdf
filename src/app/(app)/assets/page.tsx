import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Download, FileSpreadsheet, FolderArchive, Layers, ShieldCheck, Sparkles, Type } from "lucide-react";

import { Breadcrumbs, SectionHeading, TagChip } from "@/components/article/article-parts";
import { JsonLd } from "@/components/seo/json-ld";
import { siteConfig } from "@/config/site";
import { useCases, casePath } from "@/content/use-cases";
import { PROMPTS } from "@/features/tools/prompts/prompt-library-data";
import { baseOpenGraph } from "@/lib/og";
import { authorRef, publisherRef } from "@/lib/schema";
import { getAllTemplates, templatePath } from "@/lib/templates";

const TITLE = "Free Excel Templates, Fonts & Assets — KissThePDF";
const DESCRIPTION =
  "Browse all free downloadable KissThePDF assets: Excel & Google Sheets templates, open-source fonts, prompt packs, and PDF generators.";
const CANONICAL = `${siteConfig.url}/assets`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "free downloadable assets kissthepdf",
    "excel templates free download india",
    "google sheets templates free",
    "free open source fonts download",
    "claude prompt library free",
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

const ASSET_COLLECTIONS = [
  {
    title: "Free Open-Source Fonts",
    badge: "OFL · .ttf & .woff",
    description: "Download commercial-friendly OFL font families, find free alternatives to paid typefaces, and test pairings.",
    href: "/free-fonts",
    cta: "Browse Fonts",
    bg: "bg-lilac-soft",
    links: [
      { label: "Free Font Library", href: "/free-fonts" },
      { label: "Premium Font Alternatives", href: "/premium-font-alternatives" },
      { label: "Font Pairing Tool", href: "/font-pairing" },
      { label: "TTF to WOFF Converter", href: "/ttf-to-woff" },
    ],
  },
  {
    title: "Curated AI Prompt Packs",
    badge: `${PROMPTS.length} Prompts`,
    description: "Copy-ready system & task prompts for Claude, ChatGPT, and coding workflows — zero paywalls or sign-up.",
    href: "/tools/prompts",
    cta: "Open Prompts",
    bg: "bg-sky-soft",
    links: [
      { label: "Claude Prompt Library", href: "/claude-prompts" },
      { label: "All Prompt Packs", href: "/tools/prompts" },
      { label: "AI Tools (BYOK)", href: "/ai-tools" },
    ],
  },
  {
    title: "Invoice, Resume & Business Docs",
    badge: "Instant PDF Export",
    description: "Generate GST invoices, quotations, purchase orders, payment receipts, expense reports, and ATS resumes in-browser.",
    href: "/tools/business",
    cta: "Open Business Tools",
    bg: "bg-butter-soft",
    links: [
      { label: "GST Invoice Generator", href: "/invoice-generator" },
      { label: "Quotation Generator", href: "/quotation-generator" },
      { label: "Purchase Order Generator", href: "/purchase-order-generator" },
      { label: "Resume Maker", href: "/resume-maker" },
    ],
  },
  {
    title: "Exam & Govt ID Upload Presets",
    badge: `${useCases.length} Official Specs`,
    description: "Pre-configured KB size & DPI presets matching UPSC, SSC, NTA JEE/NEET, Aadhaar, PAN, and Passport portals.",
    href: casePath(),
    cta: "Explore Exam Presets",
    bg: "bg-mint",
    links: [
      { label: "All Govt & Exam Presets", href: casePath() },
      { label: "Compress PDF to 100 KB", href: "/compress-pdf-to-100kb" },
      { label: "Passport Photo Maker", href: "/passport-photo-maker" },
    ],
  },
] as const;

export default function AssetsHubPage() {
  const templates = getAllTemplates();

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
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
        { "@type": "ListItem", position: 2, name: "Free Assets", item: CANONICAL },
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-12 py-4">
      <JsonLd data={jsonLd} />

      <header className="space-y-4">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Free Assets" }]} />

        <div className="space-y-3">
          <h1 className="font-display text-4xl font-extrabold leading-[1.04] tracking-tight text-ink sm:text-5xl">
            All Free Templates, Fonts &amp; Downloadable Assets
          </h1>
          <p className="max-w-3xl text-lg leading-relaxed text-ink-soft">
            Every downloadable asset collection on KissThePDF in one place — Indian Excel &amp; Google Sheets templates, open-source font families, AI prompt packs, business doc builders, and official exam presets.
          </p>
        </div>

        <ul className="flex flex-wrap gap-2 text-xs font-bold text-ink">
          <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-butter px-3 py-1">
            <FileSpreadsheet size={13} aria-hidden="true" /> {templates.length} Excel &amp; Sheets Templates
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-lilac-soft px-3 py-1">
            <Type size={13} aria-hidden="true" /> Free Commercial Fonts
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-sky-soft px-3 py-1">
            <Sparkles size={13} aria-hidden="true" /> {PROMPTS.length} AI Prompts
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-mint px-3 py-1">
            <ShieldCheck size={13} aria-hidden="true" /> 100% Free · No sign-up
          </li>
        </ul>
      </header>

      <section id="spreadsheets" className="scroll-mt-20 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <SectionHeading>Excel &amp; Google Sheets Templates (.xlsx)</SectionHeading>
            <p className="text-sm font-medium text-ink-soft">
              Live-formula workbooks with Indian Rupee (₹) lakh/crore formatting, DD/MM/YYYY dates, dropdowns, and LibreOffice verification.
            </p>
          </div>
          <Link
            href={templatePath()}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-ink bg-butter px-4 py-2 font-display text-sm font-extrabold text-ink shadow-chunky-sm transition-transform hover:-translate-y-0.5"
          >
            Open Templates Hub <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((t) => (
            <article key={t.slug} className="kp-card kp-card-hover flex flex-col overflow-hidden">
              <Link href={templatePath(t.slug)} className="block border-b-2 border-ink bg-cream/60 p-2.5">
                <Image
                  src={`/templates/${t.slug}.png`}
                  alt={`${t.title} preview`}
                  width={1871}
                  height={1323}
                  unoptimized
                  className="h-auto w-full rounded-lg border border-ink/20 bg-white object-contain"
                />
              </Link>
              <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="rounded-full border-2 border-ink bg-butter px-2 py-0.5 text-ink">{t.category}</span>
                    <span className="font-mono text-ink-muted">{t.size}</span>
                  </div>
                  <h3 className="font-display text-lg font-extrabold tracking-tight text-ink">
                    <Link href={templatePath(t.slug)} className="hover:underline">
                      {t.title}
                    </Link>
                  </h3>
                  <p className="text-xs leading-relaxed text-ink-soft">{t.description}</p>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Link
                    href={templatePath(t.slug)}
                    className="inline-flex items-center gap-1 rounded-xl border-2 border-ink bg-violet px-3 py-1.5 font-display text-xs font-extrabold text-white shadow-chunky-sm hover:-translate-y-0.5"
                  >
                    Details <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                  <a
                    href={`/templates/${t.slug}.xlsx`}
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
          <SectionHeading>Fonts, Prompts, Document Generators &amp; Exam Presets</SectionHeading>
          <p className="text-sm font-medium text-ink-soft">
            More downloadable resource libraries and ready-to-export generators across KissThePDF.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {ASSET_COLLECTIONS.map((col) => (
            <article key={col.title} className="kp-card flex flex-col overflow-hidden">
              <div className={`flex items-center justify-between gap-3 border-b-2 border-ink px-5 py-3.5 ${col.bg}`}>
                <h3 className="flex items-center gap-2 font-display text-lg font-extrabold tracking-tight text-ink">
                  <Layers size={17} aria-hidden="true" /> {col.title}
                </h3>
                <span className="rounded-full border-2 border-ink bg-white px-2.5 py-0.5 font-mono text-[11px] font-bold text-ink">
                  {col.badge}
                </span>
              </div>
              <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                <p className="text-sm leading-relaxed text-ink-soft">{col.description}</p>
                <div className="flex flex-wrap gap-2">
                  {col.links.map((lk) => (
                    <TagChip key={lk.href} label={lk.label} href={lk.href} />
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-4 border-t-2 border-ink pt-8">
        <SectionHeading>Quick Navigation</SectionHeading>
        <div className="flex flex-wrap gap-2.5">
          <TagChip label="All Spreadsheet Templates" href="/templates" />
          <TagChip label="All Browser Tools" href="/tools" />
          <TagChip label="Free Fonts" href="/free-fonts" />
          <TagChip label="Open Source (MIT)" href="/open-source" />
        </div>
      </section>
    </div>
  );
}
