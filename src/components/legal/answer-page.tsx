import { Fragment } from "react";
import { Breadcrumbs } from "@/components/article/article-parts";
import { GuideText as LinkText, guidePlainText } from "@/components/guides/guide-text";
import { PolicyMeta } from "@/components/legal/legal-parts";
import { siteConfig } from "@/config/site";
import { jsonLd } from "@/lib/json-ld";
import { breadcrumbJsonLd } from "@/lib/seo";
import { authorRef, publisherRef } from "@/lib/schema";
import { getLocale, getT } from "@/i18n/server";
import { DEFAULT_LOCALE, LOCALE_INFO, localizePath } from "@/i18n/locales";
import { translatedLocales } from "@/i18n/page-meta";

/**
 * Building blocks for the answer pages (/check-if-pdf-tool-uploads-files,
 * /are-online-pdf-tools-safe, /open-source, /offline-pdf-tools): an H1 with
 * the answer straight under it, numbered steps, and an FAQ that is also
 * emitted as FAQPage JSON-LD. Copy may use `[label](/href)` links,
 * `**bold**` (see GuideText) and `inline code` in backticks.
 */

/** GuideText plus `inline code` in backticks. */
function GuideText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`)/).map((part, i) =>
        part.startsWith("`") && part.endsWith("`") && part.length > 1 ? (
          <code key={i} className="rounded border border-ink/20 bg-cream px-1 py-0.5 font-mono text-[0.9em] text-ink">
            {part.slice(1, -1)}
          </code>
        ) : (
          <Fragment key={i}>
            <LinkText text={part} />
          </Fragment>
        )
      )}
    </>
  );
}

/** Plain text for JSON-LD: no link markup, bold markers or backticks. */
const plain = (text: string) => guidePlainText(text).replace(/`([^`]+)`/g, "$1");

export type Faq = { question: string; answer: string };

/**
 * Article, BreadcrumbList and FAQPage JSON-LD for one answer page. Text props
 * are English source strings (msg()-marked by the page); they are translated here.
 */
export async function AnswerJsonLd({
  path,
  crumb,
  headline,
  description,
  updated,
  faqs,
  extra = [],
}: {
  path: string;
  crumb: string;
  headline: string;
  description: string;
  updated: string;
  faqs: Faq[];
  /** More schema.org nodes for the page's graph (e.g. SoftwareSourceCode). */
  extra?: Record<string, unknown>[];
}) {
  const locale = await getLocale();
  const t = await getT(locale);
  // The page's own language URL once its copy is translated; the English page until then.
  const translated = locale === DEFAULT_LOCALE || (await translatedLocales([headline])).includes(locale);
  const url = `${siteConfig.url}${translated ? localizePath(path, locale) : path}`;
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        url,
        mainEntityOfPage: url,
        headline: t(headline),
        description: t(description),
        dateModified: updated,
        inLanguage: translated ? LOCALE_INFO[locale].tag : "en",
        author: authorRef(),
        publisher: publisherRef(),
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({ "@type": "Question", name: t(f.question), acceptedAnswer: { "@type": "Answer", text: plain(t(f.answer)) } })),
      },
      ...extra,
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(graph) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbJsonLd([{ name: t(crumb), path: translated ? localizePath(path, locale) : path }], { name: t("Home"), path: translated ? localizePath("/", locale) : "/" })) }} />
    </>
  );
}

/** Breadcrumb, H1, the answer-first paragraph and the dated byline. */
export async function AnswerHeader({ crumb, h1, answer, updated }: { crumb: string; h1: string; answer: string; updated: string }) {
  const t = await getT();
  return (
    <div className="space-y-4">
      <Breadcrumbs items={[{ label: t("Home"), href: "/" }, { label: t(crumb) }]} />
      <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-5xl">{t(h1)}</h1>
      <p className="max-w-3xl text-[17px] leading-relaxed text-ink">
        <GuideText text={t(answer)} />
      </p>
      <PolicyMeta updated={updated} />
    </div>
  );
}

/** A numbered list of steps. */
export async function Steps({ steps }: { steps: { name: string; text: string }[] }) {
  const t = await getT();
  return (
    <ol className="space-y-3">
      {steps.map((step, i) => (
        <li key={step.name} className="flex gap-3">
          <span className="kp-tile h-8 w-8 shrink-0 rounded-full bg-butter font-display text-sm font-extrabold">{i + 1}</span>
          <span className="text-[15px] leading-relaxed text-ink-soft">
            <strong className="text-ink">{t(step.name)}.</strong> <GuideText text={t(step.text)} />
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Text with `[label](/href)` links, as a paragraph. */
export async function Rich({ text }: { text: string }) {
  const t = await getT();
  return (
    <p className="text-[16px] leading-[1.75] text-ink-soft">
      <GuideText text={t(text)} />
    </p>
  );
}

/** Bullets whose items may contain links. */
export async function RichBullets({ items }: { items: string[] }) {
  const t = await getT();
  return (
    <ul className="list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-ink-soft marker:text-ink">
      {items.map((item) => (
        <li key={item}>
          <GuideText text={t(item)} />
        </li>
      ))}
    </ul>
  );
}

/** The visible FAQ; pair it with AnswerJsonLd, which emits the same questions as FAQPage. */
export async function AnswerFaq({ faqs }: { faqs: Faq[] }) {
  const t = await getT();
  return (
    <section id="faq" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
      <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">{t("Frequently asked questions")}</h2>
      <div className="divide-y-2 divide-ink/10">
        {faqs.map((f) => (
          <div key={f.question} className="space-y-1.5 py-4 first:pt-0 last:pb-0">
            <h3 className="font-display text-lg font-extrabold tracking-tight text-ink">{t(f.question)}</h3>
            <p className="text-[15px] leading-relaxed text-ink-soft">
              <GuideText text={t(f.answer)} />
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
