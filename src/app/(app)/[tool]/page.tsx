import { notFound } from "next/navigation";
import { tools } from "@/config/tools";
import { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { ToolRenderer } from "@/features/tools/ToolRenderer";
import { getToolVariant, toolVariants, type ToolVariant } from "@/config/tool-variants";
import { getGuideForTool } from "@/content/guides";
import type { ToolDefinition } from "@/types";
import Link from "next/link";
import * as LucideIcons from "lucide-react";
import { categoryStyle } from "@/config/category-style";
import { valueKindFor } from "@/components/brand/value-art";
import { FavoriteStar, MobileNavButton, RelatedMenu } from "@/components/tools/tool-topbar";
import { ToolPreviewProvider } from "@/components/tools/tool-preview-context";
import { GuideText, guidePlainText } from "@/components/guides/guide-text";
import { ToolInfoDrawer } from "@/components/tools/tool-info-drawer";

interface Props {
  params: Promise<{
    tool: string;
  }>;
}

/**
 * A route is either a tool (/merge-pdf) or a preset variant of one
 * (/compress-pdf-to-100kb), which renders the base tool with preset props.
 */
function resolve(slug: string):
  | { toolConfig: ToolDefinition; baseId: string; variant?: ToolVariant }
  | undefined {
  const tool = tools.find((t) => t.id === slug);
  if (tool) return { toolConfig: tool, baseId: tool.id };
  const variant = getToolVariant(slug);
  const base = variant && tools.find((t) => t.id === variant.baseToolId);
  if (!variant || !base) return undefined;
  return {
    toolConfig: { ...base, ...variant.definition, id: variant.slug, href: `/${variant.slug}`, seoH2s: undefined },
    baseId: base.id,
    variant,
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const toolConfig = resolve(resolvedParams.tool)?.toolConfig;
  if (!toolConfig) {
    return {
      title: `Tool Not Found | ${siteConfig.name}`,
    };
  }

  const canonicalUrl = `${siteConfig.url}${toolConfig.href}`;

  return {
    title: toolConfig.seoTitle,
    description: toolConfig.seoDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${toolConfig.seoTitle} | ${siteConfig.name}`,
      description: toolConfig.seoDescription,
      url: canonicalUrl,
      siteName: siteConfig.name,
      images: [
        {
          url: siteConfig.ogImage.startsWith("http") ? siteConfig.ogImage : `${siteConfig.url}${siteConfig.ogImage}`,
          width: 1200,
          height: 630,
          alt: `${toolConfig.seoTitle} | ${siteConfig.name}`,
        },
      ],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${toolConfig.seoTitle} | ${siteConfig.name}`,
      description: toolConfig.seoDescription,
      images: [siteConfig.ogImage.startsWith("http") ? siteConfig.ogImage : `${siteConfig.url}${siteConfig.ogImage}`],
    },
  };
}

export function generateStaticParams() {
  return [...tools.map((tool) => ({ tool: tool.id })), ...toolVariants.map((v) => ({ tool: v.slug }))];
}

export default async function ToolPage({ params }: Props) {
  const resolvedParams = await params;
  const resolved = resolve(resolvedParams.tool);

  if (!resolved) {
    notFound();
  }
  const { toolConfig, baseId, variant } = resolved;
  const guide = getGuideForTool(baseId);

  // Indexable copy. The editor is client-only, so without this the HTML is just
  // the H1. It lives in a drawer so the editor page itself never scrolls.
  const aboutText = toolConfig.introParagraph ?? guide?.summary ?? toolConfig.seoDescription;
  const faqs = toolConfig.faqs?.length ? toolConfig.faqs : (guide?.faqs ?? []);
  const relatedTools = (
    toolConfig.relatedTools?.length
      ? toolConfig.relatedTools.map((id) => tools.find((t) => t.id === id))
      : tools.filter((t) => t.category === toolConfig.category && t.id !== baseId).slice(0, 8)
  ).filter((t): t is ToolDefinition => t !== undefined);

  const canonicalUrl = `${siteConfig.url}${toolConfig.href}`;

  const jsonLdApp = {
    "@context": "https://schema.org",
    "@type": ["SoftwareApplication", "WebApplication"],
    "name": `${toolConfig.name} - ${siteConfig.name}`,
    "description": toolConfig.seoDescription,
    "url": canonicalUrl,
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All (Modern Web Browsers)",
    "browserRequirements": "Requires JavaScript and WebAssembly enabled.",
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
        "item": siteConfig.url
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Tools",
        "item": `${siteConfig.url}/tools`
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

  const style = categoryStyle(toolConfig.category);
  const ToolIcon = ((toolConfig.icon && (LucideIcons[toolConfig.icon as keyof typeof LucideIcons] as React.ElementType)) ||
    LucideIcons.File) as React.ElementType;

  return (
    <>
      {/* Inject Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdApp) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdBreadcrumbs) }}
      />
      {jsonLdFaq && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdFaq) }} />
      )}
      {/* Editor top bar: category, tool name (the page's single H1), favorite, related, about */}
      <div className="sticky top-0 z-20 flex h-[62px] shrink-0 items-center gap-3 border-b-2 border-ink bg-white px-3 sm:px-5">
        <MobileNavButton />
        <span className={`kp-tile h-11 w-11 shrink-0 rounded-xl ${style.tile}`}>
          <ToolIcon size={20} strokeWidth={2.2} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="font-mono text-[11px] font-bold uppercase leading-none tracking-[0.14em] text-ink-muted">{style.label}</p>
          <h1 className="mt-1 truncate font-display text-[17px] font-extrabold uppercase leading-none tracking-tight text-ink sm:text-[19px]">
            {toolConfig.seoH1 || toolConfig.name}
          </h1>
        </div>
        <FavoriteStar toolId={baseId} name={toolConfig.name} />
        <div className="hidden sm:block">
          <RelatedMenu related={relatedTools.map((t) => ({ name: t.name, href: t.href }))} guide={guide ? { title: guide.title, href: `/guides/${guide.slug}` } : undefined} />
        </div>
        <div className="ml-auto flex items-center gap-2">
        <ToolInfoDrawer title={`About ${toolConfig.name}`}>
          <article className="space-y-8 text-ink">
            <section className="space-y-2">
              <h2 className="font-display text-lg font-extrabold tracking-tight">About {toolConfig.name}</h2>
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
                <h2 className="font-display text-lg font-extrabold tracking-tight">{toolConfig.seoH2s?.[1] || "Frequently asked questions"}</h2>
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

            {relatedTools.length > 0 && (
              <section className="space-y-3">
                <h2 className="font-display text-lg font-extrabold tracking-tight">{toolConfig.seoH2s?.[2] || "Related tools"}</h2>
                <div className="flex flex-wrap gap-2">
                  {relatedTools.map((t) => (
                    <Link key={t.id} href={t.href} className="rounded-full border-2 border-ink bg-white px-3 py-1 text-sm font-semibold shadow-chunky-sm hover:bg-butter-soft">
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
            title="This tool runs in your browser. Nothing is uploaded."
          >
            <span className="h-2.5 w-2.5 rounded-full border-2 border-ink" aria-hidden="true" />
            Local
          </span>
        </div>
      </div>

      {/* Canvas: the tool, centred in the available space */}
      <div className="flex flex-1 items-center justify-center px-3 py-6 sm:px-8 sm:py-8">
        <div className="w-full max-w-5xl">
          <ToolPreviewProvider value={{ kind: valueKindFor(baseId, toolConfig.category), tone: style.soft, caption: toolConfig.description }}>
            <ToolRenderer toolId={baseId} toolProps={variant?.toolProps} />
          </ToolPreviewProvider>
        </div>
      </div>

      {/* Status bar */}
      <div className="sticky bottom-0 z-10 flex h-9 shrink-0 items-center justify-between gap-4 border-t-2 border-ink bg-white px-4 font-mono text-[12px] text-ink">
        <span className="flex min-w-0 items-center gap-2">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full border-2 border-ink bg-mint" aria-hidden="true" />
          <span className="truncate">{toolConfig.description}</span>
        </span>
        <span className="hidden shrink-0 text-ink-muted sm:block">Runs in this browser · nothing uploaded</span>
      </div>
    </>
  );
}
