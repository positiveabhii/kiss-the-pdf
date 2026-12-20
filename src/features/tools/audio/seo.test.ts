import { describe, expect, it } from "vitest";
import * as lucide from "lucide-react";
import { audioTools as definitions } from "@/config/toolsets/audio";
import { audioVariants } from "@/config/toolsets/audio.variants";
import { TOOL_SEO_AUDIO } from "@/config/seo/tool-metadata.audio.data";
import { tools } from "@/config/tools";
import { toolVariants } from "@/config/tool-variants";
import { fullTitle, TITLE_MAX } from "@/lib/seo";
import { audioTools as loaders } from "./registry";

/** The page-copy rules from src/features/tools/kit/README.md, enforced for every Audio page. */
const words = (s = "") => s.trim().split(/\s+/).length;
const has = (text: string | undefined, phrase: string) => !!text && text.toLowerCase().includes(phrase.toLowerCase());
const allIds = new Set([...tools.map((t) => t.id), ...toolVariants.map((v) => v.slug)]);
const links = (text = "") => [...text.matchAll(/\]\(\/([a-z0-9-]+)\)/g)].map((m) => m[1]);

describe("Audio tool definitions", () => {
  it("are unique site-wide and registered", () => {
    const ids = [...tools.map((t) => t.id), ...toolVariants.map((v) => v.slug)];
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    for (const d of definitions) expect(loaders[d.id], d.id).toBeTypeOf("function");
    for (const id of Object.keys(loaders)) expect(definitions.some((d) => d.id === id), id).toBe(true);
  });

  for (const d of definitions) {
    it(`${d.id} follows the SEO rules`, () => {
      expect(d.href).toBe(`/${d.id}`);
      expect(d.category).toBe("Audio");
      expect(d.status).toBe("implemented");
      expect(d.seoTitle.length).toBeLessThanOrEqual(48);
      expect(d.seoDescription.length).toBeGreaterThanOrEqual(110);
      expect(d.seoDescription.length).toBeLessThanOrEqual(140);
      expect(d.keywords!.length).toBeGreaterThanOrEqual(6);
      expect(d.keywords!.length).toBeLessThanOrEqual(10);
      expect(words(d.introParagraph)).toBeGreaterThanOrEqual(130);
      expect(words(d.introParagraph)).toBeLessThanOrEqual(200);
      expect(d.howTo!.steps.length).toBeGreaterThanOrEqual(3);
      expect(d.howTo!.steps.length).toBeLessThanOrEqual(4);
      expect(d.faqs!.length).toBeGreaterThanOrEqual(4);
      expect(d.faqs!.length).toBeLessThanOrEqual(6);
      expect(d.features!.length).toBeGreaterThanOrEqual(3);
      expect(d.features!.length).toBeLessThanOrEqual(6);
      expect((lucide as Record<string, unknown>)[d.icon], d.icon).toBeTruthy();
      for (const r of d.relatedTools ?? []) expect(allIds.has(r), r).toBe(true);
      for (const id of [...links(d.introParagraph), ...d.faqs!.flatMap((f) => links(f.answer))]) expect(allIds.has(id), id).toBe(true);
    });

    it(`${d.id} has search copy that fits its page`, () => {
      const seo = TOOL_SEO_AUDIO[d.id];
      expect(seo, d.id).toBeDefined();
      expect(fullTitle(seo.title).length).toBeLessThanOrEqual(TITLE_MAX);
      expect(seo.description.length).toBeGreaterThanOrEqual(110);
      expect(seo.description.length).toBeLessThanOrEqual(140);
      expect(has(seo.title, seo.primaryKeyword), "title").toBe(true);
      expect(has(seo.h1, seo.primaryKeyword), "h1").toBe(true);
      expect(has(d.introParagraph?.split(/(?<=[.!?])\s/)[0], seo.primaryKeyword), "first sentence").toBe(true);
      expect(has(seo.lead, seo.primaryKeyword), "lead").toBe(true);
      expect(new Set([seo.primaryKeyword, ...seo.secondaryKeywords]).size).toBe(4);
    });
  }

  it("describes only Audio tools in TOOL_SEO_AUDIO", () => {
    expect(Object.keys(TOOL_SEO_AUDIO).filter((id) => !definitions.some((d) => d.id === id))).toEqual([]);
  });

  for (const v of audioVariants) {
    it(`variant ${v.slug} follows the SEO rules`, () => {
      expect(definitions.some((d) => d.id === v.baseToolId)).toBe(true);
      const d = v.definition;
      expect(d.seoTitle.length).toBeLessThanOrEqual(48);
      expect(d.seoDescription.length).toBeGreaterThanOrEqual(110);
      expect(d.seoDescription.length).toBeLessThanOrEqual(140);
      expect(words(d.introParagraph)).toBeGreaterThanOrEqual(100);
      expect(words(d.introParagraph)).toBeLessThanOrEqual(200);
      expect(d.faqs!.length).toBeGreaterThanOrEqual(3);
      for (const id of [...links(d.introParagraph), ...d.faqs!.flatMap((f) => links(f.answer))]) expect(allIds.has(id), id).toBe(true);
    });
  }
});
