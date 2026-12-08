import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { PDFDocument } from "@cantoo/pdf-lib";
import { EXAMPLES } from "@web/features/tools/resume/examples";
import { layoutResume, planFor } from "@web/features/tools/resume/layout";
import { renderPdf } from "@web/features/tools/resume/pdf";
import { TEMPLATES } from "@web/features/tools/resume/templates";
import { bytesFor, facesFor } from "@web/features/tools/resume/test-fonts";
import { bundledFontPath } from "../font-paths";
import { PAGE_FONTS } from "../text-pdf/page-fonts";
import { buildTextPdf, DEFAULT_TEXT_PDF } from "../text-pdf/text-pdf";
import { TEXT_PDF_STYLES, applyTextPdfStyle } from "../text-pdf/text-pdf-styles";

const nodeLoader = async (p: string) => {
  const local = bundledFontPath(p);
  if (!local) throw new Error(`not bundled: ${p}`);
  return new Uint8Array(readFileSync(join(process.cwd(), local)));
};

describe("resume PDFs with the bundled fonts", () => {
  it("renders every template (with its own font) as a PDF with real text", async () => {
    const base = EXAMPLES[0].build();
    for (const t of TEMPLATES) {
      const r = { ...base, settings: { ...base.settings, template: t.id, font: t.font, headingFont: "", accent: t.accent } };
      const plan = planFor(r);
      const l = layoutResume(r, facesFor(plan));
      expect(l.missing, t.id).toEqual([]);
      const bytes = await renderPdf(l, r, bytesFor(plan));
      const doc = await PDFDocument.load(bytes);
      expect(doc.getPageCount(), t.id).toBe(l.pages.length);
      expect(doc.getTitle()).toContain(base.contact.name);
    }
  }, 120_000);
});

describe("text to PDF with the bundled fonts", () => {
  it("builds every page style whose font ships in the app", async () => {
    const usable = TEXT_PDF_STYLES.filter((s) => {
      const f = PAGE_FONTS[s.options.font];
      return f.standard || (f.files && bundledFontPath(f.files.regular) && bundledFontPath(f.files.bold));
    });
    expect(usable.length).toBeGreaterThan(20);
    for (const s of usable) {
      const o = applyTextPdfStyle({ ...DEFAULT_TEXT_PDF, title: "Notes" }, s);
      const r = await buildTextPdf("Café meeting with Zoë on Friday.\n\n€42.50 → €45.90\n" + "Long line ".repeat(200), o, nodeLoader);
      expect(r.pages, s.id).toBeGreaterThanOrEqual(1);
      expect((await PDFDocument.load(r.bytes)).getPageCount(), s.id).toBe(r.pages);
    }
  }, 60_000);
});
