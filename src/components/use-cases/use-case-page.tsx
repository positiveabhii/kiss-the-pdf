import Link from "next/link";
import { BadgeCheck, CalendarCheck, ExternalLink, FileCheck2, Languages, ShieldCheck } from "lucide-react";

import { siteConfig } from "@/config/site";
import { tools } from "@/config/tools";
import { categoryStyle } from "@/config/category-style";
import { ToolRenderer } from "@/features/tools/ToolRenderer";
import { ToolPreviewProvider } from "@/components/tools/tool-preview-context";
import { valueKindFor } from "@/components/brand/value-art";
import { GuideText, guidePlainText } from "@/components/guides/guide-text";
import { Breadcrumbs, SectionHeading, TagChip } from "@/components/blog/article-parts";
import { Steps } from "@/components/blog/blog-block";
import { format } from "@/i18n/core";
import { localizePath } from "@/i18n/locales";
import {
  formatVerified,
  getUseCase,
  HUB_SLUG,
  UC_TEXT,
  useCaseCopy,
  useCasePath,
  type UseCase,
  type UseCaseCopy,
  type UseCaseLocale,
} from "@/content/use-cases";

/** JSON-LD for a use-case page: the app, the page (with its verification date), breadcrumbs, steps and FAQs. */
function jsonLd(u: UseCase, copy: UseCaseCopy, locale: UseCaseLocale) {
  const text = UC_TEXT[locale];
  const url = `${siteConfig.url}${useCasePath(locale, u.slug)}`;
  const homeUrl = locale === "en" ? siteConfig.url : `${siteConfig.url}/${locale}`;
  const lang = locale === "en" ? "en" : "hi";
  return [
    {
      "@context": "https://schema.org",
      "@type": ["SoftwareApplication", "WebApplication"],
      name: copy.h1,
      description: copy.description,
      url,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "All (Modern Web Browsers)",
      browserRequirements: "Requires JavaScript and WebAssembly enabled.",
      inLanguage: lang,
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
    },
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: copy.title,
      description: copy.description,
      url,
      inLanguage: lang,
      dateModified: u.last_verified,
      lastReviewed: u.last_verified,
      citation: { "@type": "CreativeWork", name: u.source_title, url: u.source_url },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: text.home, item: homeUrl },
        { "@type": "ListItem", position: 2, name: text.hub, item: `${siteConfig.url}${useCasePath(locale)}` },
        { "@type": "ListItem", position: 3, name: copy.h1, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: copy.h1,
      description: copy.intro,
      step: copy.steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.name, text: guidePlainText(s.text), url })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: copy.faqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: guidePlainText(f.answer) },
      })),
    },
  ];
}

