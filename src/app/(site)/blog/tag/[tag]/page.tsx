import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { siteConfig } from "@/config/site";
import { allTags, isIndexableTag, postsWithTag, tagLabel } from "@/content/blog";
import { PostCard } from "@/components/blog/post-card";
import { Breadcrumbs } from "@/components/blog/article-parts";

interface Props {
  params: Promise<{ tag: string }>;
}

export function generateStaticParams() {
  return allTags().map(({ tag }) => ({ tag }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tag } = await params;
  const items = postsWithTag(tag);
  if (items.length === 0) return { title: "Topic Not Found" };
  const label = tagLabel(tag);
  const url = `${siteConfig.url}/blog/tag/${tag}`;
  return {
    title: `${label} PDF Articles`,
    description: `${items.length} ${items.length === 1 ? "article" : "articles"} on ${label} and PDF files: honest tool comparisons, plain-English explainers and step-by-step tutorials from KissThePDF.`,
    alternates: { canonical: url },
    // Thin tag pages compete with the posts they list; let them pass link equity without being indexed.
    robots: isIndexableTag(tag) ? undefined : { index: false, follow: true },
  };
}

export default async function TagPage({ params }: Props) {
  const { tag } = await params;
  const items = postsWithTag(tag);
  if (items.length === 0) notFound();

  return (
    <div className="mx-auto w-full max-w-6xl space-y-10 pb-10">
      <header className="kp-card relative space-y-3 overflow-hidden bg-butter px-6 py-8 sm:px-10">
        <div className="kp-dot-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative space-y-3">
          <Breadcrumbs items={[{ label: "Blog", href: "/blog" }, { label: "Topics" }]} />
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-6xl">#{tagLabel(tag).replace(/\s+/g, "")}</h1>
          <p className="font-display font-bold text-ink-soft">
            {items.length} {items.length === 1 ? "article" : "articles"} about {tagLabel(tag).toLowerCase()}.
          </p>
        </div>
      </header>
      <h2 className="sr-only">Articles tagged {tagLabel(tag)}</h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p) => (
          <PostCard key={p.slug} post={p} />
        ))}
      </div>
    </div>
  );
}
