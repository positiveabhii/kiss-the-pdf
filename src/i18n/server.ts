import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { baseOpenGraph } from "@/lib/og";
import type { ToolDefinition } from "@/types";
import { createI18n, type I18n, type ToolLabel } from "./core";
import { getLocale, isTranslatedToolId, languageAlternates, localizePath, type LocaleInfo } from "./locales";
import type { LocalePack } from "./messages/en";

export interface LocaleBundle {
  info: LocaleInfo;
  pack: LocalePack;
  /** For server components. */
  i18n: I18n;
  /** Tool names and descriptions only: the part of `pack.tools` the client shell needs. */
  toolLabels: Record<string, ToolLabel>;
}

/** Loads a locale's messages on the server. Returns undefined for an unknown code. */
export async function loadLocale(code: string): Promise<LocaleBundle | undefined> {
  const info = getLocale(code);
  if (!info) return undefined;
  const pack = await info.load();
  const toolLabels = Object.fromEntries(
    Object.entries(pack.tools).map(([id, tool]) => [id, { name: tool.name, description: tool.description }])
  );
  return { info, pack, i18n: createI18n(code, pack.messages, toolLabels), toolLabels };
}

/** Open Graph, canonical and hreflang for the localized version of an English path. */
export function localizedMetadata(
  { info }: LocaleBundle,
  page: { path: string; title: string; description: string; absoluteTitle?: boolean }
): Metadata {
  const url = `${siteConfig.url}${localizePath(info.code, page.path)}`;
  const socialTitle = page.absoluteTitle ? page.title : `${page.title} | ${siteConfig.name}`;
  return {
    title: page.absoluteTitle ? { absolute: page.title } : page.title,
    description: page.description,
    alternates: {
      canonical: url,
      languages: languageAlternates(siteConfig.url, page.path),
    },
    openGraph: { ...baseOpenGraph, locale: info.ogLocale, title: socialTitle, description: page.description, url },
    twitter: { card: "summary_large_image", title: socialTitle, description: page.description, images: [siteConfig.ogImage] },
  };
}

/** A tool definition with its copy and link in the bundle's language. */
export function localizeTool(tool: ToolDefinition, { pack, info, i18n }: LocaleBundle): ToolDefinition | undefined {
  if (!isTranslatedToolId(tool.id)) return undefined;
  const text = pack.tools[tool.id];
  return {
    ...tool,
    href: localizePath(info.code, tool.href),
    name: text.name,
    description: text.description,
    seoTitle: text.seoTitle,
    seoDescription: text.seoDescription,
    seoH1: text.h1,
    seoH2s: [text.howTo.title, i18n.t("tool.faqHeading"), i18n.t("tool.related")],
    introParagraph: text.intro,
    howTo: { name: text.howTo.title, description: text.description, steps: text.howTo.steps },
    faqs: text.faqs,
  };
}
