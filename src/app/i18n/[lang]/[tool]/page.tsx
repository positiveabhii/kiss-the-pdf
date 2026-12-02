import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { tools } from "@/config/tools";
import { ToolPageView } from "@/components/tools/tool-page-view";
import { UseCaseHub } from "@/components/use-cases/use-case-hub";
import { UseCasePage } from "@/components/use-cases/use-case-page";
import { useCaseMetadata } from "@/components/use-cases/metadata";
import { getUseCase, HUB_SLUG, useCasesIn } from "@/content/use-cases";
import { TRANSLATED_TOOL_IDS } from "@/i18n/locales";
import { loadLocale, localizedMetadata, localizeTool } from "@/i18n/server";

/**
 * A translated tool page, e.g. /hi/merge-pdf (served here through the rewrite
 * in next.config.ts). Only the tools in TRANSLATED_TOOL_IDS exist: any other
 * slug is a 404 rather than an English page at a localized URL.
 *
 * Hindi also has the use-case landing pages and their hub
 * (/hi/government-exam-pdf-tools, /hi/<use-case slug>), see src/content/use-cases.
 */
export const dynamicParams = false;

export function generateStaticParams({ params }: { params: { lang: string } }) {
  const useCasePages = params.lang === "hi" ? [HUB_SLUG, ...useCasesIn("hi").map((u) => u.slug)] : [];
  return [...TRANSLATED_TOOL_IDS, ...useCasePages].map((tool) => ({ tool }));
}

/** The use-case page or hub at this URL, when the locale has one. */
function useCaseRoute(lang: string, slug: string) {
  if (lang !== "hi") return undefined;
  if (slug === HUB_SLUG) return { hub: true as const };
  const useCase = getUseCase(slug);
  return useCase?.hi ? { hub: false as const, useCase } : undefined;
}

async function resolve(params: PageProps<"/i18n/[lang]/[tool]">["params"]) {
  const { lang, tool: slug } = await params;
  const bundle = await loadLocale(lang);
  const source = tools.find((t) => t.id === slug);
  const toolConfig = bundle && source && localizeTool(source, bundle);
  return bundle && source && toolConfig ? { bundle, source, toolConfig } : undefined;
}

export async function generateMetadata({ params }: PageProps<"/i18n/[lang]/[tool]">): Promise<Metadata> {
  const { lang, tool: slug } = await params;
  if (useCaseRoute(lang, slug)) return useCaseMetadata(slug, "hi") ?? {};
  const resolved = await resolve(params);
  if (!resolved) return {};
  const { bundle, source, toolConfig } = resolved;
  return localizedMetadata(bundle, { path: source.href, title: toolConfig.seoTitle, description: toolConfig.seoDescription });
}

export default async function LocalizedToolPage({ params }: PageProps<"/i18n/[lang]/[tool]">) {
  const { lang, tool: slug } = await params;
  const useCase = useCaseRoute(lang, slug);
  if (useCase) return useCase.hub ? <UseCaseHub locale="hi" /> : <UseCasePage useCase={useCase.useCase} locale="hi" />;
  const resolved = await resolve(params);
  if (!resolved) notFound();
  const { bundle, source, toolConfig } = resolved;
  return <ToolPageView toolConfig={toolConfig} baseId={source.id} i18n={bundle.i18n} />;
}
