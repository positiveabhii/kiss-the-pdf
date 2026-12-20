import { describe, expect, it } from "vitest";
import * as lucide from "lucide-react";
import { imagesEditTools as definitions } from "@/config/toolsets/images-edit";
import { imagesEditVariants } from "@/config/toolsets/images-edit.variants";
import { TOOL_SEO_IMAGES_EDIT } from "@/config/seo/tool-metadata.images-edit.data";
import { tools } from "@/config/tools";
import { toolVariants } from "@/config/tool-variants";
import { imageEditTools as loaders } from "./registry";
import { imageEditAiCoverage } from "./ai-coverage";
import { imageEditTemplateCoverage } from "./template-coverage";

/** The page-copy rules from src/features/tools/kit/README.md, for every edit image page. */
const words = (s = "") => s.trim().split(/\s+/).length;
const allIds = new Set([...tools.map((t) => t.id), ...toolVariants.map((v) => v.slug)]);
const links = (text: string) => [...text.matchAll(/\]\(\/([a-z0-9-]+)\)/g)].map((m) => m[1]);

describe("edit image tool definitions", () => {
  it("are unique site-wide, registered and covered", () => {
    const ids = [...tools.map((t) => t.id), ...toolVariants.map((v) => v.slug)];
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    for (const d of definitions) {
      expect(loaders[d.id], d.id).toBeTypeOf("function");
      expect(imageEditAiCoverage[d.id], d.id).toBeDefined();
      expect(imageEditTemplateCoverage[d.id], d.id).toBeDefined();
      expect(TOOL_SEO_IMAGES_EDIT[d.id], d.id).toBeDefined();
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
      for (const f of d.faqs!) for (const id of links(f.answer)) expect(allIds.has(id), id).toBe(true);
      const seo = TOOL_SEO_IMAGES_EDIT[d.id];
      expect(d.introParagraph!.split(/(?<=[.!?])\s/)[0].toLowerCase()).toContain(seo.primaryKeyword);
      expect(`${seo.title} | KissThePDF`.length).toBeLessThanOrEqual(60);
    });
  }

  for (const v of imagesEditVariants) {
    it(`variant ${v.slug} follows the SEO rules`, () => {
      expect(definitions.some((d) => d.id === v.baseToolId)).toBe(true);
      const d = v.definition;
      expect(d.seoTitle.length).toBeLessThanOrEqual(48);
      expect(d.seoDescription.length).toBeGreaterThanOrEqual(110);
      expect(d.seoDescription.length).toBeLessThanOrEqual(140);
      expect(words(d.introParagraph)).toBeGreaterThanOrEqual(100);
      expect(words(d.introParagraph)).toBeLessThanOrEqual(200);
      expect(d.howTo!.steps.length).toBeGreaterThanOrEqual(3);
      expect(d.faqs!.length).toBeGreaterThanOrEqual(3);
      for (const f of d.faqs!) for (const id of links(f.answer)) expect(allIds.has(id), id).toBe(true);
    });
  }

  it("variant titles and descriptions are unique site-wide", () => {
    const titles = [...tools.map((t) => t.seoTitle), ...toolVariants.map((v) => v.definition.seoTitle)].map((t) => t.toLowerCase());
    const descs = [...tools.map((t) => t.seoDescription), ...toolVariants.map((v) => v.definition.seoDescription)];
    for (const v of imagesEditVariants) {
      expect(titles.filter((t) => t === v.definition.seoTitle.toLowerCase()).length, v.slug).toBe(1);
      expect(descs.filter((t) => t === v.definition.seoDescription).length, v.slug).toBe(1);
    }
  });
});
