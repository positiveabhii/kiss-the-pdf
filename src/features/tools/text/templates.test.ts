import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { DOC_TEMPLATES, hasOwnWriting, placeholderCount } from "./doc-templates";
import { markdownToHtml } from "./md-core";
import { MD_SAMPLE, mdDocument } from "./md-preview";
import { MD_STYLES, mdStyleCss } from "./md-styles";
import { PAGE_FONTS, contrastRatio, onColor } from "./page-fonts";
import { DEFAULT_TEXT_PDF, PDF_FONTS, PDF_UNSUPPORTED_FONTS, buildTextPdf, footerLabel, indentParagraphs } from "./text-pdf";
import { TEXT_PDF_STYLES, applyTextPdfStyle, matchTextPdfStyle } from "./text-pdf-styles";

const unique = (ids: string[]) => new Set(ids).size === ids.length;
const pub = (p: string) => join(process.cwd(), "public", p);
const loadFont = async (url: string) => readFileSync(pub(url));

describe("page fonts", () => {
  it("point at font files that exist", () => {
    for (const f of Object.values(PAGE_FONTS)) {
      if (f.files) {
        expect(existsSync(pub(f.files.regular)), f.files.regular).toBe(true);
        expect(existsSync(pub(f.files.bold)), f.files.bold).toBe(true);
      } else expect(f.standard).toBeTruthy();
    }
  });
  it("computes WCAG contrast", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 0);
    expect(contrastRatio("#ffffff", "#ffffff")).toBeCloseTo(1, 5);
    expect(onColor("#1e3a8a")).toBe("#ffffff");
    expect(onColor("#ffd45c")).toBe("#141414");
  });
});

describe("Markdown document templates", () => {
  it("ships at least 20 unique, grouped templates", () => {
    expect(DOC_TEMPLATES.length).toBeGreaterThanOrEqual(20);
    expect(unique(DOC_TEMPLATES.map((t) => t.id))).toBe(true);
    expect(unique(DOC_TEMPLATES.map((t) => t.name))).toBe(true);
    expect(new Set(DOC_TEMPLATES.map((t) => t.group)).size).toBeGreaterThanOrEqual(5);
  });
  for (const t of DOC_TEMPLATES) {
    it(`${t.id} renders as a real document with placeholders`, () => {
      const r = markdownToHtml(t.body);
      expect(r.html.length).toBeGreaterThan(300);
      expect(r.html).not.toMatch(/<script|on\w+=/i);
      expect(placeholderCount(t.body)).toBeGreaterThan(2);
      expect(t.description.length).toBeLessThanOrEqual(90);
      expect(t.body).not.toMatch(/lorem ipsum/i);
    });
  }
  it("asks before replacing the person's own writing only", () => {
    expect(hasOwnWriting("", MD_SAMPLE)).toBe(false);
    expect(hasOwnWriting(MD_SAMPLE, MD_SAMPLE)).toBe(false);
    expect(hasOwnWriting(DOC_TEMPLATES[3].body, MD_SAMPLE)).toBe(false);
    expect(hasOwnWriting("# My notes", MD_SAMPLE)).toBe(true);
  });
  it("counts placeholders but not links or task boxes", () => {
    expect(placeholderCount("[Name] and [x] and [link](https://a.b) and [Date]")).toBe(2);
  });
});

