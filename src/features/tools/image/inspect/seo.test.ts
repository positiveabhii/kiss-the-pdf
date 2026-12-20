import { describe, expect, it } from "vitest";
import * as lucide from "lucide-react";
import { imagesInspectTools as definitions } from "@/config/toolsets/images-inspect";
import { imagesInspectVariants } from "@/config/toolsets/images-inspect.variants";
import { TOOL_SEO_IMAGES_INSPECT } from "@/config/seo/tool-metadata.images-inspect.data";
import { tools } from "@/config/tools";
import { toolVariants } from "@/config/tool-variants";
import { imageInspectTools as loaders } from "./registry";
import { imageInspectAiCoverage } from "./ai-coverage";
import { imageInspectTemplateCoverage } from "./template-coverage";

/** The page-copy rules from src/features/tools/kit/README.md, enforced for every page in this group. */
const words = (s = "") => s.trim().split(/\s+/).length;
/** Image tools being built alongside this group; links to them are allowed before they land. */
const SIBLINGS = ["compress-image", "resize-image", "image-converter", "crop-image", "rotate-image", "photo-editor", "collage-maker"];
const allIds = new Set([...tools.map((t) => t.id), ...toolVariants.map((v) => v.slug), ...SIBLINGS]);

describe("Image inspect tool definitions", () => {
  it("are unique site-wide and registered with coverage entries", () => {
    const ids = [...tools.map((t) => t.id), ...toolVariants.map((v) => v.slug)];
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    for (const d of definitions) {
      expect(loaders[d.id], d.id).toBeTypeOf("function");
      expect(imageInspectAiCoverage[d.id], d.id).toBeDefined();
      expect(imageInspectTemplateCoverage[d.id], d.id).toBeDefined();
      expect(TOOL_SEO_IMAGES_INSPECT[d.id], d.id).toBeDefined();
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
      for (const f of d.faqs!) for (const m of f.answer.matchAll(/\]\(\/([a-z0-9-]+)\)/g)) expect(allIds.has(m[1]), m[1]).toBe(true);
    });
  }

  for (const v of imagesInspectVariants) {
    it(`variant ${v.slug} follows the SEO rules`, () => {
      expect(definitions.some((d) => d.id === v.baseToolId)).toBe(true);
      const d = v.definition;
      expect(d.seoTitle.length).toBeLessThanOrEqual(48);
      expect(d.seoDescription.length).toBeGreaterThanOrEqual(110);
      expect(d.seoDescription.length).toBeLessThanOrEqual(140);
      expect(words(d.introParagraph)).toBeGreaterThanOrEqual(130);
      expect(words(d.introParagraph)).toBeLessThanOrEqual(200);
      expect(d.howTo!.steps.length).toBeGreaterThanOrEqual(3);
      expect(d.faqs!.length).toBeGreaterThanOrEqual(4);
      for (const f of d.faqs!) for (const m of f.answer.matchAll(/\]\(\/([a-z0-9-]+)\)/g)) expect(allIds.has(m[1]), m[1]).toBe(true);
    });
  }

  it("variant pages don't repeat each other's or the base page's copy", () => {
    const pages = [...definitions, ...imagesInspectVariants.map((v) => v.definition)];
    for (const field of ["seoTitle", "seoDescription", "seoH1", "introParagraph"] as const) {
      const values = pages.map((p) => p[field]);
      expect(values.filter((x, i) => values.indexOf(x) !== i), field).toEqual([]);
    }
  });
});
