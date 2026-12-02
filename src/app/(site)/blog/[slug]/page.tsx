import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Clock } from "lucide-react";

import { siteConfig } from "@/config/site";
import { tools } from "@/config/tools";
import { getPost, isIndexableTag, posts, readingMinutes, tagLabel } from "@/content/blog";
import { BlogBlock } from "@/components/blog/blog-block";
import { CategoryPill, PostCard, formatDate } from "@/components/blog/post-card";
import {
  ArticleTitle,
  Breadcrumbs,
  FaqList,
  QuickAnswer,
  SectionHeading,
  TableOfContents,
  TagChip,
  ToolsPanel,
  anchor,
} from "@/components/blog/article-parts";
import { guidePlainText } from "@/components/guides/guide-text";
import type { ToolDefinition } from "@/types";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return { title: "Post Not Found" };
  const url = `${siteConfig.url}/blog/${post.slug}`;
  const image = `${siteConfig.url}/blog/${post.slug}/cover.png`;
  return {
    title: post.seoTitle,
    description: post.description,
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description: post.description,
      url,
      siteName: siteConfig.name,
      type: "article",
      publishedTime: post.published,
      modifiedTime: post.updated ?? post.published,
      section: post.category,
      tags: post.tags.map(tagLabel),
      images: [{ url: image, width: 1200, height: 630, alt: post.title }],
    },
    twitter: { card: "summary_large_image", title: post.title, description: post.description, images: [image] },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const url = `${siteConfig.url}/blog/${post.slug}`;
  const cover = `/blog/${post.slug}/cover.png`;
  const minutes = readingMinutes(post);
  const relatedTools = post.relatedTools
    .map((id) => tools.find((t) => t.id === id))
    .filter((t): t is ToolDefinition => t !== undefined);
  // Fill related posts up to three with same-category posts so every page links onward.
  const related = [
    ...post.relatedPosts.map(getPost),
    ...posts.filter((p) => p.category === post.category),
  ]
    .filter((p, i, all) => p !== undefined && p.slug !== post.slug && all.findIndex((q) => q?.slug === p.slug) === i)
    .slice(0, 3) as typeof posts;

  const shareText = encodeURIComponent(post.title);
  const shareTags = post.tags.map((t) => t.replace(/-/g, "")).join(",");

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.description,
      image: `${siteConfig.url}${cover}`,
      datePublished: post.published,
      dateModified: post.updated ?? post.published,
      mainEntityOfPage: url,
      articleSection: post.category,
      keywords: post.keywords.join(", "),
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
        { "@type": "ListItem", position: 2, name: "Blog", item: `${siteConfig.url}/blog` },
        { "@type": "ListItem", position: 3, name: post.title, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: post.faqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: guidePlainText(f.answer) },
      })),
    },
  ];

  return (
    <div className="mx-auto w-full max-w-3xl space-y-12 pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <header className="space-y-6">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Blog", href: "/blog" }, { label: post.category }]} />
        <CategoryPill category={post.category} />
        <ArticleTitle>{post.title}</ArticleTitle>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-sm font-bold text-ink-muted">
          <span>
            By{" "}
            <a href={siteConfig.author.url} className="text-ink underline decoration-2 decoration-butter underline-offset-4 hover:decoration-violet">
              {siteConfig.author.name}
            </a>
          </span>
          <span aria-hidden="true">·</span>
          <time dateTime={post.updated ?? post.published}>Updated {formatDate(post.updated ?? post.published)}</time>
          <span aria-hidden="true">·</span>
          <span className="flex items-center gap-1">
            <Clock size={13} aria-hidden="true" /> {minutes} min read
          </span>
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element -- generated static cover */}
        <img
          src={cover}
          alt={`${post.title}: ${post.coverLine}`}
          width={1200}
          height={630}
          fetchPriority="high"
          className="kp-card aspect-[1200/630] w-full object-cover"
        />
        <div className="pt-2">
          <QuickAnswer label="In brief" text={post.summary} />
        </div>
      </header>

      {post.sections.length >= 4 && (
        <TableOfContents title="In this article" headings={post.sections.map((s) => s.heading)} faqLabel="Frequently asked questions" />
      )}

      <article className="space-y-14">
        {post.sections.map((s) => (
          <section key={s.heading} id={anchor(s.heading)} className="scroll-mt-20 space-y-5">
            <SectionHeading>{s.heading}</SectionHeading>
            {s.blocks.map((b, i) => (
              <BlogBlock key={i} block={b} />
            ))}
          </section>
        ))}

        <FaqList faqs={post.faqs} />
      </article>

      <footer className="space-y-5 border-t-2 border-ink pt-8">
        <div className="flex flex-wrap items-center gap-2.5">
          {post.tags.map((t) => (
            // Only link tag pages that are indexable; thin ones render as plain labels.
            <TagChip key={t} label={`#${tagLabel(t).replace(/\s+/g, "")}`} href={isIndexableTag(t) ? `/blog/tag/${t}` : undefined} />
          ))}
        </div>
        <p className="flex flex-wrap items-center gap-2 font-display text-sm font-bold text-ink-muted">
          Share:
          {[
            { label: "X", href: `https://x.com/intent/post?text=${shareText}&url=${encodeURIComponent(url)}&hashtags=${shareTags}` },
            { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
            { label: "Reddit", href: `https://www.reddit.com/submit?url=${encodeURIComponent(url)}&title=${shareText}` },
          ].map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border-2 border-ink bg-white px-3 py-0.5 text-ink shadow-chunky-sm transition-transform hover:-translate-y-0.5 hover:bg-butter"
            >
              {s.label}
            </a>
          ))}
        </p>
      </footer>

      {relatedTools.length > 0 && (
        <ToolsPanel
          title="Try it free, without uploading anything"
          subtitle="These tools run in your browser. No account, no watermark."
          tools={relatedTools.map((t) => ({ id: t.id, name: t.name, href: t.href }))}
        />
      )}

      {related.length > 0 && (
        <section className="space-y-5">
          <SectionHeading>Keep reading</SectionHeading>
          <div className="grid gap-6 sm:grid-cols-3">
            {related.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
