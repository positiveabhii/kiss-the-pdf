import Link from "next/link";
import * as LucideIcons from "lucide-react";
import { siteConfig } from "@/config/site";
import { pdfToolIds, tools } from "@/config/tools";
import { toolVariants, type ToolVariant } from "@/config/tool-variants";
import { relatedToolsFor } from "@/config/seo/related-tools";
import { categoryStyle } from "@/config/category-style";
import { categoryHref } from "@/config/categories";
import { getGuideForTool } from "@/content/guides";
import { ToolRenderer } from "@/features/tools/ToolRenderer";
import { valueKindFor } from "@/components/brand/value-art";
import { GuideText, guidePlainText } from "@/components/guides/guide-text";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { EN, type I18n } from "@/i18n/core";
import type { MessageKey } from "@/i18n/messages/en";
import type { ToolDefinition } from "@/types";
import { FavoriteStar, MobileNavButton, RelatedMenu } from "./tool-topbar";
import { ToolInfoDrawer } from "./tool-info-drawer";
import { ToolPreviewProvider } from "./tool-preview-context";
import { jsonLd } from "@/lib/json-ld";
import { AiButton } from "@/features/tools/ai-kit/AiButton";

/**
 * A tool page: structured data, the top bar (the page's H1), the tool itself
 * and the status bar. Shared by the English route (app/(app)/[tool]) and the
 * localized one (app/i18n/[lang]/[tool]), which passes a `toolConfig` whose
 * copy and `href` are already in its language, plus that language's `i18n`.
 */
/** schema.org applicationCategory per tool category (Google's documented values). */
const APP_CATEGORY: Partial<Record<string, string>> = {
  Design: "DesignApplication",
  Fonts: "DesignApplication",
  Text: "UtilitiesApplication",
  Social: "MultimediaApplication",
  Developer: "DeveloperApplication",
  Data: "DeveloperApplication",
  Business: "BusinessApplication",
  Utilities: "UtilitiesApplication",
};

