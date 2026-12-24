import { BadgeCheck, CalendarCheck, ExternalLink, FileCheck2, ShieldCheck } from "lucide-react";
import { browserRequirements } from "@/lib/tool-tech";
import { authorRef, publisherRef } from "@/lib/schema";

import { siteConfig } from "@/config/site";
import { tools } from "@/config/tools";
import { categoryStyle } from "@/config/category-style";
import { ToolRenderer } from "@/features/tools/ToolRenderer";
import { ToolPreviewProvider } from "@/components/tools/tool-preview-context";
import { valueKindFor } from "@/components/brand/value-art";
import { GuideText, guidePlainText } from "@/components/guides/guide-text";
import { Breadcrumbs, SectionHeading, TagChip } from "@/components/article/article-parts";
import { Steps } from "@/components/article/prose";
import { formatVerified, getUseCase, HUB_SLUG, UC_TEXT as text, casePath, type UseCase } from "@/content/use-cases";
import { getLocale, getT } from "@/i18n/server";
import { DEFAULT_LOCALE, localizePath } from "@/i18n/locales";
import { applyToolTranslation, loadToolTranslations } from "@/i18n/tool-content";
import type { Translate } from "@/i18n/format";
import { I18nExtend } from "@/i18n/client";
import { toolCatalog } from "@/i18n/scoped";

/** JSON-LD for a use-case page: the app, the page (with its verification date), breadcrumbs, steps and FAQs. */
function jsonLd(u: UseCase, t: Translate, homeUrl: string) {
  const copy = u.copy;
  const url = `${siteConfig.url}${casePath(u.slug)}`;
  return [
    {
      "@context": "https://schema.org",
      "@type": ["SoftwareApplication", "WebApplication"],
      name: copy.h1,
      description: copy.description,
      url,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "All (Modern Web Browsers)",
      browserRequirements: browserRequirements(u.tool),
      isAccessibleForFree: true,
      author: authorRef(),
      publisher: publisherRef(),
      inLanguage: "en",
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
    },
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: copy.title,
      description: copy.description,
      url,
      inLanguage: "en",
      dateModified: u.last_verified,
      lastReviewed: u.last_verified,
      citation: { "@type": "CreativeWork", name: u.source_title, url: u.source_url },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t(text.home), item: homeUrl },
        { "@type": "ListItem", position: 2, name: t(text.hub), item: `${siteConfig.url}${casePath()}` },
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

/** The page copy is English data (official rules quoted verbatim); other languages translate the chrome around it. */
export async function UseCasePage({ useCase: u }: { useCase: UseCase }) {
  const locale = await getLocale();
  const t = await getT(locale);
  const english = locale === DEFAULT_LOCALE;
  const copy = u.copy;
  const englishTool = tools.find((x) => x.id === u.tool)!;
  const tool = english ? englishTool : applyToolTranslation(englishTool, (await loadToolTranslations(locale))[englishTool.id]);
  const homeUrl = `${siteConfig.url}${english ? "" : localizePath("/", locale)}`;
  const style = categoryStyle(tool.category);
  const related = u.related.map(getUseCase).filter((r): r is UseCase => r !== undefined);
  const privacy = copy.privacy ?? t(u.kind === "document" ? text.privacyId : text.privacyExam);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-10 pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(u, t, homeUrl)) }} />

      {/* Above the fold: a short header, then the tool already set to the target. */}
      <header className="space-y-3">
        <Breadcrumbs
          items={[
            { label: t(text.home), href: "/" },
            { label: t(text.hub), href: casePath() },
          ]}
        />
        <h1 className="font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-ink sm:text-4xl">{copy.h1}</h1>
        <p className="max-w-3xl text-[16px] leading-relaxed text-ink-soft">
          <GuideText text={copy.intro} />
        </p>
        <ul className="flex flex-wrap gap-2 font-display text-xs font-bold text-ink">
          <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-butter px-3 py-1">
            <FileCheck2 size={13} aria-hidden="true" /> {t(text.target)}: {u.target.label}
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-mint px-3 py-1">
            <CalendarCheck size={13} aria-hidden="true" /> {t(text.lastVerified)}: <time dateTime={u.last_verified}>{formatVerified(u.last_verified)}</time>
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-white px-3 py-1">
            <ShieldCheck size={13} aria-hidden="true" /> {t("No upload")}
          </li>
        </ul>
      </header>

      <section aria-label={tool.name} className="kp-card p-3 sm:p-5">
        <ToolPreviewProvider value={{ kind: valueKindFor(tool.id, tool.category), tone: style.soft, caption: copy.h1 }}>
          <I18nExtend catalog={await toolCatalog(locale, tool.id)}>
            <ToolRenderer toolId={tool.id} toolProps={u.tool_props} />
          </I18nExtend>
        </ToolPreviewProvider>
      </section>

      <section id="official-requirement" className="scroll-mt-20 space-y-4">
        <SectionHeading>{t(text.officialHeading)}</SectionHeading>
        <figure className="kp-card space-y-3 px-6 py-5">
          <p className="font-display text-xs font-bold uppercase tracking-wide text-ink-muted">
            {t(text.officialFor)}: <span className="text-ink">{u.requirement_item}</span>
          </p>
          <blockquote cite={u.source_url}className="border-l-4 border-violet pl-4 text-[16px] leading-relaxed text-ink">
            “{u.requirement_text}”
          </blockquote>
          <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-soft">
            <a href={u.source_url} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 font-semibold text-violet-deep underline decoration-2 underline-offset-[3px]">
              <BadgeCheck size={14} aria-hidden="true" /> {t(text.source)}: {u.source_title} <ExternalLink size={12} aria-hidden="true" />
            </a>
            <span>
              {t(text.lastVerified)}: <time dateTime={u.last_verified}>{formatVerified(u.last_verified)}</time>
            </span>
          </figcaption>
          <p className="text-xs leading-relaxed text-ink-muted">{t(text.officialNote)}</p>
        </figure>
      </section>

      <section id="steps" className="scroll-mt-20 space-y-4">
        <SectionHeading>{t(text.stepsHeading)}</SectionHeading>
        <Steps items={copy.steps.map((s) => ({ title: s.name, text: s.text }))} />
      </section>

      <aside className="relative space-y-2 rounded-2xl border-2 border-ink bg-mint/40 px-6 py-5 shadow-chunky-sm">
        <h2 className="flex items-center gap-2 font-display text-lg font-extrabold tracking-tight text-ink">
          <ShieldCheck size={18} aria-hidden="true" /> {t(text.privacyHeading)}
        </h2>
        <p className="leading-relaxed text-ink-soft">
          <GuideText text={privacy} />
        </p>
      </aside>

      <section id="faq" className="scroll-mt-20 space-y-4">
        <SectionHeading>{t(text.faqHeading)}</SectionHeading>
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
        <SectionHeading>{t(text.relatedHeading)}</SectionHeading>
        <div className="flex flex-wrap gap-2.5">
          {related.map((r) => (
            <TagChip key={r.slug} label={r.copy.h1} href={casePath(r.slug)} />
          ))}
          <TagChip label={t(text.hub)} href={casePath(HUB_SLUG)} />
          <TagChip label={t("Open the full {name} tool", { name: tool.name })} href={tool.href} newTab />
        </div>
      </section>
    </div>
  );
}
