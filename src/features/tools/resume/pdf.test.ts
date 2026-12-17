import { describe, expect, it } from "vitest";
import { PDFDocument, PDFName, PDFDict, PDFArray, PDFString } from "pdf-lib";
import { EXAMPLE_BY_ID, EXAMPLES } from "./examples";
import { layoutResume, planFor } from "./layout";
import { pdfFileName, renderPdf } from "./pdf";
import { bytesFor, facesFor } from "./test-fonts";
import { TEMPLATES } from "./templates";
import type { Resume } from "./model";

async function pdfFor(r: Resume) {
  const plan = planFor(r);
  const l = layoutResume(r, facesFor(plan));
  return { l, bytes: await renderPdf(l, r, bytesFor(plan)) };
}

/** Text of every page as pdf.js (and so most ATS parsers and browsers) extracts it. */
async function extract(bytes: Uint8Array): Promise<string[]> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const task = pdfjs.getDocument({ data: bytes.slice(), useSystemFonts: false });
  const doc = await task.promise;
  const pages: string[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const tc = await (await doc.getPage(i)).getTextContent();
    let out = "";
    let lastY: number | null = null;
    for (const it of tc.items as { str: string; transform: number[]; hasEOL?: boolean }[]) {
      const y = it.transform[5];
      if (lastY !== null && Math.abs(y - lastY) > 2) out += "\n";
      else if (out && !out.endsWith(" ") && !it.str.startsWith(" ")) out += " ";
      out += it.str;
      lastY = y;
    }
    pages.push(out.replace(/[ \t]+/g, " "));
  }
  await task.destroy();
  return pages;
}

describe("PDF export", () => {
  it("writes real, extractable text in reading order (ATS template)", async () => {
    const r = EXAMPLE_BY_ID.get("software-engineer")!.build();
    const { bytes } = await pdfFor(r);
    const [text] = await extract(bytes);
    expect(text).toContain("Ishaan Kulkarni");
    expect(text).toContain("ishaan.kulkarni@example.com");
    expect(text).toContain("EXPERIENCE");
    expect(text).toContain("Senior Software Engineer");
    expect(text).toContain("Apr 2022 – Present");
    // Whole sentences survive wrapping (no glyph soup, ligatures or missing spaces).
    expect(text.replace(/\n/g, " ")).toContain("Re-architected checkout pricing into a cached Go service, cutting p95 latency from 820 ms to 190 ms");
    expect(text).toContain("₹14 lakh");
    // Headings come before their content.
    expect(text.indexOf("EXPERIENCE")).toBeLessThan(text.indexOf("Kestrel Commerce"));
    expect(text.indexOf("SKILLS")).toBeLessThan(text.indexOf("Elasticsearch"));
  });

  it.each(["modern-minimal", "exec-boardroom", "academic-research", "exec-serif"])(
    "extracts complete section headings before their content in %s",
    async (id) => {
      const r = EXAMPLE_BY_ID.get("software-engineer")!.build();
      const t = TEMPLATES.find((template) => template.id === id)!;
      const { bytes } = await pdfFor({ ...r, settings: { ...r.settings, template: t.id, font: t.font, headingFont: "" } });
      const lines = (await extract(bytes)).join("\n").split("\n").map((line) => line.trim());
      for (const heading of ["SUMMARY", "EXPERIENCE", "CERTIFICATIONS"]) expect(lines).toContain(heading);
      expect(lines.indexOf("EXPERIENCE")).toBeLessThan(lines.findIndex((line) => line.includes("Kestrel Commerce")));
    },
  );

  it("sets metadata and clickable links", async () => {
    const r = EXAMPLE_BY_ID.get("data-analyst")!.build();
    const { bytes } = await pdfFor(r);
    const pdf = await PDFDocument.load(bytes);
    expect(pdf.getTitle()).toBe("Meera Iyer – Resume");
    expect(pdf.getAuthor()).toBe("Meera Iyer");
    expect(pdf.getCreator()).toContain("KissThePDF");
    expect(pdf.getKeywords()).toContain("Power BI");
    const annots = pdf.getPage(0).node.lookup(PDFName.of("Annots"), PDFArray);
    const uris = annots.asArray().map((ref) => {
      const a = pdf.context.lookup(ref, PDFDict).lookup(PDFName.of("A"), PDFDict);
      return (a.lookup(PDFName.of("URI")) as PDFString).decodeText();
    });
    expect(uris).toContain("mailto:meera.iyer@example.com");
    expect(uris).toContain("https://linkedin.com/in/meera-iyer-data");
    expect(uris).toContain("https://github.com/meera-data/aqi-explorer");
  });

  it("keeps every word of a two-column resume extractable", async () => {
    const r = EXAMPLE_BY_ID.get("digital-marketer")!.build();
    const { bytes } = await pdfFor(r);
    const text = (await extract(bytes)).join("\n");
    for (const w of ["Kavya Nair", "Google Ads", "Saffron & Sage", "ROAS improved from 2.1x to 3.4x", "Malayalam"]) expect(text).toContain(w);
  });

  it("renders every template without missing glyphs", async () => {
    const base = EXAMPLES[0].build();
    for (const t of TEMPLATES) {
      const r = { ...base, settings: { ...base.settings, template: t.id, font: t.font, headingFont: "" } };
      const { l, bytes } = await pdfFor(r);
      expect(l.missing, t.id).toEqual([]);
      const pdf = await PDFDocument.load(bytes);
      expect(pdf.getPageCount(), t.id).toBe(l.pages.length);
    }
  }, 60_000);

  it("names the file after the person", () => {
    const r = EXAMPLE_BY_ID.get("teacher")!.build();
    expect(pdfFileName(r)).toBe("Hannah-Brooks-Resume.pdf");
    expect(pdfFileName({ ...r, contact: { ...r.contact, name: "" } }, "docx")).toBe("Resume-Resume.docx");
  });
});
