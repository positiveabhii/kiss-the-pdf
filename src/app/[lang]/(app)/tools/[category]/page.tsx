import type { Metadata } from "next";
import Link from "@/i18n/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { tools } from "@/config/tools";
import { toolVariants } from "@/config/tool-variants";
import { jsonLd as serializeJsonLd } from "@/lib/json-ld";
import { siteConfig } from "@/config/site";
import { CATEGORY_DETAILS } from "@/config/docs";
import { categoryStyle } from "@/config/category-style";
import { CATEGORIES, categoryFromSlug, categoryHref, categorySlug, isPdfCategory } from "@/config/categories";
import { FEATURED, FeaturedCard } from "@/components/home/home-sections";
import { ToolIcon } from "@/components/layout/tool-icon";
import { cn } from "@/lib/utils";
import type { ToolCategory } from "@/types";
import { pickDescription } from "@/lib/seo";
import { localizedMetadata } from "@/i18n/page-meta";
import { getLocale, getT } from "@/i18n/server";
import { DEFAULT_LOCALE, localizePath } from "@/i18n/locales";
import { applyToolTranslation, loadToolTranslations } from "@/i18n/tool-content";
import { CATEGORY_SEO } from "@/config/seo/pages";
import { categoryH1, categoryHeading } from "@/config/category-copy";
import { publisherRef } from "@/lib/schema";
import { FONTS } from "@/features/tools/fonts/catalog";
import { PROMPTS } from "@/features/tools/prompts/prompt-library-data";
import { PromptGallery } from "@/features/tools/prompts/PromptGallery";
import { NEW_TAB } from "@/lib/new-tab";

interface Props {
  params: Promise<{ category: string }>;
}

// Only the known categories exist; anything else under /tools/ is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORIES.map((category) => ({ category: categorySlug(category) }));
}

const toolsIn = (category: ToolCategory) => tools.filter((tool) => tool.category === category);
/** The hub's name: its heading, with "PDF tools" / "tools" added when the heading doesn't already say it. */
const hubName = (category: ToolCategory, name: string) =>
  /\b(tools|pdfs)\b/i.test(name) ? name : isPdfCategory(category) && !/\bpdf\b/i.test(name) ? `${name} PDF tools` : `${name} tools`;

/** Hub → preset pages: every variant built on a tool in this category so none are orphaned from the category hub. */
function presetsIn(category: ToolCategory) {
  const ids = new Set(toolsIn(category).map((tool) => tool.id));
  return toolVariants.filter((v) => ids.has(v.baseToolId));
}

const heading = (category: ToolCategory) => categoryHeading(category);
/** The heading in running text: lower case, but "PDF" and "PDFs" keep their capitals. */
const inline = (category: ToolCategory) =>
  heading(category)
    .toLowerCase()
    .replace(/\bpdfs?\b/g, (m) => (m === "pdfs" ? "PDFs" : "PDF"));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = categoryFromSlug((await params).category);
  if (!category) return { title: { absolute: `Page Not Found (404) | ${siteConfig.name}` } };

  const details = CATEGORY_DETAILS[categorySlug(category)];
  // Hand-written copy per category; a new category falls back to a generated line until it gets its own.
  const copy = CATEGORY_SEO[categorySlug(category)] ?? {
    title: `Free ${details.name} Tools Online`,
    description: pickDescription([
      `${details.description} Free tools that run in your browser, with no upload, no sign-up and no watermark.`,
      `${details.description} Free tools that run in your browser: no upload, no sign-up.`,
      `${details.description} Free, in your browser, no sign-up.`,
    ]),
  };
  // Title and description go through the interface catalogs; the hub is listed in every language that translates them and its H1.
  return localizedMetadata({
    ...copy,
    path: categoryHref(category),
    keywords: [...new Set([hubName(category, details.name).toLowerCase(), ...toolsIn(category).flatMap((tool) => tool.keywords?.slice(0, 2) ?? [])])].slice(0, 20),
  }, [categoryH1(category), details.description]);
}

