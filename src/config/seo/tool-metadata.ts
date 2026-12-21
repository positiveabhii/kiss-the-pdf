import type { ToolDefinition } from "@/types";
import { TOOL_SEO_DATA } from "./tool-metadata.data";
import { TOOL_SEO_DATATEXT } from "./tool-metadata.datatext.data";
import { TOOL_SEO_DESIGN } from "./tool-metadata.design.data";
import { TOOL_SEO_DEV } from "./tool-metadata.dev.data";
import { TOOL_SEO_EVERYDAY } from "./tool-metadata.everyday.data";
import { TOOL_SEO_NEWTOOLS } from "./tool-metadata.newtools.data";
import { TOOL_SEO_UTILITIES } from "./tool-metadata.utilities.data";
import { TOOL_SEO_IMAGES } from "./tool-metadata.images.data";
import { TOOL_SEO_AUDIO } from "./tool-metadata.audio.data";
import { TOOL_SEO_VIDEO } from "./tool-metadata.video.data";
import { TOOL_SEO_FOCUS } from "./tool-metadata.focus.data";

/**
 * Search copy for one tool page.
 *
 * - `title` is the <title> without the site name ("{Action} Online Free – No Upload");
 *   the site name is appended when the whole title fits in 60 characters.
 * - `description` is the meta description, 110–140 characters.
 * - `primaryKeyword` appears in the title, the H1 and the first paragraph of the
 *   page; `lead` is the sentence that opens that paragraph when the tool's own
 *   intro does not already contain the keyword.
 *
 * The data lives in tool-metadata.data.ts, one entry per tool id. A tool without
 * an entry keeps the SEO fields from its own definition. `scripts/validate-seo.mjs`
 * and tool-metadata.test.ts enforce the rules.
 */
export type ToolSeo = {
  title: string;
  description: string;
  h1: string;
  subtitle?: string;
  aboutHeading?: string;
  h2s?: [string, string, string];
  primaryKeyword: string;
  secondaryKeywords: [string, string, string];
  lead: string;
};

// One data file per group of categories (PDF in tool-metadata.data.ts), merged here.
export const TOOL_SEO: Record<string, ToolSeo> = {
  ...TOOL_SEO_DATA,
  ...TOOL_SEO_DEV,
  ...TOOL_SEO_DATATEXT,
  ...TOOL_SEO_DESIGN,
  ...TOOL_SEO_EVERYDAY,
  ...TOOL_SEO_UTILITIES,
  ...TOOL_SEO_NEWTOOLS,
  ...TOOL_SEO_IMAGES,
  ...TOOL_SEO_AUDIO,
  ...TOOL_SEO_VIDEO,
  ...TOOL_SEO_FOCUS,
};

const includesPhrase = (text: string | undefined, phrase: string) => !!text && text.toLowerCase().includes(phrase.toLowerCase());

/** The tool with its search copy applied (title, description, H1, keywords, first paragraph). */
export function applyToolSeo(tool: ToolDefinition): ToolDefinition {
  const seo = TOOL_SEO[tool.id];
  if (!seo) return tool;
  const intro = tool.introParagraph;
  return {
    ...tool,
    seoTitle: seo.title,
    seoDescription: seo.description,
    seoH1: seo.h1,
    ...(seo.subtitle ? { seoSubtitle: seo.subtitle } : {}),
    ...(seo.aboutHeading ? { seoAboutHeading: seo.aboutHeading } : {}),
    ...(seo.h2s ? { seoH2s: seo.h2s } : {}),
    keywords: [...new Set([seo.primaryKeyword, ...seo.secondaryKeywords, ...(tool.keywords ?? [])])],
    // The primary keyword must be in the first paragraph: lead with it when the intro's opening sentence lacks it.
    introParagraph: includesPhrase(intro?.split(/(?<=[.!?])\s/)[0], seo.primaryKeyword) ? intro : [seo.lead, intro].filter(Boolean).join(" "),
  };
}
