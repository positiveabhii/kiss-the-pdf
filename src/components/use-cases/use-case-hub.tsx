import Link from "next/link";
import { ArrowRight, CalendarCheck } from "lucide-react";

import { siteConfig } from "@/config/site";
import { Breadcrumbs, SectionHeading } from "@/components/article/article-parts";
import { formatVerified, UC_TEXT as text, casePath, useCases as pages, type UseCaseKind } from "@/content/use-cases";

const KIND_ORDER: UseCaseKind[] = ["exam", "document", "format"];

/** /government-exam-pdf-tools: every use-case page, grouped by kind. */
export function UseCaseHub() {
  const url = `${siteConfig.url}${casePath()}`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: text.hubTitle,
      description: text.hubDescription,
      url,
      inLanguage: "en",
      hasPart: pages.map((u) => ({ "@type": "WebPage", name: u.copy.title, url: `${siteConfig.url}${casePath(u.slug)}` })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: text.home, item: siteConfig.url },
        { "@type": "ListItem", position: 2, name: text.hub, item: url },
      ],
    },
  ];

  return (
    <div className="mx-auto w-full max-w-5xl space-y-12 pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="space-y-4">
        <Breadcrumbs items={[{ label: text.home, href: "/" }, { label: text.hub }]} />
        <h1 className="font-display text-4xl font-extrabold leading-[1.04] tracking-tight text-ink sm:text-5xl">{text.hubH1}</h1>
        <p className="max-w-3xl text-[17px] leading-relaxed text-ink-soft">{text.hubIntro}</p>
      </header>

      {pages.length === 0 && <p className="text-ink-soft">{text.hubEmpty}</p>}

      {KIND_ORDER.map((kind) => {
        const group = pages.filter((u) => u.kind === kind);
        if (group.length === 0) return null;
        return (
          <section key={kind} className="space-y-4">
            <SectionHeading>{text.groups[kind]}</SectionHeading>
            <ul className="grid gap-3 sm:grid-cols-2">
              {group.map((u) => {
                const copy = u.copy;
                return (
                  <li key={u.slug}>
                    <Link href={casePath(u.slug)} className="kp-card kp-card-hover group flex h-full flex-col gap-2 p-4">
                      <span className="flex items-start justify-between gap-3 font-display text-base font-extrabold leading-snug text-ink">
                        {copy.h1}
                        <ArrowRight size={16} className="mt-1 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                      <span className="text-sm text-ink-soft">{u.target.label}</span>
                      <span className="mt-auto inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                        <CalendarCheck size={12} aria-hidden="true" /> verified {formatVerified(u.last_verified)}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
