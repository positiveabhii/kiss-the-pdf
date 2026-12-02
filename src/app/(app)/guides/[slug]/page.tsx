import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, Clock } from "lucide-react";

import { siteConfig } from "@/config/site";
import { tools } from "@/config/tools";
import { getGuide, guides, readingMinutes, type GuideBlock } from "@/content/guides";
import { GuideText, guidePlainText } from "@/components/guides/guide-text";
import { CategoryTile } from "@/components/guides/category-icon";
import { Steps, Tip, proseList, proseP } from "@/components/blog/blog-block";
import {
  ArticleTitle,
  Breadcrumbs,
  FaqList,
  QuickAnswer,
  SectionHeading,
  TableOfContents,
  TagChip,
  ToolCta,
  anchor,
} from "@/components/blog/article-parts";
import { ValueArt, valueKindFor } from "@/components/brand/value-art";
import { categoryStyle } from "@/config/category-style";

interface Props {
  params: Promise<{ slug: string }>;
}

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });

export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return { title: "Guide Not Found" };
  const url = `${siteConfig.url}/guides/${guide.slug}`;
  const image = siteConfig.ogImage.startsWith("http") ? siteConfig.ogImage : `${siteConfig.url}${siteConfig.ogImage}`;
  return {
    title: guide.seoTitle,
    description: guide.description,
    alternates: { canonical: url },
    openGraph: {
      title: guide.title,
      description: guide.description,
      url,
      siteName: siteConfig.name,
      type: "article",
      publishedTime: guide.published,
      modifiedTime: guide.updated ?? guide.published,
      images: [{ url: image, width: 1200, height: 630, alt: guide.title }],
    },
    twitter: { card: "summary_large_image", title: guide.title, description: guide.description, images: [image] },
  };
}

function Block({ block }: { block: GuideBlock }) {
  switch (block.type) {
    case "p":
      return (
        <p className={proseP}>
          <GuideText text={block.text} />
        </p>
      );
    case "list":
      return (
        <ul className={proseList}>
          {block.items.map((item, i) => (
            <li key={i}>
              <GuideText text={item} />
            </li>
          ))}
        </ul>
      );
    case "tip":
      return (
        <Tip>
          <GuideText text={block.text} />
        </Tip>
      );
    case "steps":
      return <Steps items={block.items} />;
  }
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const tool = tools.find((t) => t.id === guide.toolId);
  const url = `${siteConfig.url}/guides/${guide.slug}`;
  const minutes = readingMinutes(guide);
  const related = guide.relatedGuides.map(getGuide).filter((g) => g !== undefined);
  const sameCategoryTools = tool
    ? tools.filter((t) => t.category === tool.category && t.id !== tool.id && t.id !== "bookmarks").slice(0, 8)
    : [];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: guide.title,
      description: guide.description,
      datePublished: guide.published,
      dateModified: guide.updated ?? guide.published,
      mainEntityOfPage: url,
      image: `${siteConfig.url}${siteConfig.ogImage}`,
      author: { "@type": "Person", name: siteConfig.author.name, url: siteConfig.author.url },
      publisher: {
        "@type": "Organization",
        name: siteConfig.name,
        logo: { "@type": "ImageObject", url: `${siteConfig.url}${siteConfig.logo}` },
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
        { "@type": "ListItem", position: 2, name: "Guides", item: `${siteConfig.url}/guides` },
        { "@type": "ListItem", position: 3, name: guide.title, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: guide.faqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: guidePlainText(f.answer) },
      })),
    },
  ];

  const toolCta = tool && <ToolCta href={tool.href} name={tool.name} />;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-12 pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <header className="space-y-6">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Guides", href: "/guides" },
            ...(tool ? [{ label: tool.category }] : []),
          ]}
        />
        {tool && (
          <span className={`inline-flex w-fit items-center gap-2 rounded-full border-2 border-ink py-0.5 pl-1 pr-3 font-display text-[11px] font-extrabold uppercase tracking-wide text-ink ${categoryStyle(tool.category).soft}`}>
            <CategoryTile category={tool.category} size={22} /> {tool.category} guide
          </span>
        )}
        <ArticleTitle>{guide.title}</ArticleTitle>
        <p className="flex flex-wrap items-center gap-3 font-display text-sm font-bold text-ink-muted">
          <span>Updated {formatDate(guide.updated ?? guide.published)}</span>
          <span aria-hidden="true">·</span>
          <span className="flex items-center gap-1">
            <Clock size={13} aria-hidden="true" /> {minutes} min read
          </span>
        </p>
        <div className={`grid gap-6 pt-2 ${tool ? "sm:grid-cols-[1fr_15rem] sm:items-stretch" : ""}`}>
          <QuickAnswer label="Quick answer" text={guide.summary} />
          {tool && (
            <ValueArt
              kind={valueKindFor(tool.id, tool.category)}
              tone={categoryStyle(tool.category).soft}
              caption={`What ${tool.name} gives you`}
              className="shadow-chunky"
            />
          )}
        </div>
        {toolCta}
      </header>

      {guide.sections.length >= 4 && (
        <TableOfContents title="In this guide" headings={guide.sections.map((s) => s.heading)} faqLabel="Frequently asked questions" />
      )}

      <article className="space-y-14">
        {guide.sections.map((s) => (
          <section key={s.heading} id={anchor(s.heading)} className="scroll-mt-20 space-y-5">
            <SectionHeading>{s.heading}</SectionHeading>
            {s.blocks.map((b, i) => (
              <Block key={i} block={b} />
            ))}
          </section>
        ))}

        <FaqList faqs={guide.faqs} />
      </article>

      {toolCta}

      {related.length > 0 && (
        <section className="space-y-4 border-t-2 border-ink pt-10">
          <SectionHeading>Related guides</SectionHeading>
          <div className="grid gap-4 sm:grid-cols-2">
            {related.map((g) => (
              <Link
                key={g.slug}
                href={`/guides/${g.slug}`}
                className="kp-card kp-card-hover flex items-start gap-3 p-4 font-display text-sm font-extrabold text-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-lilac"
              >
                <span className="kp-tile h-8 w-8 shrink-0 bg-butter" aria-hidden="true">
                  <BookOpen size={15} strokeWidth={2.4} />
                </span>
                <span className="pt-1">{g.title}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {sameCategoryTools.length > 0 && tool && (
        <section className="space-y-4">
          <SectionHeading>More {tool.category.toLowerCase()} tools</SectionHeading>
          <div className="flex flex-wrap gap-2.5">
            {sameCategoryTools.map((t) => (
              <TagChip key={t.id} label={t.name} href={t.href} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
