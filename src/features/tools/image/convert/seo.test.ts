import { describe, expect, it } from "vitest";
import * as lucide from "lucide-react";
import { imagesConvertTools as definitions } from "@/config/toolsets/images-convert";
import { imagesConvertVariants as variants } from "@/config/toolsets/images-convert.variants";
import { TOOL_SEO_IMAGES_CONVERT as seo } from "@/config/seo/tool-metadata.images-convert.data";
import { tools } from "@/config/tools";
import { toolVariants } from "@/config/tool-variants";
import { fullTitle } from "@/lib/seo";
import { imageConvertTools as loaders } from "./registry";
import { imageConvertAiCoverage } from "./ai-coverage";
import { imageConvertTemplateCoverage } from "./template-coverage";

/** The page-copy rules from src/features/tools/kit/README.md, enforced for every page in this group. */
const words = (s = "") => s.trim().split(/\s+/).length;
/** Image tools other builders are adding in parallel; links to them resolve once they land. */
const SIBLINGS = ["compress-image", "photo-editor", "add-watermark-to-image", "add-text-to-image", "collage-maker", "image-to-text", "exif-remover"];
const allIds = new Set([...tools.map((t) => t.id), ...toolVariants.map((v) => v.slug), ...SIBLINGS]);
const links = (text: string) => [...text.matchAll(/\]\(\/([a-z0-9-]+)\)/g)].map((m) => m[1]);
const BANNED = /blazing|revolutionary|seamless|cutting-edge|best-in-class|[\u{1F300}-\u{1FAFF}]/iu;

describe("Images (convert) definitions", () => {
  it("are unique site-wide, registered and covered", () => {
    const ids = [...tools.map((t) => t.id), ...toolVariants.map((v) => v.slug)];
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    for (const d of definitions) {
      expect(loaders[d.id], d.id).toBeTypeOf("function");
      expect(imageConvertAiCoverage[d.id], d.id).toBeDefined();
      expect(imageConvertTemplateCoverage[d.id], d.id).toBeDefined();
      expect(seo[d.id], d.id).toBeDefined();
    }
    for (const id of Object.keys(loaders)) expect(definitions.some((d) => d.id === id), id).toBe(true);
  });

  for (const d of definitions) {
    it(`${d.id} follows the SEO rules`, () => {
      expect(d.href).toBe(`/${d.id}`);
      expect(d.category).toBe("Images");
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
      expect(d.relatedTools!.length).toBeGreaterThanOrEqual(4);
      expect(d.relatedTools!.length).toBeLessThanOrEqual(6);
      expect((lucide as Record<string, unknown>)[d.icon], d.icon).toBeTruthy();
      for (const r of d.relatedTools ?? []) expect(allIds.has(r), r).toBe(true);
      for (const f of d.faqs!) for (const id of links(f.answer)) expect(allIds.has(id), id).toBe(true);
      expect(JSON.stringify(d)).not.toMatch(BANNED);
    });

    it(`${d.id} search copy fits the title and keyword rules`, () => {
      const s = seo[d.id];
      expect(fullTitle(s.title)).toBe(`${s.title} | KissThePDF`);
      expect(s.description.length).toBeGreaterThanOrEqual(110);
      expect(s.description.length).toBeLessThanOrEqual(140);
      const has = (t: string | undefined) => !!t && t.toLowerCase().includes(s.primaryKeyword);
      expect(has(s.title)).toBe(true);
      expect(has(s.h1)).toBe(true);
      expect(has(d.introParagraph!.split(/(?<=[.!?])\s/)[0])).toBe(true);
      expect(new Set([s.primaryKeyword, ...s.secondaryKeywords]).size).toBe(4);
    });
  }

  for (const v of variants) {
    it(`variant ${v.slug} follows the SEO rules`, () => {
      expect(definitions.some((d) => d.id === v.baseToolId)).toBe(true);
      const d = v.definition;
      expect(fullTitle(d.seoTitle)).toBe(`${d.seoTitle} | KissThePDF`);
      expect(d.seoDescription.length).toBeGreaterThanOrEqual(110);
      expect(d.seoDescription.length).toBeLessThanOrEqual(140);
      expect(d.keywords!.length).toBeGreaterThanOrEqual(6);
      expect(words(d.introParagraph)).toBeGreaterThanOrEqual(130);
      expect(words(d.introParagraph)).toBeLessThanOrEqual(200);
      expect(d.faqs!.length).toBeGreaterThanOrEqual(4);
      expect(d.howTo!.steps.length).toBeGreaterThanOrEqual(3);
      for (const f of d.faqs!) for (const id of links(f.answer)) expect(allIds.has(id), id).toBe(true);
      expect(JSON.stringify(d)).not.toMatch(BANNED);
    });
  }

  it("variant titles, descriptions and intros are not reused", () => {
    const all = [...definitions.map((d) => [d.seoTitle, d.seoDescription, d.introParagraph!]), ...variants.map((v) => [v.definition.seoTitle, v.definition.seoDescription, v.definition.introParagraph!])];
    for (let i = 0; i < 3; i++) {
      const col = all.map((r) => r[i].toLowerCase());
      expect(col.filter((x, j) => col.indexOf(x) !== j)).toEqual([]);
    }
    // Intros must differ in substance, not by a swapped format name.
    const firstSentences = variants.map((v) => v.definition.introParagraph!.split(/(?<=[.!?])\s/).slice(1, 3).join(" "));
    expect(new Set(firstSentences).size).toBe(variants.length);
  });
});