export function ToolPageView({
  toolConfig,
  baseId,
  variant,
  i18n = EN,
}: {
  toolConfig: ToolDefinition;
  /** The id of the tool to mount (differs from `toolConfig.id` on a preset variant page). */
  baseId: string;
  variant?: ToolVariant;
  i18n?: I18n;
}) {
  const { t } = i18n;
  const localized = i18n.locale !== EN.locale;
  const homePath = i18n.href("/");
  const guide = getGuideForTool(baseId);

  // Indexable copy. The editor is client-only, so without this the HTML is just
  // the H1. It lives in a drawer so the editor page itself never scrolls.
  const aboutText = toolConfig.introParagraph ?? guide?.summary ?? toolConfig.seoDescription;
  const faqs = toolConfig.faqs?.length ? toolConfig.faqs : (guide?.faqs ?? []);
  // Every tool page links to 4–6 related tools: its own picks first, topped up from its category.
  const relatedTools = relatedToolsFor(toolConfig, baseId).map((tool) => i18n.tool(tool));

  // Preset pages of this tool (e.g. /compress-pdf-to-100kb), cross-linked from the base tool and from each other.
  const sizeVariants = localized ? [] : toolVariants.filter((v) => v.baseToolId === baseId && v.slug !== toolConfig.id);

  const canonicalUrl = `${siteConfig.url}${toolConfig.href}`;

  const jsonLdApp = {
    "@context": "https://schema.org",
    "@type": ["SoftwareApplication", "WebApplication"],
    "name": `${toolConfig.name} - ${siteConfig.name}`,
    "description": toolConfig.seoDescription,
    "url": canonicalUrl,
    "applicationCategory": APP_CATEGORY[toolConfig.category] ?? "UtilitiesApplication",
    "operatingSystem": "All (Modern Web Browsers)",
    "browserRequirements": "Requires JavaScript and WebAssembly enabled.",
    ...(localized ? { "inLanguage": i18n.locale } : {}),
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    }
  };

  const jsonLdBreadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": t("tool.breadcrumbHome"),
        "item": `${siteConfig.url}${homePath === "/" ? "" : homePath}`
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": t(`category.${toolConfig.category}` as MessageKey),
        "item": `${siteConfig.url}${categoryHref(toolConfig.category)}`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": toolConfig.name,
        "item": canonicalUrl
      }
    ]
  };

  const jsonLdFaq = faqs.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map((faq) => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": { "@type": "Answer", "text": guidePlainText(faq.answer) },
    })),
  } : null;

  // The steps as structured data, so search and AI assistants can quote them. English copy only.
  const jsonLdHowTo = toolConfig.howTo && !localized ? {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "name": toolConfig.howTo.name,
    "description": toolConfig.howTo.description,
    "tool": { "@type": "HowToTool", "name": `${siteConfig.name} ${toolConfig.name}` },
    "step": toolConfig.howTo.steps.map((step, i) => ({
      "@type": "HowToStep",
      "position": i + 1,
      "name": step.name,
      "text": step.text,
      "url": canonicalUrl,
    })),
  } : null;

  const style = categoryStyle(toolConfig.category);
  const ToolIcon = ((toolConfig.icon && (LucideIcons[toolConfig.icon as keyof typeof LucideIcons] as React.ElementType)) ||
    LucideIcons.File) as React.ElementType;

  return (
    <>
      {/* Inject Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(jsonLdApp) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(jsonLdBreadcrumbs) }}
      />
      {jsonLdHowTo && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(jsonLdHowTo) }}
        />
      )}
      {jsonLdFaq && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(jsonLdFaq) }} />
      )}
      {/* Editor top bar: category, tool name (the page's single H1), favorite, related, about */}
      <div className="sticky top-0 z-20 flex h-[62px] shrink-0 items-center gap-3 border-b-2 border-ink bg-white px-3 sm:px-5">
        <MobileNavButton />
        <span className={`kp-tile h-11 w-11 shrink-0 rounded-xl ${style.tile}`}>
          <ToolIcon size={20} strokeWidth={2.2} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="font-mono text-[11px] font-bold uppercase leading-none tracking-[0.14em] text-ink-muted">{t(`categoryLabel.${toolConfig.category}` as MessageKey)}</p>
          <h1 className="mt-1 truncate font-display text-[17px] font-extrabold uppercase leading-none tracking-tight text-ink sm:text-[19px]">
            {toolConfig.seoH1 || toolConfig.name}
          </h1>
        </div>
        <FavoriteStar toolId={baseId} name={toolConfig.name} />
        <div className="hidden sm:block">
          <RelatedMenu related={relatedTools.map((t) => ({ name: t.name, href: t.href }))} guide={guide ? { title: guide.title, href: `/guides/${guide.slug}` } : undefined} />
        </div>
        <div className="ml-auto flex items-center gap-2">
        <ToolInfoDrawer title={t("tool.about", { name: toolConfig.name })}>
          <article className="space-y-8 text-ink">
            <section className="space-y-2">
              <h2 className="font-display text-lg font-extrabold tracking-tight">{t("tool.about", { name: toolConfig.name })}</h2>
              <p className="text-sm leading-relaxed text-ink-soft"><GuideText text={aboutText} /></p>
            </section>

            {toolConfig.howTo && (
              <section className="space-y-3">
                <h2 className="font-display text-lg font-extrabold tracking-tight">{toolConfig.seoH2s?.[0] || toolConfig.howTo.name}</h2>
                <ol className="space-y-3">
                  {toolConfig.howTo.steps.map((step, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="kp-tile h-7 w-7 shrink-0 rounded-full bg-butter font-display text-xs font-extrabold">{i + 1}</span>
                      <div>
                        <h3 className="text-sm font-bold">{step.name}</h3>
                        <p className="text-sm text-ink-soft">{step.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {faqs.length > 0 && (
              <section className="space-y-3">
                <h2 className="font-display text-lg font-extrabold tracking-tight">{toolConfig.seoH2s?.[1] || t("tool.faqHeading")}</h2>
                <div className="divide-y-2 divide-ink/10">
                  {faqs.map((faq) => (
                    <div key={faq.question} className="py-3">
                      <h3 className="text-sm font-bold">{faq.question}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-ink-soft"><GuideText text={faq.answer} /></p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {sizeVariants.length > 0 && (
              <section className="space-y-3">
                <h2 className="font-display text-lg font-extrabold tracking-tight">Compress a PDF to a specific size</h2>
                <div className="flex flex-wrap gap-2">
                  {sizeVariants.map((v) => (
                    <Link key={v.slug} href={`/${v.slug}`} className="rounded-full border-2 border-ink bg-white px-3 py-1 text-sm font-semibold shadow-chunky-sm hover:bg-butter-soft">
                      {v.definition.name}
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {!localized && (
              <section>
                <Link href={`/docs/tools/${baseId}`} className="inline-flex items-center gap-1.5 text-sm font-bold text-violet underline decoration-2 underline-offset-4 hover:text-ink">
                  {tools.find((tool) => tool.id === baseId)?.name ?? toolConfig.name}: settings, limits and troubleshooting →
                </Link>
              </section>
            )}

            {relatedTools.length > 0 && (
              <section className="space-y-3">
                <h2 className="font-display text-lg font-extrabold tracking-tight">{toolConfig.seoH2s?.[2] || t("tool.related")}</h2>
                <div className="flex flex-wrap gap-2">
                  {relatedTools.map((t) => (
                    <Link key={t.id} href={t.href} title={t.description} className="rounded-full border-2 border-ink bg-white px-3 py-1 text-sm font-semibold shadow-chunky-sm hover:bg-butter-soft">
                      {t.name}
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </article>
        </ToolInfoDrawer>
          <span
            className="hidden h-9 items-center gap-2 rounded-lg border-2 border-ink bg-mint px-3 font-mono text-[12px] font-bold uppercase tracking-wider text-ink shadow-chunky-sm lg:flex"
            title={t("tool.localTitle")}
          >
            <span className="h-2.5 w-2.5 rounded-full border-2 border-ink" aria-hidden="true" />
            {t("common.local")}
          </span>
          <AiButton />
          <LanguageSwitcher compact />
        </div>
      </div>

      {/* Canvas: the tool, centred in the available space */}
      <div className="flex flex-1 items-center justify-center px-3 py-4 sm:px-5 sm:py-5">
        <div className="w-full max-w-6xl">
          {pdfToolIds.has(baseId) ? (
            <ToolPreviewProvider value={{ kind: valueKindFor(baseId, toolConfig.category), tone: style.soft, caption: toolConfig.description }}>
              <ToolRenderer toolId={baseId} toolProps={variant?.toolProps} />
            </ToolPreviewProvider>
          ) : (
            <ToolRenderer toolId={baseId} toolProps={variant?.toolProps} />
          )}
        </div>
      </div>

      {/* Status bar */}
      <div className="sticky bottom-0 z-10 flex h-9 shrink-0 items-center justify-between gap-4 border-t-2 border-ink bg-white px-4 font-mono text-[12px] text-ink">
        <span className="flex min-w-0 items-center gap-2">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full border-2 border-ink bg-mint" aria-hidden="true" />
          <span className="truncate">{toolConfig.description}</span>
        </span>
        <span className="hidden shrink-0 text-ink-muted sm:block">{t("tool.status")}</span>
      </div>
    </>
  );
}
