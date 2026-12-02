import Link from "next/link";
import { ArrowRight, CalendarCheck, Languages } from "lucide-react";

import { siteConfig } from "@/config/site";
import { Breadcrumbs, SectionHeading } from "@/components/blog/article-parts";
import { format } from "@/i18n/core";
import {
  formatVerified,
  UC_TEXT,
  useCaseCopy,
  useCasePath,
  useCasesIn,
  type UseCaseKind,
  type UseCaseLocale,
} from "@/content/use-cases";

const KIND_ORDER: UseCaseKind[] = ["exam", "document", "format"];

/** /government-exam-pdf-tools (and /hi/…): every use-case page, grouped by kind. */
export function UseCaseHub({ locale }: { locale: UseCaseLocale }) {
  const text = UC_TEXT[locale];
  const pages = useCasesIn(locale);
  const url = `${siteConfig.url}${useCasePath(locale)}`;
  const homeUrl = locale === "en" ? siteConfig.url : `${siteConfig.url}/${locale}`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: text.hubTitle,
      description: text.hubDescription,
      url,
      inLanguage: locale,
      hasPart: pages.map((u) => ({ "@type": "WebPage", name: useCaseCopy(u, locale)!.title, url: `${siteConfig.url}${useCasePath(locale, u.slug)}` })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: text.home, item: homeUrl },
        { "@type": "ListItem", position: 2, name: text.hub, item: url },
      ],
    },
  ];

  return (
    <div className="mx-auto w-full max-w-5xl space-y-12 pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Breadcrumbs items={[{ label: text.home, href: locale === "en" ? "/" : `/${locale}` }, { label: text.hub }]} />
          <Link
            href={useCasePath(locale === "en" ? "hi" : "en")}
            hrefLang={locale === "en" ? "hi" : "en"}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-white px-3 py-0.5 font-display text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft"
          >
            <Languages size={13} aria-hidden="true" /> {text.otherLanguage}
          </Link>
        </div>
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
                const copy = useCaseCopy(u, locale)!;
                return (
                  <li key={u.slug}>
                    <Link href={useCasePath(locale, u.slug)} className="kp-card kp-card-hover group flex h-full flex-col gap-2 p-4">
                      <span className="flex items-start justify-between gap-3 font-display text-base font-extrabold leading-snug text-ink">
                        {copy.h1}
                        <ArrowRight size={16} className="mt-1 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                      <span className="text-sm text-ink-soft">{u.target.label}</span>
                      <span className="mt-auto inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                        <CalendarCheck size={12} aria-hidden="true" /> {format(text.hubVerified, { date: formatVerified(u.last_verified, locale) })}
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