export default async function CategoryPage({ params }: Props) {
  const category = categoryFromSlug((await params).category);
  if (!category) notFound();

  const locale = await getLocale();
  const t = await getT(locale);
  const english = locale === DEFAULT_LOCALE;
  const trs = await loadToolTranslations(locale);
  const slug = categorySlug(category);
  const details = CATEGORY_DETAILS[slug];
  const style = categoryStyle(category);
  const list = toolsIn(category).map((tool) => (english ? tool : applyToolTranslation(tool, trs[tool.id])));
  const title = (c: ToolCategory) => t(heading(c));
  /** The heading inside a sentence: lower-cased in English, as translated elsewhere. */
  const inText = english ? inline(category) : title(category);
  const inTextShort = english ? inline(category).replace(/ tools$/, "") : title(category);
  const featured = (FEATURED[category] ?? []).map((id) => list.find((tool) => tool.id === id)).filter((tool) => !!tool);
  const index = CATEGORIES.indexOf(category);
  const number = (n: number) => String(n).padStart(2, "0");
  const presets = presetsIn(category);

  const url = `${siteConfig.url}${localizePath(categoryHref(category), locale)}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": url,
        url,
        name: english ? hubName(category, heading(category)) : title(category),
        description: t(details.description),
        isPartOf: { "@type": "WebSite", name: siteConfig.name, url: siteConfig.url },
        publisher: publisherRef(),
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: list.length,
          itemListElement: list.map((tool, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: tool.name,
            description: tool.description,
            url: `${siteConfig.url}${localizePath(tool.href, locale)}`,
          })),
        },
      },
      ...(details.faqs?.length
        ? [
            {
              "@type": "FAQPage",
              mainEntity: details.faqs.map((f) => ({ "@type": "Question", name: t(f.question), acceptedAnswer: { "@type": "Answer", text: t(f.answer) } })),
            },
          ]
        : []),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: t("Home"), item: `${siteConfig.url}${english ? "" : localizePath("/", locale)}` },
          { "@type": "ListItem", position: 2, name: t("Tools"), item: `${siteConfig.url}${localizePath("/tools", locale)}` },
          { "@type": "ListItem", position: 3, name: title(category), item: url },
        ],
      },
    ],
  };

  return (
    <div className="space-y-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <nav aria-label={t("Breadcrumb")} className="flex items-center gap-3 font-mono text-[12px] font-bold uppercase tracking-[0.14em] text-ink">
        <Link href="/tools" className="flex items-center gap-1.5 hover:text-violet">
          <ArrowLeft size={14} aria-hidden="true" /> {t("All tools")}
        </Link>
        <span className="h-4 w-0.5 bg-ink" aria-hidden="true" />
        <span className="text-ink-muted">
          {number(index + 1)} / {number(CATEGORIES.length)} · {title(category)}
        </span>
      </nav>

      <header className={cn("relative overflow-hidden rounded-2xl border-2 border-ink p-5 shadow-chunky sm:p-8", style.band)}>
        <div className={cn("pointer-events-none absolute inset-0", "kp-dot-grid")} aria-hidden="true" />
        <div className="relative">
          <h1 className="max-w-3xl text-balance font-display text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-[40px]">{t(categoryH1(category))}</h1>
          <p className={cn("mt-3 max-w-2xl text-[16px] font-medium leading-snug", "text-ink")}>{t(details.description)}</p>
          <p className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[12px] font-bold uppercase tracking-[0.14em]">
            <span className={cn("rounded-lg px-3 py-2", "bg-ink text-white")}>{category === "Prompts" ? t("{count} prompts", { count: PROMPTS.length }) : t("{count} tools", { count: list.length })}</span>
            <span className="flex items-center gap-2">
              <span className={cn("h-2.5 w-2.5 rounded-full border-2 bg-mint", "border-ink")} aria-hidden="true" />
              {t("Everything runs in your browser")}
            </span>
          </p>
        </div>
      </header>

      {category === "Fonts" && (
        <Link href="/free-fonts" className="kp-card kp-card-hover group flex flex-wrap items-center justify-between gap-3 bg-plum-soft p-5 sm:p-6">
          <span>
            <span className="block font-display text-xl font-extrabold tracking-tight text-ink">{t("Looking for free fonts to download?")}</span>
            <span className="mt-1 block text-sm leading-relaxed text-ink-soft">
              {t("The Free Fonts library has {count} open-licensed families you can preview and use commercially.", { count: FONTS.length })}
            </span>
          </span>
          <span className="kp-btn-ink shrink-0 !px-4 !py-2 text-sm">
            {t("Browse free fonts")} <ArrowRight size={15} aria-hidden="true" />
          </span>
        </Link>
      )}

      {category === "Prompts" && (
        <Link href="/claude-prompts" className="kp-card kp-card-hover group flex flex-wrap items-center justify-between gap-3 bg-lilac p-5 sm:p-6">
          <span>
            <span className="block font-display text-xl font-extrabold tracking-tight text-ink">{t("Want to fill in a prompt and copy it?")}</span>
            <span className="mt-1 block text-sm leading-relaxed text-ink-soft">
              {t("This page lists the prompts by area. The Claude Prompt Library lets you search them, fill in the blanks and copy the finished prompt or open it in Claude.")}
            </span>
          </span>
          <span className="kp-btn-ink shrink-0 !px-4 !py-2 text-sm">
            {t("Open the Claude Prompt Library")} <ArrowRight size={15} aria-hidden="true" />
          </span>
        </Link>
      )}

      {featured.length > 0 && (
        <section aria-labelledby="featured">
          <SectionTitle id="featured">{t("Featured")}</SectionTitle>
          <div className="grid gap-4 md:grid-cols-3">
            {featured.map((tool) => (
              <FeaturedCard key={tool.id} tool={tool} />
            ))}
          </div>
        </section>
      )}

      {/* The prompt category shows the prompts themselves; each card opens with copy buttons. */}
      {category === "Prompts" && (
        <section aria-labelledby="all-prompts">
          <SectionTitle id="all-prompts">{t("All {count} Claude prompts", { count: PROMPTS.length })}</SectionTitle>
          <PromptGallery />
        </section>
      )}

      {category !== "Prompts" && (
      <section aria-labelledby="all-tools">
        <SectionTitle id="all-tools">
          {english
            ? `All ${list.length} ${heading(category).replace(/ tools$/i, "").toLowerCase()} tools`
            : t("All {count} tools in {category}", { count: list.length, category: title(category) })}
        </SectionTitle>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((tool) => (
            <li key={tool.id}>
              <Link href={tool.href} {...NEW_TAB} className="kp-card kp-card-hover group flex h-full items-start gap-3 p-4">
                <span className={cn("kp-tile h-10 w-10 shrink-0", style.tile)}>
                  <ToolIcon name={tool.icon} size={17} strokeWidth={2.2} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-display text-[15.5px] font-extrabold tracking-tight text-ink">{tool.name}</span>
                    <ArrowRight size={15} className="shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden="true" />
                  </span>
                  <span className="mt-1 block text-[13px] leading-relaxed text-ink-soft">{tool.description}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      )}

      {presets.length > 0 && (
        <section aria-labelledby="presets">
          <SectionTitle id="presets">{t("Ready-made presets ({count})", { count: presets.length })}</SectionTitle>
          <ul className="flex flex-wrap gap-2">
            {presets.map((v) => (
              <li key={v.slug}>
                <Link href={`/${v.slug}`} {...NEW_TAB} className={cn("inline-block rounded-full border-2 border-ink px-3 py-1 text-sm font-bold text-ink transition-transform hover:-translate-y-px", style.soft)}>
                  {v.definition.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {details.chooser && details.chooser.length > 0 && (
        <section aria-labelledby="which-tool">
          <SectionTitle id="which-tool">{t("Which {category} tool do I need?", { category: inTextShort })}</SectionTitle>
          <div className="kp-card overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className="border-b-2 border-ink bg-cream font-mono text-[11px] uppercase tracking-wider text-ink">
                <tr>
                  <th scope="col" className="px-4 py-2.5">{t("If you want to")}</th>
                  <th scope="col" className="px-4 py-2.5">{t("Use")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {details.chooser.map((row) => (
                  <tr key={row.href} className="align-top">
                    <td className="px-4 py-3 text-ink-soft">{t(row.need)}</td>
                    <td className="px-4 py-3">
                      <Link href={row.href} className="font-bold text-violet-deep underline decoration-2 decoration-violet/40 underline-offset-[3px] hover:decoration-violet">
                        {t(row.tool)}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section aria-labelledby="about" className="kp-card p-6 sm:p-8">
        <h2 id="about" className="font-display text-2xl font-extrabold tracking-tight text-ink">
          {t("What people use {category} for", { category: inText })}
        </h2>
        <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-ink-soft">{t(details.summary)}</p>
        <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
          {details.workflows.map((workflow) => (
            <li key={workflow} className="flex items-start gap-2.5 text-sm font-medium text-ink">
              <span className={cn("kp-tile mt-0.5 h-5 w-5 shrink-0 !rounded-md !shadow-none", style.tile)}>
                <Check size={12} strokeWidth={3} aria-hidden="true" />
              </span>
              {t(workflow)}
            </li>
          ))}
        </ul>
      </section>

      {details.faqs && details.faqs.length > 0 && (
        <section aria-labelledby="hub-faq">
          <SectionTitle id="hub-faq">{t("Questions about {category} tools", { category: inTextShort })}</SectionTitle>
          <div className="space-y-3">
            {details.faqs.map((faq) => (
              <div key={faq.question} className="kp-card p-5">
                <h3 className="font-display text-lg font-extrabold tracking-tight text-ink">{t(faq.question)}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{t(faq.answer)}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="more-categories">
        <SectionTitle id="more-categories">{t("More categories")}</SectionTitle>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.filter((other) => other !== category).map((other) => {
            const otherStyle = categoryStyle(other);
            return (
              <li key={other}>
                <Link href={categoryHref(other)} className="kp-card kp-card-hover flex items-center gap-3 p-3">
                  <span className={cn("kp-tile h-9 w-9 shrink-0", otherStyle.tile)}>
                    <ToolIcon name={otherStyle.icon} size={16} strokeWidth={2.2} aria-hidden="true" />
                  </span>
                  <span className="flex-1 font-display text-[15px] font-extrabold tracking-tight text-ink">{title(other)}</span>
                  <span className="font-mono text-[11px] font-bold tabular-nums text-ink-muted">{toolsIn(other).length}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

function SectionTitle({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <div className="mb-5 flex items-center gap-4">
      <h2 id={id} className="font-display text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
        {children}
      </h2>
      <span className="h-0.5 flex-1 bg-ink" aria-hidden="true" />
    </div>
  );
}
