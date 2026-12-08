// Copied from kissthepdf-web/src/features/tools/resume/pdf.ts by scripts/sync-from-web.mjs (source sha256 b81fc4fb3a70).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import type { PDFFont, PDFImage, PDFPage } from "@cantoo/pdf-lib";
import type { FontKey } from "./fonts";
import type { Layout } from "./layout";
import { plain, type Resume } from "./model";

/**
 * Writes a laid-out resume as a PDF with real, selectable text: embedded
 * fonts with a Unicode map (so copy-paste and applicant tracking systems read
 * it), clickable links and document metadata. Draws exactly what the preview
 * shows.
 */

function rgb01(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16);
  if (Number.isNaN(n)) return [0, 0, 0];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

const K = 0.5522847498;

export type PdfFonts = Record<FontKey, Uint8Array | ArrayBuffer>;

export function pdfFileName(r: Resume, ext = "pdf"): string {
  const base = (r.contact.name.trim() || "Resume").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");
  return `${base || "Resume"}-Resume.${ext}`;
}

export async function renderPdf(l: Layout, r: Resume, fonts: PdfFonts): Promise<Uint8Array> {
  const lib = await import("@cantoo/pdf-lib");
  const fontkit = (await import("@pdf-lib/fontkit")).default;
  const { PDFDocument, PDFString, rgb, pushGraphicsState, popGraphicsState, setCharacterSpacing, moveTo, lineTo, appendBezierCurve, closePath, clip, endPath } = lib;
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);

  // Embed each distinct face once. Full fonts, not subsets: pdf-lib's subsetting can drop glyphs in Apple's PDF renderer.
  const used = new Set<FontKey>();
  for (const p of l.pages) for (const op of p.ops) if (op.k === "text") used.add(op.f);
  const byFile = new Map<string, Promise<PDFFont>>();
  const face = {} as Record<FontKey, PDFFont>;
  for (const k of used) {
    const key = `${l.plan[k].slug}/${l.plan[k].weight}`;
    if (!byFile.has(key)) byFile.set(key, doc.embedFont(fonts[k], { subset: false, features: { liga: false, clig: false, dlig: false, calt: false } }));
    face[k] = await byFile.get(key)!;
  }

  const name = r.contact.name.trim();
  doc.setTitle(name ? `${name} – Resume` : "Resume", { showInWindowTitleBar: true });
  if (name) doc.setAuthor(name);
  doc.setSubject(r.contact.title.trim() || "Resume");
  const skills = r.sections.filter((s) => s.kind === "skills" && !s.hidden).flatMap((s) => s.items.flatMap((e) => [e.title, ...e.subtitle.split(",")]));
  const kw = [...new Set(skills.map((s) => plain(s).trim()).filter(Boolean))].slice(0, 30);
  if (kw.length) doc.setKeywords(kw);
  doc.setCreator("KissThePDF Resume Maker");
  doc.setProducer("KissThePDF (pdf-lib)");
  doc.setLanguage("en");
  const now = new Date();
  doc.setCreationDate(now);
  doc.setModificationDate(now);

  const images = new Map<string, Promise<PDFImage | null>>();
  const image = (src: string) => {
    if (!images.has(src)) {
      images.set(
        src,
        (async () => {
          try {
            if (src.startsWith("data:image/png")) return await doc.embedPng(src);
            if (/^data:image\/jpe?g/.test(src)) return await doc.embedJpg(src);
          } catch {
            /* an unreadable photo is skipped rather than failing the resume */
          }
          return null;
        })()
      );
    }
    return images.get(src)!;
  };

  const H = l.height;
  for (const p of l.pages) {
    const page: PDFPage = doc.addPage([l.width, l.height]);
    for (const op of p.ops) {
      switch (op.k) {
        case "rect": {
          const [cr, cg, cb] = rgb01(op.fill);
          if (op.r && op.r > 0.2) {
            const r0 = Math.min(op.r, op.h / 2, op.w / 2);
            const path = `M ${r0} 0 H ${op.w - r0} A ${r0} ${r0} 0 0 1 ${op.w} ${r0} V ${op.h - r0} A ${r0} ${r0} 0 0 1 ${op.w - r0} ${op.h} H ${r0} A ${r0} ${r0} 0 0 1 0 ${op.h - r0} V ${r0} A ${r0} ${r0} 0 0 1 ${r0} 0 Z`;
            page.drawSvgPath(path, { x: op.x, y: H - op.y, color: rgb(cr, cg, cb), borderWidth: 0 });
          } else page.drawRectangle({ x: op.x, y: H - op.y - op.h, width: op.w, height: op.h, color: rgb(cr, cg, cb) });
          break;
        }
        case "line": {
          const [cr, cg, cb] = rgb01(op.c);
          page.drawLine({ start: { x: op.x1, y: H - op.y1 }, end: { x: op.x2, y: H - op.y2 }, thickness: op.w, color: rgb(cr, cg, cb) });
          break;
        }
        case "circle": {
          const fill = op.fill ? rgb01(op.fill) : null;
          const stroke = op.stroke ? rgb01(op.stroke) : null;
          page.drawCircle({
            x: op.cx,
            y: H - op.cy,
            size: op.r,
            color: fill ? rgb(...fill) : undefined,
            borderColor: stroke ? rgb(...stroke) : undefined,
            borderWidth: stroke ? (op.sw ?? 1) : 0,
          });
          break;
        }
        case "text": {
          const [cr, cg, cb] = rgb01(op.c);
          if (op.ls) page.pushOperators(pushGraphicsState(), setCharacterSpacing(op.ls));
          page.drawText(op.s, { x: op.x, y: H - op.y, size: op.size, font: face[op.f], color: rgb(cr, cg, cb) });
          if (op.ls) page.pushOperators(popGraphicsState());
          break;
        }
        case "image": {
          const img = await image(op.src);
          if (!img) break;
          // Cover the box (centre crop), clipped to a circle or rounded square.
          const s = Math.max(op.w / img.width, op.h / img.height);
          const iw = img.width * s;
          const ih = img.height * s;
          const x0 = op.x;
          const y0 = H - op.y - op.h;
          const ops = [pushGraphicsState()];
          if (op.round) {
            const cx = x0 + op.w / 2;
            const cy = y0 + op.h / 2;
            const rr = op.w / 2;
            ops.push(
              moveTo(cx + rr, cy),
              appendBezierCurve(cx + rr, cy + rr * K, cx + rr * K, cy + rr, cx, cy + rr),
              appendBezierCurve(cx - rr * K, cy + rr, cx - rr, cy + rr * K, cx - rr, cy),
              appendBezierCurve(cx - rr, cy - rr * K, cx - rr * K, cy - rr, cx, cy - rr),
              appendBezierCurve(cx + rr * K, cy - rr, cx + rr, cy - rr * K, cx + rr, cy)
            );
          } else ops.push(moveTo(x0, y0), lineTo(x0 + op.w, y0), lineTo(x0 + op.w, y0 + op.h), lineTo(x0, y0 + op.h));
          ops.push(closePath(), clip(), endPath());
          page.pushOperators(...ops);
          page.drawImage(img, { x: x0 + (op.w - iw) / 2, y: y0 + (op.h - ih) / 2, width: iw, height: ih });
          page.pushOperators(popGraphicsState());
          break;
        }
        case "link": {
          if (!/^(https?:|mailto:|tel:)/i.test(op.url)) break;
          const annot = doc.context.obj({
            Type: "Annot",
            Subtype: "Link",
            Rect: [op.x, H - op.y - op.h, op.x + op.w, H - op.y],
            Border: [0, 0, 0],
            A: { Type: "Action", S: "URI", URI: PDFString.of(op.url) },
          });
          page.node.addAnnot(doc.context.register(annot));
          break;
        }
      }
    }
  }
  return doc.save();
}
