import { describe, expect, it } from "vitest";
import * as lucide from "lucide-react";
import { socialTools as definitions } from "@/config/toolsets/social";
import { socialVariants } from "@/config/toolsets/social.variants";
import { tools } from "@/config/tools";
import { toolVariants } from "@/config/tool-variants";
import { socialTools as loaders } from "./registry";

/** The page-copy rules from src/features/tools/kit/README.md, enforced for every Social page. */
const words = (s = "") => s.trim().split(/\s+/).length;
const allIds = new Set([...tools.map((t) => t.id), ...toolVariants.map((v) => v.slug)]);

describe("Social tool definitions", () => {
  it("are unique site-wide and registered", () => {
    const ids = [...tools.map((t) => t.id), ...toolVariants.map((v) => v.slug)];
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    for (const d of definitions) expect(loaders[d.id], d.id).toBeTypeOf("function");
    for (const id of Object.keys(loaders)) expect(definitions.some((d) => d.id === id), id).toBe(true);
  });

  for (const d of definitions) {
    it(`${d.id} follows the SEO rules`, () => {
      expect(d.href).toBe(`/${d.id}`);
      expect(d.category).toBe("Social");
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
      expect((lucide as Record<string, unknown>)[d.icon], d.icon).toBeTruthy();
      for (const r of d.relatedTools ?? []) expect(allIds.has(r), r).toBe(true);
      for (const f of d.faqs!) for (const m of f.answer.matchAll(/\]\(\/([a-z0-9-]+)\)/g)) expect(allIds.has(m[1]), m[1]).toBe(true);
    });
  }

  for (const v of socialVariants) {
    it(`variant ${v.slug} follows the SEO rules`, () => {
      expect(definitions.some((d) => d.id === v.baseToolId)).toBe(true);
      const d = v.definition;
      expect(d.seoTitle.length).toBeLessThanOrEqual(48);
      expect(d.seoDescription.length).toBeGreaterThanOrEqual(110);
      expect(d.seoDescription.length).toBeLessThanOrEqual(140);
      expect(words(d.introParagraph)).toBeGreaterThanOrEqual(100);
      expect(words(d.introParagraph)).toBeLessThanOrEqual(200);
      expect(d.faqs!.length).toBeGreaterThanOrEqual(3);
      for (const f of d.faqs!) for (const m of f.answer.matchAll(/\]\(\/([a-z0-9-]+)\)/g)) expect(allIds.has(m[1]), m[1]).toBe(true);
    });
  }
});
