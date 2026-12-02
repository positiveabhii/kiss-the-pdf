import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { siteConfig } from "@/config/site";
import { BLOG_CATEGORIES, CATEGORY_STYLE, MIN_TAG_POSTS, allTags, posts, tagLabel } from "@/content/blog";
import { CategoryPill, PostCard } from "@/components/blog/post-card";
import { baseOpenGraph } from "@/lib/og";

const title = "PDF Blog: Comparisons, Guides & Privacy Explainers";
const description =
  "Honest comparisons of PDF editors and tools, privacy explainers and step-by-step tutorials from the team behind KissThePDF.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${siteConfig.url}/blog` },
  openGraph: { ...baseOpenGraph, title, description, url: `${siteConfig.url}/blog`, siteName: siteConfig.name, type: "website" },
};

export default function BlogIndex() {
  const [featured, ...rest] = posts;
  const tags = allTags();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: `${siteConfig.name} Blog`,
    description,
    url: `${siteConfig.url}/blog`,
    blogPost: posts.map((p) => ({
      "@type": "BlogPosting",
      headline: p.title,
      url: `${siteConfig.url}/blog/${p.slug}`,
      datePublished: p.published,
      image: `${siteConfig.url}/blog/${p.slug}/cover.png`,
    })),
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-16 pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <header className="max-w-3xl space-y-5 pt-2">
        <span className="kp-eyebrow">
          <span className="h-2 w-2 rounded-full bg-violet ring-2 ring-ink" aria-hidden="true" /> The KissThePDF blog
        </span>
        <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-6xl">
          Notes on working with PDFs, <span className="kp-highlight">privately.</span>
        </h1>
        <p className="max-w-2xl text-lg leading-relaxed text-ink-soft">
          Fair comparisons, practical picks and plain-English explainers. We say when another tool is the better choice.
        </p>
      </header>

      {posts.length === 0 && <p className="text-ink-soft">Posts are on their way.</p>}

      {featured && (
        <Link
          href={`/blog/${featured.slug}`}
          className="kp-card kp-card-hover group grid overflow-hidden md:grid-cols-[1.25fr_1fr] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-lilac"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- generated static cover */}
          <img
            src={`/blog/${featured.slug}/cover.png`}
            alt=""
            width={1200}
            height={630}
            className="aspect-[1200/630] h-full w-full border-b-2 border-ink object-cover md:border-b-0 md:border-r-2"
          />
          <div className={`flex flex-col justify-center gap-4 p-6 sm:p-8 ${CATEGORY_STYLE[featured.category].soft}`}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full border-2 border-ink bg-ink px-2.5 py-0.5 font-display text-[11px] font-extrabold uppercase tracking-wide text-white">
                Latest
              </span>
              <CategoryPill category={featured.category} />
            </div>
            <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-ink group-hover:underline group-hover:decoration-butter group-hover:decoration-4 group-hover:underline-offset-4">
              {featured.title}
            </h2>
            <p className="leading-relaxed text-ink-soft">{featured.description}</p>
            <span className="mt-1 inline-flex items-center gap-1.5 font-display text-sm font-extrabold text-violet-deep">
              Read the article <ArrowRight size={15} aria-hidden="true" />
            </span>
          </div>
        </Link>
      )}

      {BLOG_CATEGORIES.map((category, idx) => {
        const items = rest.filter((p) => p.category === category);
        if (items.length === 0) return null;
        return (
          <section key={category} className="space-y-6">
            <div className={`kp-card flex flex-wrap items-end justify-between gap-4 px-6 py-5 ${CATEGORY_STYLE[category].band}`}>
              <div className="space-y-1">
                <span className="inline-flex rounded-md border-2 border-ink bg-white px-1.5 font-display text-[11px] font-extrabold text-ink">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <h2 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{category}</h2>
              </div>
              <p className="font-display text-sm font-extrabold text-ink">
                {items.length} {items.length === 1 ? "article" : "articles"}
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((p) => (
                <PostCard key={p.slug} post={p} />
              ))}
            </div>
          </section>
        );
      })}

      {tags.some(({ count }) => count >= MIN_TAG_POSTS) && (
        <section className="space-y-4 border-t-2 border-ink pt-10">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Browse by topic</h2>
          <div className="flex flex-wrap gap-2.5">
            {tags.filter(({ count }) => count >= MIN_TAG_POSTS).map(({ tag, count }) => (
              <Link
                key={tag}
                href={`/blog/tag/${tag}`}
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-white px-3.5 py-1.5 font-display text-sm font-bold text-ink shadow-chunky-sm transition-transform hover:-translate-y-0.5 hover:bg-butter focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-lilac"
              >
                #{tagLabel(tag).replace(/\s+/g, "")}
                <span className="rounded-full bg-ink px-1.5 text-[11px] text-white">{count}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
