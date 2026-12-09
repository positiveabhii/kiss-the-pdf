import { describe, expect, it } from "vitest";
import { tools } from "@/config/tools";
import { DESCRIPTION_MAX, DESCRIPTION_MIN, TITLE_MAX, fullTitle } from "@/lib/seo";
import { RELATED_MAX, RELATED_MIN, relatedToolsFor } from "./related-tools";
import { TOOL_SEO } from "./tool-metadata";

const has = (text: string | undefined, phrase: string) => !!text && text.toLowerCase().includes(phrase.toLowerCase());

describe("tool search metadata", () => {
  const entries = Object.entries(TOOL_SEO);

  it("only describes tools that exist", () => {
    const ids = new Set(tools.map((t) => t.id));
    expect(entries.filter(([id]) => !ids.has(id)).map(([id]) => id)).toEqual([]);
  });

  it("keeps titles within 60 characters and descriptions within 110–140", () => {
    const bad = entries.flatMap(([id, seo]) => [
      ...(fullTitle(seo.title).length > TITLE_MAX ? [`${id}: title ${fullTitle(seo.title).length}`] : []),
      ...(seo.description.length < DESCRIPTION_MIN || seo.description.length > DESCRIPTION_MAX ? [`${id}: description ${seo.description.length}`] : []),
    ]);
    expect(bad).toEqual([]);
  });

  it("has unique titles, descriptions, H1s and primary keywords", () => {
    for (const field of ["title", "description", "h1", "primaryKeyword"] as const) {
      const seen = new Map<string, string>();
      const dupes: string[] = [];
      for (const [id, seo] of entries) {
        const value = seo[field].toLowerCase();
        if (seen.has(value)) dupes.push(`${field}: ${id} = ${seen.get(value)}`);
        seen.set(value, id);
      }
      expect(dupes).toEqual([]);
    }
  });

  it("puts the primary keyword in the title, the H1 and the first paragraph", () => {
    const byId = new Map(tools.map((t) => [t.id, t]));
    const bad = entries.flatMap(([id, seo]) => {
      const tool = byId.get(id);
      if (!tool) return [];
      const firstSentence = tool.introParagraph?.split(/(?<=[.!?])\s/)[0];
      return [
        ...(has(tool.seoTitle, seo.primaryKeyword) ? [] : [`${id}: title`]),
        ...(has(tool.seoH1, seo.primaryKeyword) ? [] : [`${id}: h1`]),
        ...(has(firstSentence, seo.primaryKeyword) ? [] : [`${id}: first paragraph`]),
      ];
    });
    expect(bad).toEqual([]);
  });

  it("lists three distinct secondary keywords", () => {
    const bad = entries.filter(([, seo]) => new Set([seo.primaryKeyword, ...seo.secondaryKeywords]).size !== 4).map(([id]) => id);
    expect(bad).toEqual([]);
  });
});

describe("related tools", () => {
  it("gives every tool 4–6 related tools, none of them itself", () => {
    const bad = tools.flatMap((tool) => {
      const related = relatedToolsFor(tool);
      const ok = related.length >= RELATED_MIN && related.length <= RELATED_MAX && !related.some((r) => r.id === tool.id) && new Set(related).size === related.length;
      return ok ? [] : [`${tool.id}: ${related.length}`];
    });
    expect(bad).toEqual([]);
  });
});
