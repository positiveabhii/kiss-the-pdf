import Link from "@/i18n/link";
import { ArrowRight, CalendarCheck } from "lucide-react";

import { siteConfig } from "@/config/site";
import { jsonLd as serializeJsonLd } from "@/lib/json-ld";
import { Breadcrumbs, SectionHeading } from "@/components/article/article-parts";
import { formatVerified, UC_TEXT as text, casePath, useCases as pages, type UseCaseKind } from "@/content/use-cases";
import { getLocale, getT } from "@/i18n/server";
import { DEFAULT_LOCALE, LOCALE_INFO, localizePath } from "@/i18n/locales";
import { msg } from "@/i18n/msg";

const KIND_ORDER: UseCaseKind[] = ["exam", "document", "format"];

/** /government-exam-pdf-tools: every use-case page, grouped by kind. */
export async function UseCaseHub() {
  const locale = await getLocale();
  const t = await getT(locale);
  const english = locale === DEFAULT_LOCALE;
  // The pages themselves are English: the hub keeps the English URL as its canonical.
  const url = `${siteConfig.url}${casePath()}`;
  const unique = (values: (string | undefined)[]) => [...new Set(values.filter((v): v is string => !!v))];
  const exams = unique(pages.filter((u) => u.kind === "exam").map((u) => u.exam));
  const documents = unique(pages.filter((u) => u.kind === "document").map((u) => u.document));
  // Built from the records themselves, so it can never name an exam or document that has no verified page.
  const coverage = [
    exams.length ? `${t(text.groups.exam)}: ${exams.join(", ")}.` : "",
    documents.length ? `${t(text.groups.document)}: ${documents.join(", ")}.` : "",
    t(msg("Each page covers one requirement, quoted from its official source.")),
  ]
    .filter(Boolean)
    .join(" ");
  const faqs = [
    { question: t(text.hubCoverageQuestion), answer: coverage },
    ...text.hubFaqs.map((f) => ({ question: t(f.question), answer: t(f.answer) })),
  ];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: text.hubTitle,
      description: text.hubDescription,
      url,
      inLanguage: english ? "en" : LOCALE_INFO[locale].tag,
      hasPart: pages.map((u) => ({ "@type": "WebPage", name: u.copy.title, url: `${siteConfig.url}${casePath(u.slug)}` })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t(text.home), item: `${siteConfig.url}${english ? "" : localizePath("/", locale)}` },
        { "@type": "ListItem", position: 2, name: t(text.hub), item: url },
      ],
    },
  ];

  return (
    <div className="mx-auto w-full max-w-5xl space-y-12 pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <header className="space-y-4">
        <Breadcrumbs items={[{ label: t(text.home), href: "/" }, { label: t(text.hub) }]} />
        <h1 className="font-display text-4xl font-extrabold leading-[1.04] tracking-tight text-ink sm:text-5xl">{t(text.hubH1)}</h1>
        <p className="max-w-3xl text-[17px] leading-relaxed text-ink-soft">{t(text.hubIntro)}</p>
      </header>

      {pages.length === 0 && <p className="text-ink-soft">{t(text.hubEmpty)}</p>}

      {KIND_ORDER.map((kind) => {
        const group = pages.filter((u) => u.kind === kind);
        if (group.length === 0) return null;
        return (
          <section key={kind} className="space-y-4">
            <SectionHeading>{t(text.groups[kind])}</SectionHeading>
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
                        <CalendarCheck size={12} aria-hidden="true" /> {t("verified {date}", { date: formatVerified(u.last_verified) })}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      <section className="space-y-4" aria-labelledby="hub-faq">
        <h2 id="hub-faq" className="font-display text-[28px] font-extrabold leading-tight tracking-tight text-ink sm:text-3xl">
          {t(text.hubFaqHeading)}
        </h2>
        <div className="space-y-3">
          {faqs.map((f) => (
            <div key={f.question} className="kp-card space-y-1.5 px-6 py-5">
              <h3 className="font-display text-lg font-extrabold tracking-tight text-ink">{f.question}</h3>
              <p className="leading-relaxed text-ink-soft">{f.answer}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
