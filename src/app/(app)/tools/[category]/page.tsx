import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { pdfToolIds, tools } from "@/config/tools";
import { toolVariants } from "@/config/tool-variants";
import { posts } from "@/content/blog";
import { guides } from "@/content/guides";
import { jsonLd as serializeJsonLd } from "@/lib/json-ld";
import { siteConfig } from "@/config/site";
import { CATEGORY_DETAILS } from "@/config/docs";
import { categoryStyle } from "@/config/category-style";
import { CATEGORIES, categoryFromSlug, categoryHref, categorySlug } from "@/config/categories";
import { FEATURED, FeaturedCard } from "@/components/home/home-sections";
import { ToolIcon } from "@/components/layout/tool-icon";
import { baseOpenGraph } from "@/lib/og";
import { cn } from "@/lib/utils";
import { EN } from "@/i18n/core";
import type { MessageKey } from "@/i18n/messages/en";
import type { ToolCategory } from "@/types";
import { pageMetadata, pickDescription } from "@/lib/seo";
import { CATEGORY_SEO } from "@/config/seo/pages";

interface Props {
  params: Promise<{ category: string }>;
}

// Only the known categories exist; anything else under /tools/ is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORIES.map((category) => ({ category: categorySlug(category) }));
}

const toolsIn = (category: ToolCategory) => tools.filter((tool) => tool.category === category);
/** "Organization PDF Tools" for the PDF-only categories; the others (and Security, which mixes both) are plain "Fonts Tools". */
const isPdfCategory = (category: ToolCategory) => toolsIn(category).some((tool) => pdfToolIds.has(tool.id));
const hubName = (category: ToolCategory, name: string) => (isPdfCategory(category) && category !== "Security" ? `${name} PDF Tools` : `${name} Tools`);

/** Hub → preset pages: every variant built on a tool in this category (capped so the hub stays scannable). */
const MAX_PRESETS = 24;
function presetsIn(category: ToolCategory) {
  const ids = new Set(toolsIn(category).map((tool) => tool.id));
  return toolVariants.filter((v) => ids.has(v.baseToolId));
}

/** Hub → articles: blog posts and guides that feature this category's tools, most relevant first. */
function readingFor(category: ToolCategory) {
  const ids = new Set(toolsIn(category).map((tool) => tool.id));
  const scored = posts
    .map((post) => ({ post, score: post.relatedTools.filter((id) => ids.has(id)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map(({ post }) => ({ href: `/blog/${post.slug}`, title: post.title, kind: "Blog" as const }));
  const guideLinks = guides
    .filter((g) => ids.has(g.toolId))
    .slice(0, 6 - Math.min(scored.length, 3))
    .map((g) => ({ href: `/guides/${g.slug}`, title: g.title, kind: "Guide" as const }));
  return [...scored.slice(0, 6 - guideLinks.length), ...guideLinks];
}
const heading = (category: ToolCategory) => EN.t(`home.catHeading.${category}` as MessageKey);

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
  const dark = category === "AI";
  const number = (n: number) => String(n).padStart(2, "0");
  const presets = presetsIn(category);
  const reading = readingFor(category);

  const url = `${siteConfig.url}${categoryHref(category)}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": url,
        url,
        name: hubName(category, details.name),
        description: details.description,
        isPartOf: { "@type": "WebSite", name: siteConfig.name, url: siteConfig.url },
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
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
          { "@type": "ListItem", position: 2, name: "Tools", item: `${siteConfig.url}/tools` },
          { "@type": "ListItem", position: 3, name: details.name, item: url },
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
          {number(index + 1)} / {number(CATEGORIES.length)} · {details.name}
        </span>
      </nav>

      <header className={cn("relative overflow-hidden rounded-2xl border-2 border-ink p-6 shadow-chunky sm:p-10", style.band, dark && "text-white")}>
        <div className={cn("pointer-events-none absolute inset-0", dark ? "kp-dot-grid-light" : "kp-dot-grid")} aria-hidden="true" />
        <div className="relative">
          <p className="flex items-center gap-2 font-mono text-[12px] font-bold uppercase tracking-[0.14em]">
            <span className={cn("rounded-md border-2 px-1.5", dark ? "border-white" : "border-ink bg-white text-ink")}>{number(index + 1)}</span>
            Category
          </p>
          <h1 className="mt-3 font-display text-5xl font-extrabold uppercase leading-[0.9] tracking-[-0.045em] sm:text-7xl">{heading(category)}</h1>
          <p className={cn("mt-4 max-w-2xl text-[17px] font-medium leading-snug", dark ? "text-white/85" : "text-ink")}>{details.description}</p>
          <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[12px] font-bold uppercase tracking-[0.14em]">
            <span className={cn("rounded-lg px-3 py-2", dark ? "bg-white text-ink" : "bg-ink text-white")}>{list.length} tools</span>
            <span className="flex items-center gap-2">
              <span className={cn("h-2.5 w-2.5 rounded-full border-2 bg-mint", dark ? "border-white" : "border-ink")} aria-hidden="true" />
              Everything runs in your browser
            </span>
          </p>
        </div>
      </header>

      {featured.length > 0 && (
        <section aria-labelledby="featured">
          <SectionTitle id="featured">Featured</SectionTitle>
          <div className="grid gap-4 md:grid-cols-3">
            {featured.map((tool) => (
              <FeaturedCard key={tool.id} tool={tool} i18n={EN} />
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="all-tools">
        <SectionTitle id="all-tools">
          All {list.length} {details.name.toLowerCase() === "ai" ? "AI" : details.name.toLowerCase()} tools
        </SectionTitle>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((tool) => (
            <li key={tool.id}>
              <Link href={tool.href} className="kp-card kp-card-hover group flex h-full items-start gap-3 p-4">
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

      {presets.length > 0 && (
        <section aria-labelledby="presets">
          <SectionTitle id="presets">Ready-made presets</SectionTitle>
          <ul className="flex flex-wrap gap-2">
            {presets.slice(0, MAX_PRESETS).map((v) => (
              <li key={v.slug}>
                <Link href={`/${v.slug}`} className={cn("inline-block rounded-full border-2 border-ink px-3 py-1 text-sm font-bold text-ink transition-transform hover:-translate-y-px", style.soft)}>
                  {v.definition.name}
                </Link>
              </li>
            ))}
          </ul>
          {presets.length > MAX_PRESETS && (
            <p className="mt-3 text-sm text-ink-muted">
              And {presets.length - MAX_PRESETS} more, linked from each tool&apos;s page.
            </p>
          )}
        </section>
      )}

      <section aria-labelledby="about" className="kp-card p-6 sm:p-8">
        <h2 id="about" className="font-display text-2xl font-extrabold tracking-tight text-ink">
          What the {details.name === "AI" ? "AI" : details.name.toLowerCase()} tools do
        </h2>
        <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-ink-soft">{details.summary}</p>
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

      {reading.length > 0 && (
        <section aria-labelledby="reading">
          <SectionTitle id="reading">Guides and articles</SectionTitle>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {reading.map((r) => (
              <li key={r.href}>
                <Link href={r.href} className="kp-card kp-card-hover flex h-full flex-col gap-1 p-4">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-violet">{r.kind}</span>
                  <span className="font-display text-[15px] font-extrabold leading-snug text-ink">{r.title}</span>
                </Link>
              </li>
            ))}
          </ul>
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
