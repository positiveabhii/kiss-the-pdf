import * as LucideIcons from "lucide-react";
import { siteConfig } from "@/config/site";
import { pdfToolIds } from "@/config/tools";
import { toolVariants, type ToolVariant } from "@/config/tool-variants";
import { relatedToolsFor } from "@/config/seo/related-tools";
import { categoryStyle } from "@/config/category-style";
import { categoryHref } from "@/config/categories";
import { tools } from "@/config/tools";
import { getGuideForTool } from "@/content/guides";
import { ToolRenderer } from "@/features/tools/ToolRenderer";
import { AI_COVERAGE } from "@/features/tools/ai-kit/coverage";
import { valueKindFor } from "@/components/brand/value-art";
import { GuideText, guidePlainText } from "@/components/guides/guide-text";
import type { ToolDefinition } from "@/types";
import { FavoriteStar, MobileNavButton, RelatedMenu } from "./tool-topbar";
import { ToolAbout, type AboutStep } from "./tool-about";
import { ToolPreviewProvider } from "./tool-preview-context";
import { jsonLd } from "@/lib/json-ld";
import { authorRef, publisherRef } from "@/lib/schema";
import { browserRequirements } from "@/lib/tool-tech";
import { toolDates } from "@/lib/tool-dates";
import { AiButton } from "@/features/tools/ai-kit/AiButton";
import { categoryLabel, categoryName } from "@/config/category-copy";

