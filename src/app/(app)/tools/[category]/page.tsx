import type { Metadata } from "next";
import Link from "next/link";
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
import { pageMetadata, pickDescription } from "@/lib/seo";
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
  return pageMetadata({
    ...copy,
    path: categoryHref(category),
    keywords: [...new Set([hubName(category, details.name).toLowerCase(), ...toolsIn(category).flatMap((tool) => tool.keywords?.slice(0, 2) ?? [])])].slice(0, 20),
  });
}

export default async function CategoryPage({ params }: Props) {
  const category = categoryFromSlug((await params).category);
  if (!category) notFound();

  const slug = categorySlug(category);
  const details = CATEGORY_DETAILS[slug];
  const style = categoryStyle(category);
  const list = toolsIn(category);
  const featured = (FEATURED[category] ?? []).map((id) => list.find((tool) => tool.id === id)).filter((tool) => !!tool);
  const index = CATEGORIES.indexOf(category);
  const number = (n: number) => String(n).padStart(2, "0");
  const presets = presetsIn(category);

  const url = `${siteConfig.url}${categoryHref(category)}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": url,
        url,
        name: hubName(category, heading(category)),
        description: details.description,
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
            url: `${siteConfig.url}${tool.href}`,
          })),
        },
      },
      ...(details.faqs?.length
        ? [
            {
              "@type": "FAQPage",
              mainEntity: details.faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
            },
          ]
        : []),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
          { "@type": "ListItem", position: 2, name: "Tools", item: `${siteConfig.url}/tools` },
          { "@type": "ListItem", position: 3, name: heading(category), item: url },
        ],
      },
    ],
  };

  return (
    <div className="space-y-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <nav aria-label="Breadcrumb" className="flex items-center gap-3 font-mono text-[12px] font-bold uppercase tracking-[0.14em] text-ink">
        <Link href="/tools" className="flex items-center gap-1.5 hover:text-violet">
          <ArrowLeft size={14} aria-hidden="true" /> All tools
        </Link>
        <span className="h-4 w-0.5 bg-ink" aria-hidden="true" />
        <span className="text-ink-muted">
          {number(index + 1)} / {number(CATEGORIES.length)} · {heading(category)}
        </span>
      </nav>

      <header className={cn("relative overflow-hidden rounded-2xl border-2 border-ink p-6 shadow-chunky sm:p-10", style.band)}>
        <div className={cn("pointer-events-none absolute inset-0", "kp-dot-grid")} aria-hidden="true" />
        <div className="relative">
          <p className="flex items-center gap-2 font-mono text-[12px] font-bold uppercase tracking-[0.14em]">
            <span className={cn("rounded-md border-2 px-1.5", "border-ink bg-white text-ink")}>{number(index + 1)}</span>
            Category · {heading(category)}
          </p>
          <h1 className="mt-3 max-w-4xl font-display text-4xl font-extrabold leading-[1] tracking-[-0.04em] sm:text-6xl">{categoryH1(category)}</h1>
          <p className={cn("mt-4 max-w-2xl text-[17px] font-medium leading-snug", "text-ink")}>{details.description}</p>
          <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-ink">{details.summary}</p>
          <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[12px] font-bold uppercase tracking-[0.14em]">
            <span className={cn("rounded-lg px-3 py-2", "bg-ink text-white")}>{category === "Prompts" ? `${PROMPTS.length} prompts` : `${list.length} tools`}</span>
            <span className="flex items-center gap-2">
              <span className={cn("h-2.5 w-2.5 rounded-full border-2 bg-mint", "border-ink")} aria-hidden="true" />
              Everything runs in your browser
            </span>
          </p>
        </div>
      </header>

      {category === "Fonts" && (
        <Link href="/free-fonts" className="kp-card kp-card-hover group flex flex-wrap items-center justify-between gap-3 bg-plum-soft p-5 sm:p-6">
          <span>
            <span className="block font-display text-xl font-extrabold tracking-tight text-ink">Looking for free fonts to download?</span>
            <span className="mt-1 block text-sm leading-relaxed text-ink-soft">
              The Free Fonts library has {FONTS.length} open-licensed families you can preview and use commercially.
            </span>
          </span>
          <span className="kp-btn-ink shrink-0 !px-4 !py-2 text-sm">
            Browse free fonts <ArrowRight size={15} aria-hidden="true" />
          </span>
        </Link>
      )}

      {category === "Prompts" && (
        <Link href="/claude-prompts" className="kp-card kp-card-hover group flex flex-wrap items-center justify-between gap-3 bg-lilac p-5 sm:p-6">
          <span>
            <span className="block font-display text-xl font-extrabold tracking-tight text-ink">Want to fill in a prompt and copy it?</span>
            <span className="mt-1 block text-sm leading-relaxed text-ink-soft">
              This page lists the prompts by area. The Claude Prompt Library lets you search them, fill in the blanks and copy the finished prompt or open it in Claude.
            </span>
          </span>
          <span className="kp-btn-ink shrink-0 !px-4 !py-2 text-sm">
            Open the Claude Prompt Library <ArrowRight size={15} aria-hidden="true" />
          </span>
        </Link>
      )}

      {featured.length > 0 && (
        <section aria-labelledby="featured">
          <SectionTitle id="featured">Featured</SectionTitle>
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
          <SectionTitle id="all-prompts">All {PROMPTS.length} Claude prompts</SectionTitle>
          <PromptGallery />
        </section>
      )}

      {category !== "Prompts" && (
      <section aria-labelledby="all-tools">
        <SectionTitle id="all-tools">
          All {list.length} {heading(category).replace(/ tools$/i, "").toLowerCase()} tools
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
          <SectionTitle id="presets">Ready-made presets ({presets.length})</SectionTitle>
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
          <SectionTitle id="which-tool">Which {inline(category).replace(/ tools$/, "")} tool do I need?</SectionTitle>
          <div className="kp-card overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className="border-b-2 border-ink bg-cream font-mono text-[11px] uppercase tracking-wider text-ink">
                <tr>
                  <th scope="col" className="px-4 py-2.5">If you want to</th>
                  <th scope="col" className="px-4 py-2.5">Use</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {details.chooser.map((row) => (
                  <tr key={row.href} className="align-top">
                    <td className="px-4 py-3 text-ink-soft">{row.need}</td>
                    <td className="px-4 py-3">
                      <Link href={row.href} className="font-bold text-violet-deep underline decoration-2 decoration-violet/40 underline-offset-[3px] hover:decoration-violet">
                        {row.tool}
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
          What people use {inline(category)} for
        </h2>
        <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
          {details.workflows.map((workflow) => (
            <li key={workflow} className="flex items-start gap-2.5 text-sm font-medium text-ink">
              <span className={cn("kp-tile mt-0.5 h-5 w-5 shrink-0 !rounded-md !shadow-none", style.tile)}>
                <Check size={12} strokeWidth={3} aria-hidden="true" />
              </span>
              {workflow}
            </li>
          ))}
        </ul>
      </section>

      {details.faqs && details.faqs.length > 0 && (
        <section aria-labelledby="hub-faq">
          <SectionTitle id="hub-faq">Questions about {inline(category).replace(/ tools$/, "")} tools</SectionTitle>
          <div className="space-y-3">
            {details.faqs.map((faq) => (
              <div key={faq.question} className="kp-card p-5">
                <h3 className="font-display text-lg font-extrabold tracking-tight text-ink">{faq.question}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="more-categories">
        <SectionTitle id="more-categories">More categories</SectionTitle>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.filter((other) => other !== category).map((other) => {
            const otherStyle = categoryStyle(other);
            return (
              <li key={other}>
                <Link href={categoryHref(other)} className="kp-card kp-card-hover flex items-center gap-3 p-3">
                  <span className={cn("kp-tile h-9 w-9 shrink-0", otherStyle.tile)}>
                    <ToolIcon name={otherStyle.icon} size={16} strokeWidth={2.2} aria-hidden="true" />
                  </span>
                  <span className="flex-1 font-display text-[15px] font-extrabold tracking-tight text-ink">{heading(other)}</span>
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
      <h2 id={id} className="font-display text-2xl font-extrabold uppercase tracking-[-0.03em] text-ink sm:text-3xl">
        {children}
      </h2>
      <span className="h-0.5 flex-1 bg-ink" aria-hidden="true" />
    </div>
  );
}
