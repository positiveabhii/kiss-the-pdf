import { describe, expect, it } from "vitest";
import { tools } from "@/config/tools";
import { format } from "./core";
import { isTranslatedPath, languageAlternates, LOCALES, localizePath, splitLocale, TRANSLATED_TOOL_IDS } from "./locales";
import { en } from "./messages/en";

const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
const enKeys = Object.keys(en).sort() as (keyof typeof en)[];

describe("locale list", () => {
  it("has unique codes that cannot be mistaken for a tool or English", () => {
    const codes = LOCALES.map((l) => l.code);
    expect(new Set(codes).size).toBe(codes.length);
    expect(codes).not.toContain("en");
    for (const code of codes) expect(tools.some((t) => t.id === code)).toBe(false);
  });

  it("translates only tools that exist, and at least 15 of them", () => {
    const ids = new Set(tools.map((t) => t.id));
    for (const id of TRANSLATED_TOOL_IDS) expect(ids.has(id), id).toBe(true);
    expect(new Set(TRANSLATED_TOOL_IDS).size).toBe(TRANSLATED_TOOL_IDS.length);
    expect(TRANSLATED_TOOL_IDS.length).toBeGreaterThanOrEqual(15);
  });
});

describe.each(LOCALES)("messages: $code", (locale) => {
  it("has every English key and no extra ones", async () => {
    const { messages } = await locale.load();
    expect(Object.keys(messages).sort()).toEqual(enKeys);
  });

  it("keeps the {placeholders} of the English source and leaves nothing empty", async () => {
    const { messages } = await locale.load();
    for (const key of enKeys) {
      expect(messages[key].trim(), key).not.toBe("");
      expect(placeholders(messages[key]), key).toEqual(placeholders(en[key]));
    }
  });

  it("translates every listed tool completely", async () => {
    const { tools: translated } = await locale.load();
    expect(Object.keys(translated).sort()).toEqual([...TRANSLATED_TOOL_IDS].sort());
    for (const id of TRANSLATED_TOOL_IDS) {
      const tool = translated[id];
      const strings = [
        tool.name,
        tool.description,
        tool.seoTitle,
        tool.seoDescription,
        tool.h1,
        tool.intro,
        tool.howTo.title,
        ...tool.howTo.steps.flatMap((s) => [s.name, s.text]),
        ...tool.faqs.flatMap((f) => [f.question, f.answer]),
      ];
      for (const s of strings) expect(s.trim(), id).not.toBe("");
      expect(tool.howTo.steps.length, id).toBeGreaterThanOrEqual(3);
      expect(tool.faqs.length, id).toBeGreaterThanOrEqual(3);
      // Search results cut titles and descriptions; keep them inside the usual limits.
      expect(tool.seoTitle.length, `${id} title`).toBeLessThanOrEqual(60);
      expect(tool.seoDescription.length, `${id} description`).toBeLessThanOrEqual(170);
    }
  });

  it("does not reuse a tool name within the locale", async () => {
    const { tools: translated } = await locale.load();
    const names = Object.values(translated).map((t) => t.name);
    expect(new Set(names).size).toBe(names.length);
  });
});

describe("paths", () => {
  it("localizes the home page and translated tools only", () => {
    expect(localizePath("hi", "/")).toBe("/hi");
    expect(localizePath("pt", "/merge-pdf")).toBe("/pt/merge-pdf");
    expect(localizePath("hi", "/#recent")).toBe("/hi#recent");
    expect(localizePath("hi", "/tools#convert")).toBe("/tools#convert");
    expect(localizePath("hi", "/blog")).toBe("/blog");
    expect(localizePath("hi", "/add-polygon")).toBe("/add-polygon");
    expect(localizePath("en", "/merge-pdf")).toBe("/merge-pdf");
    expect(localizePath("hi", "https://example.com/")).toBe("https://example.com/");
    expect(isTranslatedPath("/merge-pdf")).toBe(true);
    expect(isTranslatedPath("/tools")).toBe(false);
  });

  it("reads the locale from public and internal paths", () => {
    expect(splitLocale("/hi/merge-pdf")).toEqual({ locale: "hi", path: "/merge-pdf" });
    expect(splitLocale("/i18n/pt/merge-pdf")).toEqual({ locale: "pt", path: "/merge-pdf" });
    expect(splitLocale("/hi")).toEqual({ locale: "hi", path: "/" });
    expect(splitLocale("/merge-pdf")).toEqual({ locale: "en", path: "/merge-pdf" });
    expect(splitLocale("/")).toEqual({ locale: "en", path: "/" });
  });

  it("lists en, every locale and x-default as hreflang alternates", () => {
    expect(languageAlternates("https://example.com", "/merge-pdf")).toEqual({
      en: "https://example.com/merge-pdf",
      hi: "https://example.com/hi/merge-pdf",
      "pt-BR": "https://example.com/pt/merge-pdf",
      "x-default": "https://example.com/merge-pdf",
    });
    expect(languageAlternates("https://example.com", "/").hi).toBe("https://example.com/hi");
    expect(languageAlternates("https://example.com", "/")["x-default"]).toBe("https://example.com");
  });
});

describe("format", () => {
  it("fills placeholders and leaves unknown ones", () => {
    expect(format("{a} of {b}", { a: 1, b: 2 })).toBe("1 of 2");
    expect(format("{a} {missing}", { a: "x" })).toBe("x {missing}");
    expect(format("plain")).toBe("plain");
  });
});
