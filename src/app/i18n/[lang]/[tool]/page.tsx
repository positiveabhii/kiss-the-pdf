import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { tools } from "@/config/tools";
import { ToolPageView } from "@/components/tools/tool-page-view";
import { TRANSLATED_TOOL_IDS } from "@/i18n/locales";
import { loadLocale, localizedMetadata, localizeTool } from "@/i18n/server";

/**
 * A translated tool page, e.g. /hi/merge-pdf (served here through the rewrite
 * in next.config.ts). Only the tools in TRANSLATED_TOOL_IDS exist: any other
 * slug is a 404 rather than an English page at a localized URL.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return TRANSLATED_TOOL_IDS.map((tool) => ({ tool }));
}

async function resolve(params: PageProps<"/i18n/[lang]/[tool]">["params"]) {
  const { lang, tool: slug } = await params;
  const bundle = await loadLocale(lang);
  const source = tools.find((t) => t.id === slug);
  const toolConfig = bundle && source && localizeTool(source, bundle);
  return bundle && source && toolConfig ? { bundle, source, toolConfig } : undefined;
}

export async function generateMetadata({ params }: PageProps<"/i18n/[lang]/[tool]">): Promise<Metadata> {
  const resolved = await resolve(params);
  if (!resolved) return {};
  const { bundle, source, toolConfig } = resolved;
  return localizedMetadata(bundle, { path: source.href, title: toolConfig.seoTitle, description: toolConfig.seoDescription });
}

export default async function LocalizedToolPage({ params }: PageProps<"/i18n/[lang]/[tool]">) {
  const resolved = await resolve(params);
  if (!resolved) notFound();
  const { bundle, source, toolConfig } = resolved;
  return <ToolPageView toolConfig={toolConfig} baseId={source.id} i18n={bundle.i18n} />;
}
