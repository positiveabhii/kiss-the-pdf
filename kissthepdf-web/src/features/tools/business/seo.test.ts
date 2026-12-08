import { describe, expect, it } from "vitest";
import * as icons from "lucide-react";
import { businessTools } from "@/config/toolsets/business";
import { businessVariants } from "@/config/toolsets/business.variants";
import { tools } from "@/config/tools";
import { toolVariants } from "@/config/tool-variants";
import { businessTools as loaders } from "./registry";

/** Checks the README's SEO rules on every Business definition and variant. */
const words = (s: string) => s.trim().split(/\s+/).length;
const allIds = new Set([...tools.map((t) => t.id), ...toolVariants.map((v) => v.slug)]);
const links = (s: string) => [...s.matchAll(/\]\(\/([a-z0-9-]+)\)/g)].map((m) => m[1]);
const noEmoji = /\p{Extended_Pictographic}/u;

describe("business definitions", () => {
  it("ids are unique site-wide", () => {
    const ids = [...tools.map((t) => t.id), ...toolVariants.map((v) => v.slug)];
    const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
    expect(dupes).toEqual([]);
  });

  for (const t of businessTools) {
    describe(t.id, () => {
      it("has a component and correct href/category", () => {
        expect(loaders[t.id], "missing registry entry").toBeTypeOf("function");
        expect(t.href).toBe(`/${t.id}`);
        expect(t.category).toBe("Business");
      });
      it("follows SEO limits", () => {
        expect(t.seoTitle.length, t.seoTitle).toBeLessThanOrEqual(48);
        expect(t.seoDescription.length, t.seoDescription).toBeGreaterThanOrEqual(110);
        expect(t.seoDescription.length, t.seoDescription).toBeLessThanOrEqual(140);
        expect(t.keywords?.length ?? 0).toBeGreaterThanOrEqual(6);
        expect(t.keywords?.length ?? 0).toBeLessThanOrEqual(10);
        const w = words(t.introParagraph ?? "");
        expect(w, "introParagraph words").toBeGreaterThanOrEqual(130);
        expect(w, "introParagraph words").toBeLessThanOrEqual(200);
        expect(t.howTo?.steps.length ?? 0).toBeGreaterThanOrEqual(3);
        expect(t.howTo?.steps.length ?? 0).toBeLessThanOrEqual(4);
        expect(t.faqs?.length ?? 0).toBeGreaterThanOrEqual(4);
        expect(t.faqs?.length ?? 0).toBeLessThanOrEqual(10);
        expect(t.seoH2s?.length).toBe(3);
        expect((icons as Record<string, unknown>)[t.icon], `icon ${t.icon}`).toBeTruthy();
      });
      it("links only to existing tools", () => {
        for (const r of t.relatedTools ?? []) expect(allIds.has(r), `related ${r}`).toBe(true);
        expect((t.relatedTools ?? []).length).toBeGreaterThanOrEqual(3);
        for (const f of t.faqs ?? []) for (const l of links(f.answer)) expect(allIds.has(l), `faq link ${l}`).toBe(true);
      });
      it("has no emoji", () => {
        expect(noEmoji.test(JSON.stringify(t))).toBe(false);
      });
    });
  }

  for (const v of businessVariants) {
    describe(`variant ${v.slug}`, () => {
      it("points at a business tool and follows SEO limits", () => {
        expect(businessTools.some((t) => t.id === v.baseToolId)).toBe(true);
        const d = v.definition;
        expect(d.seoTitle.length, d.seoTitle).toBeLessThanOrEqual(48);
        expect(d.seoDescription.length, d.seoDescription).toBeGreaterThanOrEqual(110);
        expect(d.seoDescription.length, d.seoDescription).toBeLessThanOrEqual(140);
        const w = words(d.introParagraph ?? "");
        expect(w).toBeGreaterThanOrEqual(130);
        expect(w).toBeLessThanOrEqual(200);
        expect(d.faqs?.length ?? 0).toBeGreaterThanOrEqual(4);
        for (const f of d.faqs ?? []) for (const l of links(f.answer)) expect(allIds.has(l), `faq link ${l}`).toBe(true);
        expect(noEmoji.test(JSON.stringify(v))).toBe(false);
      });
    });
  }
});
