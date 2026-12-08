import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import fontkit from "@pdf-lib/fontkit";
import { PDFDict, PDFDocument, PDFName, PDFRawStream, StandardFonts, decodePDFRawStream, degrees } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";
import { pageFrame } from "@web/features/tools/forms/ops/geometry";
import { exportEdits, readExistingNotes, type FontLoader } from "../export";
import { boxLocalToUser } from "../geometry";
import { fieldSpec, type EditObject, type Family } from "../model";
import { encodePng } from "../png";
import { layoutText, resolveText, textPathData, type Face } from "../text";

const root = fileURLToPath(new URL("../../../../", import.meta.url));
const FILES: Record<Family, [string, string]> = {
  sans: ["assets/fonts/NotoSans-Regular.ttf", "assets/fonts/NotoSans-Bold.ttf"],
  serif: ["assets/fonts/pdf/source-serif-4/SourceSerif4-Regular.ttf", "assets/fonts/pdf/source-serif-4/SourceSerif4-Bold.ttf"],
  mono: ["assets/fonts/pdf/source-code-pro/SourceCodePro-Regular.ttf", "assets/fonts/pdf/source-code-pro/SourceCodePro-Bold.ttf"],
};
const fonts: FontLoader = async (family, bold) => new Uint8Array(readFileSync(root + FILES[family][bold ? 1 : 0]));
const face = (family: Family, bold = false) => fontkit.create(readFileSync(root + FILES[family][bold ? 1 : 0])) as unknown as Face;

async function samplePdf() {
  const d = await PDFDocument.create();
  const helv = await d.embedFont(StandardFonts.Helvetica);
  const p0 = d.addPage([595, 842]);
  p0.drawText("Original text", { x: 50, y: 700, size: 12, font: helv });
  d.addPage([842, 595]).setRotation(degrees(90));
  const p2 = d.addPage([300, 400]);
  p2.setMediaBox(-40, -60, 300, 400);
  p2.setRotation(degrees(180));
  d.addPage([400, 400]).setRotation(degrees(270));
  return d.save();
}

const base = { opacity: 1 } as const;

function allKinds(page: number): EditObject[] {
  return [
    { ...base, id: `t${page}`, page, type: "text", x: 40, y: 40, w: 0, h: 0, angle: 15, text: "Total ₹ 1,250\nПривет Ωμέγα é", family: "serif", bold: false, italic: true, size: 14, color: "#112233", align: "center" },
    { ...base, id: `i${page}`, page, type: "image", x: 60, y: 120, w: 40, h: 20, assetId: "png1", lockAspect: true },
    { ...base, id: `r${page}`, page, type: "rect", x: 20, y: 200, w: 80, h: 40, stroke: "#ff0000", fill: "#00ff00", strokeWidth: 2, angle: 30 },
    { ...base, id: `e${page}`, page, type: "ellipse", x: 120, y: 200, w: 60, h: 30, stroke: "#0000ff", fill: null, strokeWidth: 1.5 },
    { ...base, id: `w${page}`, page, type: "whiteout", x: 10, y: 10, w: 30, h: 10, fill: "#ffffff" },
    { id: `h${page}`, page, opacity: 0.4, type: "highlight", x: 40, y: 260, w: 120, h: 14, color: "#ffd400" },
    { ...base, id: `l${page}`, page, type: "arrow", a: { x: 10, y: 300 }, b: { x: 150, y: 320 }, stroke: "#000000", strokeWidth: 2 },
    { ...base, id: `u${page}`, page, type: "underline", a: { x: 10, y: 330 }, b: { x: 150, y: 330 }, stroke: "#0000ff", strokeWidth: 1.2 },
    { ...base, id: `p${page}`, page, type: "polygon", points: [{ x: 200, y: 50 }, { x: 250, y: 90 }, { x: 180, y: 100 }], stroke: "#000000", fill: "#cccccc", strokeWidth: 1 },
    { ...base, id: `k${page}`, page, type: "ink", points: [{ x: 10, y: 10 }, { x: 20, y: 30 }, { x: 35, y: 15 }, { x: 50, y: 40 }], smooth: true, stroke: "#333333", strokeWidth: 2 },
    { ...base, id: `n${page}`, page, type: "note", kind: page % 2 ? "comment" : "sticky", x: 200, y: 200, contents: `Note on page ${page + 1} ✓`, author: "Asha", color: "#ffd400", createdAt: "2026-12-01T10:00:00Z" },
  ];
}

const png = encodePng({ width: 2, height: 2, data: new Uint8Array([255, 0, 0, 255, 0, 255, 0, 128, 0, 0, 255, 255, 255, 255, 255, 0]) });

describe("text layout (preview = PDF)", () => {
  it("measures lines exactly as pdf-lib does with the embedded font", async () => {
    const doc = await PDFDocument.create();
    doc.registerFontkit(fontkit);
    for (const fam of ["sans", "serif", "mono"] as Family[]) {
      const f = face(fam);
      const font = await doc.embedFont(await fonts(fam, false), { subset: false });
      const text = "Invoice ₹ 1,250 — Привет";
      const ours = layoutText(f, text, 13, "left").lines[0].width;
      expect(ours).toBeCloseTo(font.widthOfTextAtSize(text, 13), 6);
    }
  });

  it("keeps ₹, Greek and Cyrillic, replaces scripts that need shaping, and falls back to Sans", () => {
    const r = resolveText("₹ Ωж नमस्ते", face("serif"), face("sans"));
    expect(r.text.startsWith("₹ Ωж ")).toBe(true);
    expect(r.replaced).toContain("न");
    expect(r.text).not.toMatch(/[ऀ-ॿ]/);
    // A face missing a letter the fallback has → the whole text switches to the fallback.
    const tiny: Face = { ...face("serif"), hasGlyphForCodePoint: (cp: number) => cp < 128, layout: (t: string) => face("serif").layout(t), unitsPerEm: 1000, ascent: 900, descent: -200 };
    const f = resolveText("₹10", tiny, face("sans"));
    expect(f.usedFallback).toBe(true);
    expect(f.replaced).toEqual([]);
  });

  it("builds glyph outlines for the on-screen preview", () => {
    const f = face("sans");
    const layout = layoutText(f, "Hi ₹", 20, "left");
    const d = textPathData(f, layout, 20, 10, 10, true);
    expect(d.length).toBeGreaterThan(50);
    expect(d).toMatch(/^M/);
  });
});

