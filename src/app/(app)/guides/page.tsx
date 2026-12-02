import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { siteConfig } from "@/config/site";
import { tools } from "@/config/tools";
import { guides } from "@/content/guides";
import { categoryStyle } from "@/config/category-style";
import { CategoryTile } from "@/components/guides/category-icon";
import { baseOpenGraph } from "@/lib/og";

const title = "PDF How-To Guides: Step-by-Step Tutorials";
const description = `${guides.length} free step-by-step guides to merge, split, compress, convert, edit, sign and protect PDF files, all done in your browser with no upload.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${siteConfig.url}/guides` },
  openGraph: { ...baseOpenGraph, title, description, url: `${siteConfig.url}/guides`, siteName: siteConfig.name, type: "website" },
};

export default function GuidesIndex() {
  const categoryOf = new Map(tools.map((t) => [t.id, t.category]));
  const categories = [...new Set(tools.map((t) => t.category))];
  const groups = categories
    .map((category) => ({ category, items: guides.filter((g) => categoryOf.get(g.toolId) === category) }))
    .filter((g) => g.items.length > 0);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: title,
    description,
    url: `${siteConfig.url}/guides`,
    hasPart: guides.map((g) => ({ "@type": "Article", headline: g.title, url: `${siteConfig.url}/guides/${g.slug}` })),
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-12 pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="space-y-4">
        <span className="kp-eyebrow">
          <span className="h-2 w-2 rounded-full bg-mint ring-2 ring-ink" aria-hidden="true" /> {guides.length} step-by-step guides
        </span>
        <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-5xl">
          PDF <span className="kp-highlight">How-To</span> Guides
        </h1>
        <p className="max-w-2xl text-lg leading-relaxed text-ink-soft">
          Step-by-step answers for every PDF task: which settings to pick, what changes in your file, and how to fix
          common problems. Every guide links to a free tool that runs in your browser, so your files are never uploaded.
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        {groups.map(({ category, items }) => (
          <section key={category} className="kp-card overflow-hidden">
            <div className={`flex items-center gap-3 border-b-2 border-ink px-5 py-4 ${categoryStyle(category).soft}`}>
              <CategoryTile category={category} />
              <h2 className="font-display text-xl font-extrabold tracking-tight text-ink">{category}</h2>
              <span className="ml-auto rounded-full border-2 border-ink bg-white px-2 font-display text-xs font-extrabold text-ink">{items.length}</span>
            </div>
            <ul className="divide-y-2 divide-ink/10">
              {items.map((g) => (
                <li key={g.slug}>
                  <Link
                    href={`/guides/${g.slug}`}
                    className="group flex items-center justify-between gap-3 px-5 py-3 text-sm font-semibold text-ink-soft transition-colors hover:bg-butter-soft hover:text-ink focus-visible:outline-3 focus-visible:-outline-offset-2 focus-visible:outline-lilac"
                  >
                    {g.title}
                    <ArrowRight size={15} className="shrink-0 text-ink transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
