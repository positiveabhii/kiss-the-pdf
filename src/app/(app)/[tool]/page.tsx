import { notFound } from "next/navigation";
import { tools } from "@/config/tools";
import { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { pageMetadata, toolOgImage } from "@/lib/seo";
import { getToolVariant, toolVariants, type ToolVariant } from "@/config/tool-variants";
import type { ToolDefinition } from "@/types";
import { ToolPageView } from "@/components/tools/tool-page-view";
import { getUseCase, useCases } from "@/content/use-cases";
import { UseCasePage } from "@/components/use-cases/use-case-page";
import { caseMetadata } from "@/components/use-cases/metadata";
import { isIndexable } from "@/config/seo/index-policy";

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
    toolConfig: { ...base, ...variant.definition, id: variant.slug, href: `/${variant.slug}`, seoH2s: undefined, seoSubtitle: undefined, seoAboutHeading: undefined },
    baseId: base.id,
    variant,
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  // Use-case landing pages (/compress-neet-…-pdf) share this single-segment route.
  const useCaseMeta = caseMetadata(resolvedParams.tool);
  if (useCaseMeta) return useCaseMeta;
  const resolved = resolve(resolvedParams.tool);
  if (!resolved) {
    return {
      title: { absolute: `Page Not Found (404) | ${siteConfig.name}` },
    };
  }
  const { toolConfig, variant } = resolved;

  return pageMetadata({
    title: toolConfig.seoTitle,
    description: toolConfig.seoDescription,
    path: toolConfig.href,
    // The tool's own search phrases only (see the note on siteConfig.keywords).
    keywords: toolConfig.keywords,
    image: toolOgImage(toolConfig.id, toolConfig.name),
    // Kept out of the index and the sitemap by src/config/seo/index-policy.ts.
    noindex: !isIndexable(resolvedParams.tool, variant?.baseToolId),
  });
}

export function generateStaticParams() {
  return [
    ...tools.map((tool) => ({ tool: tool.id })),
    ...toolVariants.map((v) => ({ tool: v.slug })),
    ...useCases.map((u) => ({ tool: u.slug })),
  ];
}

export default async function ToolPage({ params }: Props) {
  const resolvedParams = await params;
  const useCase = getUseCase(resolvedParams.tool);
  if (useCase) return <UseCasePage useCase={useCase} />;
  const resolved = resolve(resolvedParams.tool);

  if (!resolved) {
    notFound();
  }
  const { toolConfig, baseId, variant } = resolved;
  return <ToolPageView toolConfig={toolConfig} baseId={baseId} variant={variant} />;
}