describe("exporting edits", () => {
  it("writes every kind of object on rotated, offset and mixed-size pages", async () => {
    const input = await samplePdf();
    const objects = [0, 1, 2, 3].flatMap(allKinds);
    const r = await exportEdits(input, objects, { images: { png1: { bytes: png, kind: "png", width: 2, height: 2 } }, fonts });
    expect(r.drawn).toBe(40);
    expect(r.annotations).toBe(4);
    expect(r.warnings).toEqual([]);
    const out = await PDFDocument.load(r.bytes);
    expect(out.getPageCount()).toBe(4);
    for (const p of out.getPages()) expect(p.node.Annots()?.size()).toBe(1);
    const notes = await readExistingNotes(r.bytes);
    expect(notes.map((n) => n.contents)).toEqual(["Note on page 1 ✓", "Note on page 2 ✓", "Note on page 3 ✓", "Note on page 4 ✓"]);
    expect(notes[0].author).toBe("Asha");
  });

  it("writes each box with the matrix that puts it where it was on screen", async () => {
    const input = await samplePdf();
    const rect: EditObject = { ...base, id: "r", page: 1, type: "rect", x: 20, y: 200, w: 80, h: 40, stroke: null, fill: "#00ff00", strokeWidth: 0, angle: 30 };
    const r = await exportEdits(input, [rect], { images: {}, fonts });
    const doc = await PDFDocument.load(r.bytes);
    const page = doc.getPage(1);
    const expected = boxLocalToUser(pageFrame(page), rect as never);
    const contents = page.node.Contents()!;
    const streams = "asArray" in contents ? (contents as unknown as { asArray(): unknown[] }).asArray().map((ref) => doc.context.lookup(ref as never)) : [contents];
    const text = streams
      .filter((s): s is PDFRawStream => s instanceof PDFRawStream)
      .map((s) => Buffer.from(decodePDFRawStream(s).decode()).toString("latin1"))
      .join("\n");
    const cms = [...text.matchAll(/([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+) cm/g)].map((m) => m.slice(1).map(Number));
    expect(cms.some((m) => m.every((v, i) => Math.abs(v - expected[i]) < 1e-3))).toBe(true);
  });

  it("embeds the font with the letters used (₹, Cyrillic, accents)", async () => {
    const input = await samplePdf();
    const t: EditObject = { ...base, id: "t", page: 0, type: "text", x: 40, y: 40, w: 0, h: 0, text: "₹ Привет é", family: "sans", bold: true, italic: false, size: 14, color: "#000000", align: "left" };
    const r = await exportEdits(input, [t], { images: {}, fonts });
    const doc = await PDFDocument.load(r.bytes);
    const fontFiles = [...doc.context.enumerateIndirectObjects()]
      .map(([, o]) => o)
      .filter((o): o is PDFDict => o instanceof PDFDict && o.get(PDFName.of("Type")) === PDFName.of("FontDescriptor"))
      .map((d) => d.lookup(PDFName.of("FontFile2")))
      .filter((s): s is PDFRawStream => s instanceof PDFRawStream);
    expect(fontFiles.length).toBe(1);
    const embedded = fontkit.create(Buffer.from(decodePDFRawStream(fontFiles[0]).decode()));
    for (const ch of "₹Приветé") expect(embedded.glyphForCodePoint(ch.codePointAt(0)!).path.toSVG().length).toBeGreaterThan(0);
  });

  it("adds real form fields and refuses to save nothing", async () => {
    const input = await samplePdf();
    const field: EditObject = { ...base, id: "f", page: 1, type: "field", x: 50, y: 50, w: 150, h: 22, spec: fieldSpec("text", "Full name") };
    const sig: EditObject = { ...base, id: "s", page: 0, type: "field", x: 50, y: 500, w: 150, h: 40, spec: fieldSpec("signature", "Sign here") };
    const r = await exportEdits(input, [field, sig], { images: {}, fonts });
    expect(r.fields).toBe(2);
    const out = await PDFDocument.load(r.bytes);
    expect(out.getForm().getFields().map((f) => f.getName()).sort()).toEqual(["Full name", "Sign here"]);
    await expect(exportEdits(input, [], { images: {}, fonts })).rejects.toThrow(/nothing to save/);
  });

  it("warns about characters it can't write instead of failing", async () => {
    const input = await samplePdf();
    const t: EditObject = { ...base, id: "t", page: 0, type: "text", x: 40, y: 40, w: 0, h: 0, text: "नमस्ते Hello", family: "sans", bold: false, italic: false, size: 14, color: "#000000", align: "left" };
    const r = await exportEdits(input, [t], { images: {}, fonts });
    expect(r.warnings.join(" ")).toMatch(/replaced with "\?"/);
  });
});