describe("Markdown print styles", () => {
  it("ships at least 20 unique styles, keeping the original four ids", () => {
    expect(MD_STYLES.length).toBeGreaterThanOrEqual(20);
    expect(unique(MD_STYLES.map((s) => s.id))).toBe(true);
    for (const id of ["clean", "serif", "github", "compact"]) expect(MD_STYLES.some((s) => s.id === id)).toBe(true);
  });
  it("produce different CSS for every style", () => {
    const css = MD_STYLES.map((s) => mdStyleCss(s.id));
    expect(new Set(css).size).toBe(css.length);
  });
  for (const s of MD_STYLES) {
    it(`${s.id} meets WCAG AA and loads only bundled fonts`, () => {
      expect(contrastRatio(s.ink, s.paper)).toBeGreaterThanOrEqual(7);
      expect(contrastRatio(s.muted, s.paper)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(s.accent, s.paper)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(s.preInk, s.preBg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(s.ink, s.soft)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(onColor(s.accent), s.accent)).toBeGreaterThanOrEqual(4.5);
      const css = mdStyleCss(s.id);
      for (const m of css.matchAll(/url\("([^"]+)"\)/g)) {
        expect(m[1].startsWith("/fonts/"), m[1]).toBe(true);
        expect(existsSync(pub(m[1])), m[1]).toBe(true);
      }
      const doc = mdDocument("<h1>T</h1>", { theme: s.id, print: { size: "A4", margin: s.margin, landscape: false } });
      expect(doc).toContain(`font-size:${s.size}px`);
      expect(doc).toContain("@page{size:A4");
    });
  }
});

describe("Text to PDF page styles", () => {
  it("ships at least 20 unique, distinct styles", () => {
    expect(TEXT_PDF_STYLES.length).toBeGreaterThanOrEqual(20);
    expect(unique(TEXT_PDF_STYLES.map((s) => s.id))).toBe(true);
    const sigs = TEXT_PDF_STYLES.map((s) => JSON.stringify(s.options));
    expect(new Set(sigs).size).toBe(sigs.length);
  });
  it("only use fonts the PDF builder can embed", () => {
    for (const s of TEXT_PDF_STYLES) {
      expect(PDF_UNSUPPORTED_FONTS.has(s.options.font), s.id).toBe(false);
      expect(PDF_FONTS.some((f) => f.value === s.options.font), s.id).toBe(true);
    }
  });
  it("keep the title and orientation and are recognised after applying", () => {
    const current = { ...DEFAULT_TEXT_PDF, title: "My notes", landscape: true };
    const s = TEXT_PDF_STYLES.find((x) => x.id === "business-report")!;
    const next = applyTextPdfStyle(current, s);
    expect(next.title).toBe("My notes");
    expect(next.landscape).toBe(true);
    expect(next.header).toBe("band");
    expect(matchTextPdfStyle(next)).toBe("business-report");
    expect(matchTextPdfStyle(DEFAULT_TEXT_PDF)).toBe("everyday");
    expect(matchTextPdfStyle({ ...next, fontSize: 99 })).toBeUndefined();
  });
  it("helpers format page numbers and indents", () => {
    expect(footerLabel("page-of", 2, 9)).toBe("Page 2 of 9");
    expect(footerLabel("dash", 3, 9)).toBe("- 3 -");
    expect(indentParagraphs("One\ncontinued\n\nTwo\n  code", 2)).toBe("  One\n  continued\n\n  Two\n  code");
  });
  for (const s of TEXT_PDF_STYLES) {
    it(`${s.id} is readable and builds a valid PDF`, async () => {
      const o = s.options;
      expect(contrastRatio(o.ink, o.paper)).toBeGreaterThanOrEqual(7);
      expect(contrastRatio(o.accent, o.paper)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(onColor(o.accent), o.accent)).toBeGreaterThanOrEqual(4.5);
      const r = await buildTextPdf("First paragraph of the document.\n\nSecond paragraph. " + "word ".repeat(400), { ...o, title: "Style test", landscape: false }, loadFont);
      expect(new TextDecoder().decode(r.bytes.slice(0, 5))).toBe("%PDF-");
      expect(r.pages).toBeGreaterThanOrEqual(1);
      expect(r.replaced).toBe(0);
    }, 20000);
  }
  it("styles change the generated PDF", async () => {
    const { PDFDocument } = await import("pdf-lib");
    const text = "word ".repeat(1500);
    const pick = (id: string) => TEXT_PDF_STYLES.find((s) => s.id === id)!.options;
    const a = await buildTextPdf(text, { ...pick("server-log"), title: "", landscape: false }, loadFont);
    const b = await buildTextPdf(text, { ...pick("large-print"), title: "", landscape: false }, loadFont);
    expect(b.pages).toBeGreaterThan(a.pages);
    const recipe = await PDFDocument.load((await buildTextPdf("Hi", { ...pick("recipe-card"), title: "Soup", landscape: false }, loadFont)).bytes);
    expect(Math.round(recipe.getPage(0).getWidth())).toBe(420);
  }, 30000);
});