export function UseCasePage({ useCase: u, locale }: { useCase: UseCase; locale: UseCaseLocale }) {
  const copy = useCaseCopy(u, locale)!;
  const text = UC_TEXT[locale];
  const tool = tools.find((t) => t.id === u.tool)!;
  const style = categoryStyle(tool.category);
  const otherLocale: UseCaseLocale = locale === "en" ? "hi" : "en";
  const hasOther = Boolean(useCaseCopy(u, otherLocale));
  const related = u.related
    .map(getUseCase)
    .filter((r): r is UseCase => r !== undefined)
    .map((r) => ({ slug: r.slug, copy: useCaseCopy(r, locale) }))
    .filter((r): r is { slug: string; copy: UseCaseCopy } => r.copy !== undefined);
  const privacy = copy.privacy ?? (u.kind === "document" ? text.privacyId : text.privacyExam);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-10 pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(u, copy, locale)) }} />

      {/* Above the fold: a short header, then the tool already set to the target. */}
      <header className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Breadcrumbs
            items={[
              { label: text.home, href: locale === "en" ? "/" : `/${locale}` },
              { label: text.hub, href: useCasePath(locale) },
            ]}
          />
          {hasOther && (
            <Link
              href={useCasePath(otherLocale, u.slug)}
              hrefLang={otherLocale}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-white px-3 py-0.5 font-display text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft"
            >
              <Languages size={13} aria-hidden="true" /> {text.otherLanguage}
            </Link>
          )}
        </div>
        <h1 className="font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-ink sm:text-4xl">{copy.h1}</h1>
        <p className="max-w-3xl text-[16px] leading-relaxed text-ink-soft">
          <GuideText text={copy.intro} />
        </p>
        <ul className="flex flex-wrap gap-2 font-display text-xs font-bold text-ink">
          <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-butter px-3 py-1">
            <FileCheck2 size={13} aria-hidden="true" /> {text.target}: {u.target.label}
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-mint px-3 py-1">
            <CalendarCheck size={13} aria-hidden="true" /> {text.lastVerified}: <time dateTime={u.last_verified}>{formatVerified(u.last_verified, locale)}</time>
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-white px-3 py-1">
            <ShieldCheck size={13} aria-hidden="true" /> {locale === "en" ? "No upload" : "बिना अपलोड"}
          </li>
        </ul>
      </header>

      <section aria-label={tool.name} className="kp-card p-3 sm:p-5">
        <ToolPreviewProvider value={{ kind: valueKindFor(tool.id, tool.category), tone: style.soft, caption: copy.h1 }}>
          <ToolRenderer toolId={tool.id} toolProps={u.tool_props} />
        </ToolPreviewProvider>
      </section>

      <section id="official-requirement" className="scroll-mt-20 space-y-4">
        <SectionHeading>{text.officialHeading}</SectionHeading>
        <figure className="kp-card space-y-3 px-6 py-5">
          <p className="font-display text-xs font-bold uppercase tracking-wide text-ink-muted">
            {text.officialFor}: <span className="text-ink">{u.requirement_item}</span>
          </p>
          <blockquote cite={u.source_url} lang="en" className="border-l-4 border-violet pl-4 text-[16px] leading-relaxed text-ink">
            “{u.requirement_text}”
          </blockquote>
          <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-soft">
            <a href={u.source_url} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 font-semibold text-violet-deep underline decoration-2 underline-offset-[3px]">
              <BadgeCheck size={14} aria-hidden="true" /> {text.source}: {u.source_title} <ExternalLink size={12} aria-hidden="true" />
            </a>
            <span>
              {text.lastVerified}: <time dateTime={u.last_verified}>{formatVerified(u.last_verified, locale)}</time>
            </span>
          </figcaption>
          <p className="text-xs leading-relaxed text-ink-muted">{text.officialNote}</p>
        </figure>
      </section>

      <section id="steps" className="scroll-mt-20 space-y-4">
        <SectionHeading>{text.stepsHeading}</SectionHeading>
        <Steps items={copy.steps.map((s) => ({ title: s.name, text: s.text }))} />
      </section>

      <aside className="relative space-y-2 rounded-2xl border-2 border-ink bg-mint/40 px-6 py-5 shadow-chunky-sm">
        <h2 className="flex items-center gap-2 font-display text-lg font-extrabold tracking-tight text-ink">
          <ShieldCheck size={18} aria-hidden="true" /> {text.privacyHeading}
        </h2>
        <p className="leading-relaxed text-ink-soft">
          <GuideText text={privacy} />
        </p>
      </aside>

      <section id="faq" className="scroll-mt-20 space-y-4">
        <SectionHeading>{text.faqHeading}</SectionHeading>
        <div className="space-y-3">
          {copy.faqs.map((f) => (
            <div key={f.question} className="kp-card space-y-1.5 px-6 py-5">
              <h3 className="font-display text-lg font-extrabold tracking-tight text-ink">{f.question}</h3>
              <p className="leading-relaxed text-ink-soft">
                <GuideText text={f.answer} />
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4 border-t-2 border-ink pt-8">
        <SectionHeading>{text.relatedHeading}</SectionHeading>
        <div className="flex flex-wrap gap-2.5">
          {related.map((r) => (
            <TagChip key={r.slug} label={r.copy.h1} href={useCasePath(locale, r.slug)} />
          ))}
          <TagChip label={text.hub} href={useCasePath(locale, HUB_SLUG)} />
          <TagChip label={format(text.openTool, { name: tool.name })} href={localizePath(locale, tool.href)} />
        </div>
      </section>
    </div>
  );
}