/**
 * A tool page: structured data, the top bar (category and short tool name),
 * then the first screen: the page's H1 on its own row, the tool itself and
 * the status bar; then the visible about / how-to / FAQ / presets / related
 * section below it.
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
  Security: "SecurityApplication",
  Privacy: "SecurityApplication",
  Utilities: "UtilitiesApplication",
};

export function ToolPageView({
  toolConfig,
  baseId,
  variant,
}: {
  toolConfig: ToolDefinition;
  /** The id of the tool to mount (differs from `toolConfig.id` on a preset variant page). */
  baseId: string;
  variant?: ToolVariant;
}) {
  const homePath = "/";
  const guide = getGuideForTool(baseId);
  const baseTool = tools.find((t) => t.id === baseId);
  const isVariant = toolConfig.id !== baseId;

  // Indexable copy, shown below the tool. A tool without its own steps or FAQ
  // falls back to the matching how-to guide's (the guide pages themselves are gone).
  const aboutBase = toolConfig.introParagraph ?? guide?.summary ?? toolConfig.seoDescription;
  const wordCount = aboutBase.trim().split(/\s+/).length;
  // Tools without their own long intro inherit the short SEO lead plus guide summary and sections so no page is thin.
  const aboutText =
    !isVariant && wordCount < 60 && guide?.summary && !aboutBase.toLowerCase().includes(guide.summary.slice(0, 30).toLowerCase())
      ? `${aboutBase} ${guide.summary}`
      : aboutBase;
  const guideSections =
    !isVariant && wordCount < 60 && guide
      ? guide.sections.filter((s) => s.blocks.some((b) => b.type !== "steps"))
      : [];
  const faqs = toolConfig.faqs?.length ? toolConfig.faqs : (guide?.faqs ?? []);
  const guideSteps: AboutStep[] =
    guide?.sections.flatMap((section) => section.blocks).find((b) => b.type === "steps")?.items.map((i) => ({ name: i.title, text: i.text })) ?? [];
  const steps: AboutStep[] = toolConfig.howTo?.steps ?? guideSteps;
  // Every tool page links to 4–6 related tools: its own picks first, topped up from its category.
  const relatedTools = relatedToolsFor(toolConfig, baseId);

  // Preset pages of this tool (e.g. /compress-pdf-to-100kb), cross-linked from the base tool and from each other.
  const sizeVariants = toolVariants.filter((v) => v.baseToolId === baseId && v.slug !== toolConfig.id);
  const presetsHeading = presetHeading(baseTool ?? toolConfig, isVariant, sizeVariants.length);

  const canonicalUrl = `${siteConfig.url}${toolConfig.href}`;
  // The page's real last change (git history, see scripts/gen-tool-dates.mjs); no date at all when unknown.
  const dates = toolDates(toolConfig.id);
  // A short, server-rendered notice under the H1 (e.g. "Not tax advice. Rates as of …"); presets inherit the base tool's.
  const notice = toolConfig.notice ?? (isVariant ? baseTool?.notice : undefined);
  const updated = toolConfig.updated ?? dates.updated;

  // featureList: the tool's own capability lines when it has them, otherwise what we can state from data.
  const coverage = AI_COVERAGE[baseId];
  const aiActions = coverage && "ai" in coverage ? coverage.ai : [];
  const featureList = [
    "Runs in the browser: files and text are not uploaded",
    "Free, no account or sign-up",
    ...(toolConfig.features ?? baseTool?.features ?? []),
    ...(aiActions.length ? [`Optional AI with your own API key: ${aiActions.join("; ")}`] : []),
  ];

  const jsonLdApp = {
    "@context": "https://schema.org",
    "@type": ["SoftwareApplication", "WebApplication"],
    "name": `${toolConfig.name} - ${siteConfig.name}`,
    "description": toolConfig.seoDescription,
    "url": canonicalUrl,
    "applicationCategory": APP_CATEGORY[toolConfig.category] ?? "UtilitiesApplication",
    "operatingSystem": "All (Modern Web Browsers)",
    "browserRequirements": browserRequirements(baseId),
    "isAccessibleForFree": true,
    "featureList": featureList,
    ...(updated ? { "dateModified": updated } : {}),
    "inLanguage": "en",
    "author": authorRef(),
    "publisher": publisherRef(),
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
        "name": "Home",
        "item": `${siteConfig.url}${homePath === "/" ? "" : homePath}`
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": categoryName(toolConfig.category),
        "item": `${siteConfig.url}${categoryHref(toolConfig.category)}`
      },
      ...(isVariant && baseTool ? [{ "@type": "ListItem", "position": 3, "name": baseTool.name, "item": `${siteConfig.url}${baseTool.href}` }] : []),
      {
        "@type": "ListItem",
        "position": isVariant && baseTool ? 4 : 3,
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
  const jsonLdHowTo = steps.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "name": toolConfig.howTo?.name ?? (toolConfig.seoH2s?.[0] || `How to use ${toolConfig.name}`),
    "description": toolConfig.howTo?.description ?? toolConfig.seoDescription,
    "tool": { "@type": "HowToTool", "name": `${siteConfig.name} ${toolConfig.name}` },
    "step": steps.map((step, i) => ({
      "@type": "HowToStep",
      "position": i + 1,
      "name": step.name,
      "text": guidePlainText(step.text),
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
      {/* Editor top bar: category, short tool name, favorite, related, about. The H1 is the first row of the first screen below. */}
      <div className="sticky top-0 z-20 flex h-[62px] shrink-0 items-center gap-3 border-b-2 border-ink bg-white px-3 sm:px-5">
        <MobileNavButton />
        <span className={`kp-tile hidden h-11 w-11 shrink-0 rounded-xl sm:inline-flex ${style.tile}`}>
          <ToolIcon size={20} strokeWidth={2.2} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="font-mono text-[11px] font-bold uppercase leading-none tracking-[0.14em] text-ink-muted">{categoryLabel(toolConfig.category)}</p>
          <p className="mt-1 truncate font-display text-[17px] font-extrabold uppercase leading-none tracking-tight text-ink sm:text-[19px]">
            {toolConfig.name}
          </p>
        </div>
        <FavoriteStar toolId={baseId} name={toolConfig.name} />
        <div className="hidden sm:block">
          <RelatedMenu related={relatedTools.map((t) => ({ name: t.name, href: t.href }))} />
        </div>
        <div className="ml-auto flex items-center gap-2">
          <a
            href="#about-tool"
            className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-1.5 py-1.5 text-sm font-semibold text-ink-soft underline-offset-4 hover:text-ink hover:underline"
          >
            <LucideIcons.Info size={16} aria-hidden="true" />
            <span className="sm:hidden">About</span>
            <span className="hidden sm:inline">About &amp; FAQ</span>
          </a>
          <span
            className="hidden h-9 items-center gap-2 rounded-lg border-2 border-ink bg-mint px-3 font-mono text-[12px] font-bold uppercase tracking-wider text-ink shadow-chunky-sm lg:flex"
            title={"This tool runs in your browser. Nothing is uploaded."}
          >
            <span className="h-2.5 w-2.5 rounded-full border-2 border-ink" aria-hidden="true" />
            {"Local"}
          </span>
          <AiButton />
        </div>
      </div>

      {/* First screen: the tool, centred in the space under the top bar, with the status bar pinned to its bottom. */}
      <div className="flex min-h-[calc(100dvh-62px)] flex-col">
      {/* The page's single H1, in full: wraps instead of truncating, and stays small so the tool keeps the screen. */}
      <div className="px-3 pt-4 sm:px-5 sm:pt-5">
        <h1 className="mx-auto max-w-6xl text-balance font-display text-[20px] font-extrabold leading-[1.15] tracking-[-0.02em] text-ink sm:text-[24px]">
          {toolConfig.seoH1 || toolConfig.name}
        </h1>
        <p className="mx-auto mt-1 max-w-6xl text-[13.5px] leading-snug text-ink-soft sm:text-[14.5px]">
          {toolConfig.seoSubtitle || toolConfig.description}
        </p>
        {notice && (
          <p className="mx-auto mt-2 flex max-w-6xl items-start gap-1.5 text-[13px] font-medium leading-snug text-ink-soft">
            <LucideIcons.Info size={14} className="mt-0.5 shrink-0 text-ink" aria-hidden="true" />
            <span>
              <GuideText text={notice} />
            </span>
          </p>
        )}
      </div>
      {/* Canvas: the tool, centred in the available space */}
      <div className="flex flex-1 items-center justify-center px-3 pb-4 pt-3 sm:px-5 sm:pb-5 sm:pt-4">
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
        <span className="hidden shrink-0 text-ink-muted sm:block">{"Runs in this browser · nothing uploaded"}</span>
      </div>
      </div>

      <ToolAbout
        tool={toolConfig}
        aboutHeading={toolConfig.seoAboutHeading}
        intro={aboutText}
        guideSections={guideSections}
        steps={steps}
        stepsHeading={toolConfig.seoH2s?.[0] || toolConfig.howTo?.name || `How to use ${toolConfig.name}`}
        faqs={faqs}
        faqHeading={toolConfig.seoH2s?.[1] && toolConfig.seoH2s[1] !== "Frequently Asked Questions" ? toolConfig.seoH2s[1] : `${toolConfig.name}: questions and answers`}
        presets={sizeVariants.map((v) => ({ href: `/${v.slug}`, name: v.definition.name }))}
        presetsHeading={presetsHeading}
        backToBase={isVariant && baseTool ? { href: baseTool.href, name: `Back to ${baseTool.name}` } : undefined}
        related={relatedTools}
        relatedHeading={toolConfig.seoH2s?.[2] || "Related tools"}
        updated={updated}
        changes={dates.changes}
        tables={toolConfig.tables ?? baseTool?.tables}
      />
    </>
  );
}

/** Heading above a tool's preset links, phrased for what the presets are. */
function presetHeading(base: ToolDefinition, isVariant: boolean, count: number): string {
  if (base.presetsHeading) return base.presetsHeading;
  switch (base.id) {
    case "compress-pdf":
      return "Compress PDF to 100 KB, 200 KB, 1 MB or 2 MB";
    case "free-fonts":
      return isVariant ? "More free font families" : `All ${count} free font families`;
    case "premium-font-alternatives":
      return isVariant ? "Free alternatives to other premium fonts" : `Free alternatives to ${count} premium fonts`;
    default:
      return isVariant ? `More ${base.name} presets` : `Ready-made ${base.name} presets`;
  }
}
