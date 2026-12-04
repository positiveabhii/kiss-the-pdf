import { describe, expect, it } from "vitest";
import * as lucide from "lucide-react";
import { resumeTools as definitions } from "@/config/toolsets/resume";
import { resumeVariants } from "@/config/toolsets/resume.variants";
import { tools } from "@/config/tools";
import { toolVariants } from "@/config/tool-variants";
import { resumeTools as loaders } from "./registry";
import { resumeAiCoverage } from "./ai-coverage";

/** The page-copy rules from src/features/tools/kit/README.md, enforced for every resume page. */
const words = (s = "") => s.trim().split(/\s+/).length;
const toolIds = new Set(tools.map((t) => t.id));
const allIds = new Set([...toolIds, ...toolVariants.map((v) => v.slug)]);

describe("Resume tool definitions", () => {
  it("are unique site-wide, registered and covered for AI", () => {
    const ids = [...tools.map((t) => t.id), ...toolVariants.map((v) => v.slug)];
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    for (const d of definitions) expect(loaders[d.id], d.id).toBeTypeOf("function");
    for (const id of Object.keys(loaders)) expect(definitions.some((d) => d.id === id), id).toBe(true);
    expect(Object.keys(resumeAiCoverage).sort()).toEqual(definitions.map((d) => d.id).sort());
  });

  for (const d of definitions) {
    it(`${d.id} follows the SEO rules`, () => {
      expect(d.href).toBe(`/${d.id}`);
      expect(d.category).toBe("Business");
      expect(d.seoTitle.length, d.seoTitle).toBeLessThanOrEqual(48);
      expect(d.seoDescription.length, d.seoDescription).toBeGreaterThanOrEqual(110);
      expect(d.seoDescription.length, d.seoDescription).toBeLessThanOrEqual(140);
      expect(d.keywords!.length).toBeGreaterThanOrEqual(6);
      expect(d.keywords!.length).toBeLessThanOrEqual(10);
      expect(words(d.introParagraph), "intro words").toBeGreaterThanOrEqual(130);
      expect(words(d.introParagraph), "intro words").toBeLessThanOrEqual(200);
      expect(d.howTo!.steps.length).toBeGreaterThanOrEqual(3);
      expect(d.howTo!.steps.length).toBeLessThanOrEqual(4);
      expect(d.faqs!.length).toBeGreaterThanOrEqual(4);
      expect(d.faqs!.length).toBeLessThanOrEqual(10);
      expect((lucide as Record<string, unknown>)[d.icon], d.icon).toBeTruthy();
      expect(d.relatedTools!.length).toBeGreaterThanOrEqual(3);
      for (const r of d.relatedTools ?? []) expect(toolIds.has(r), r).toBe(true);
      for (const f of [...d.faqs!, ...d.howTo!.steps.map((s) => ({ answer: s.text }))]) for (const m of f.answer.matchAll(/\]\(\/([a-z0-9-]+)\)/g)) expect(allIds.has(m[1]), m[1]).toBe(true);
      if ("ai" in resumeAiCoverage[d.id]) expect(d.faqs!.some((f) => /\bAI\b/.test(f.question)), "AI FAQ").toBe(true);
    });
  }

  for (const v of resumeVariants) {
    it(`variant ${v.slug} follows the SEO rules`, () => {
      expect(toolIds.has(v.baseToolId)).toBe(true);
      const d = v.definition;
      expect(d.seoTitle.length, d.seoTitle).toBeLessThanOrEqual(48);
      expect(d.seoDescription.length, d.seoDescription).toBeGreaterThanOrEqual(110);
      expect(d.seoDescription.length, d.seoDescription).toBeLessThanOrEqual(140);
      expect(d.keywords!.length).toBeGreaterThanOrEqual(6);
      expect(d.keywords!.length).toBeLessThanOrEqual(10);
      expect(words(d.introParagraph), "intro words").toBeGreaterThanOrEqual(130);
      expect(words(d.introParagraph), "intro words").toBeLessThanOrEqual(200);
      expect(d.howTo!.steps.length).toBeGreaterThanOrEqual(3);
      expect(d.howTo!.steps.length).toBeLessThanOrEqual(4);
      expect(d.faqs!.length).toBeGreaterThanOrEqual(4);
      expect(d.faqs!.length).toBeLessThanOrEqual(10);
      for (const f of d.faqs!) for (const m of f.answer.matchAll(/\]\(\/([a-z0-9-]+)\)/g)) expect(allIds.has(m[1]), m[1]).toBe(true);
    });
  }
});
