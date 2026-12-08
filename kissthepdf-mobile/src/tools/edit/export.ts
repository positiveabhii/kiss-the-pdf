import fontkit from "@pdf-lib/fontkit";
import {
  BlendMode,
  LineCapStyle,
  LineJoinStyle,
  PDFHexString,
  PDFName,
  PDFString,
  concatTransformationMatrix,
  popGraphicsState,
  pushGraphicsState,
  rgb,
  setLineJoin,
  type PDFDocument,
  type PDFFont,
  type PDFImage,
  type PDFPage,
} from "@cantoo/pdf-lib";
import { loadPdf, UserFacingError } from "@web/features/tools/core/pdf-io";
import { addFormFields, type DesignField } from "@web/features/tools/forms/ops/add-fields";
import { pageFrame, visualRectToUser, type PageFrame } from "@web/features/tools/forms/ops/geometry";
import { isolatePageContent } from "@web/features/tools/forms/ops/pdf-objects";
import { arrowHead, inkPathData } from "./draw";
import { boxLocalToUser, compose, frameMatrix, tidy, type Box, type Mat } from "./geometry";
import { hexToRgb, NOTE_ICON, type EditObject, type Family, type FieldObj, type NoteObj } from "./model";
import { ITALIC_SLANT, layoutText, resolveText, type Face } from "./text";

/**
 * Writes editor objects into the PDF. Pure (bytes in, bytes out) so it runs
 * and is tested in Node.
 *
 * Everything except notes and form fields is drawn into the page content as
 * vectors (text with an embedded font, shapes and ink as paths), so it shows
 * in every viewer and prints. Notes/comments become real /Text annotations and
 * form fields real AcroForm fields.
 *
 * Each object is drawn inside `q … cm … Q` with the matrix from geometry.ts
 * that takes its own upright drawing space to PDF user space, which handles
 * /Rotate, crop-box offsets and the object's own turn in one place.
 */

export type ImageAsset = { bytes: Uint8Array; kind: "png" | "jpg"; width: number; height: number };
export type FontLoader = (family: Family, bold: boolean) => Promise<Uint8Array>;

export type ExportOptions = {
  images: Record<string, ImageAsset>;
  fonts: FontLoader;
  now?: Date;
};

export type ExportResult = { bytes: Uint8Array; warnings: string[]; drawn: number; annotations: number; fields: number };

const color = (hex: string) => {
  const c = hexToRgb(hex);
  return rgb(c.r, c.g, c.b);
};
const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

/** Y-down drawing (SVG-style paths) inside a `cm`: pdf-lib's drawSvgPath flips y, this flips it back. */
const FLIP_Y: Mat = [1, 0, 0, -1, 0, 0];

function withMatrix(page: PDFPage, m: Mat, draw: () => void) {
  const t = tidy(m);
  page.pushOperators(pushGraphicsState(), concatTransformationMatrix(t[0], t[1], t[2], t[3], t[4], t[5]));
  draw();
  page.pushOperators(popGraphicsState());
}

type LoadedFace = { face: Face; bytes: Uint8Array };

export async function exportEdits(input: Uint8Array, objects: EditObject[], opts: ExportOptions): Promise<ExportResult> {
  if (objects.some((o) => o.type === "redact")) throw new Error("Redaction boxes are applied by Redact PDF, not drawn.");
  const doc = await loadPdf(input);
  doc.registerFontkit(fontkit);
  const pages = doc.getPages();
  const warnings: string[] = [];
  const replaced = new Set<string>();
  let fallbackUsed = false;
  let drawn = 0;
  let annotations = 0;

  const faces = new Map<string, Promise<LoadedFace>>();
  const face = (family: Family, bold: boolean) => {
    const key = `${family}${bold ? "b" : ""}`;
    let p = faces.get(key);
    if (!p) {
      p = opts.fonts(family, bold).then((bytes) => ({ bytes, face: fontkit.create(bytes) as unknown as Face }));
      faces.set(key, p);
    }
    return p;
  };
  const embedded = new Map<Uint8Array, Promise<PDFFont>>();
  const embed = (f: LoadedFace) => {
    let p = embedded.get(f.bytes);
    if (!p) {
      // Whole font: pdf-lib's subsetter breaks on Noto Sans (and drops glyphs from some faces).
      p = doc.embedFont(f.bytes, { subset: false });
      embedded.set(f.bytes, p);
    }
    return p;
  };
  const imageCache = new Map<string, Promise<PDFImage>>();
  const image = (id: string, a: ImageAsset) => {
    let p = imageCache.get(id);
    if (!p) {
      p = a.kind === "png" ? doc.embedPng(a.bytes) : doc.embedJpg(a.bytes);
      imageCache.set(id, p);
    }
    return p;
  };

  const isolated = new Set<number>();
  const fields: DesignField[] = [];

  for (const o of objects) {
    const page = pages[o.page];
    if (!page) continue;
    if (o.type === "field") {
      fields.push(toDesignField(o));
      continue;
    }
    if (!isolated.has(o.page)) {
      isolatePageContent(doc, page);
      isolated.add(o.page);
    }
    const frame = pageFrame(page);
    const opacity = clamp01(o.opacity);

    switch (o.type) {
      case "text": {
        const primary = await face(o.family, o.bold);
        const fallback = await face("sans", o.bold);
        const r = resolveText(o.text, primary.face, fallback.face);
        r.replaced.forEach((c) => replaced.add(c));
        if (r.usedFallback) fallbackUsed = true;
        if (!r.text.trim()) break;
        const used = r.usedFallback ? fallback : primary;
        const font = await embed(used);
        const layout = layoutText(used.face, r.text, o.size, o.align);
        const box: Box = { x: o.x, y: o.y, w: layout.w, h: layout.h, angle: o.angle };
        withMatrix(page, boxLocalToUser(frame, box), () => {
          for (const line of layout.lines) {
            if (!line.text.trim()) continue;
            const yb = layout.h - line.baseline;
            const draw = () => page.drawText(line.text, { x: line.dx, y: yb, size: o.size, font, color: color(o.color), opacity });
            if (o.italic) withMatrix(page, [1, 0, ITALIC_SLANT, 1, -ITALIC_SLANT * yb, 0], draw);
            else draw();
          }
        });
        drawn++;
        break;
      }
      case "image": {
        const a = opts.images[o.assetId];
        if (!a) {
          warnings.push("An image couldn't be found and was left out.");
          break;
        }
        const img = await image(o.assetId, a);
        withMatrix(page, boxLocalToUser(frame, o), () => page.drawImage(img, { x: 0, y: 0, width: o.w, height: o.h, opacity }));
        drawn++;
        break;
      }
      case "rect":
      case "whiteout":
      case "highlight": {
        const fill = o.type === "highlight" ? o.color : o.fill;
        const stroke = o.type === "rect" && o.stroke && o.strokeWidth > 0 ? { c: o.stroke, w: o.strokeWidth } : null;
        withMatrix(page, boxLocalToUser(frame, o), () =>
          page.drawRectangle({
            x: 0,
            y: 0,
            width: o.w,
            height: o.h,
            ...(fill ? { color: color(fill) } : {}),
            ...(stroke ? { borderColor: color(stroke.c), borderWidth: stroke.w } : { borderWidth: 0 }),
            opacity,
            borderOpacity: opacity,
            ...(o.type === "highlight" ? { blendMode: BlendMode.Multiply } : {}),
          })
        );
        drawn++;
        break;
      }
      case "ellipse": {
        withMatrix(page, boxLocalToUser(frame, o), () =>
          page.drawEllipse({
            x: o.w / 2,
            y: o.h / 2,
            xScale: o.w / 2,
            yScale: o.h / 2,
            ...(o.fill ? { color: color(o.fill) } : {}),
            ...(o.stroke && o.strokeWidth > 0 ? { borderColor: color(o.stroke), borderWidth: o.strokeWidth } : { borderWidth: 0 }),
            opacity,
            borderOpacity: opacity,
          })
        );
        drawn++;
        break;
      }
      case "line":
      case "arrow":
      case "underline":
      case "strikeout": {
        const m = frameMatrix(frame);
        withMatrix(page, m, () => {
          let end = o.b;
          if (o.type === "arrow") {
            const h = arrowHead(o.a, o.b, o.strokeWidth);
            end = h.base;
            withMatrix(page, FLIP_Y, () => page.drawSvgPath(`${inkPathData([h.tip, h.left, h.right], false)} Z`, { x: 0, y: 0, color: color(o.stroke), opacity }));
          }
          page.drawLine({
            start: o.a,
            end,
            thickness: o.strokeWidth,
            color: color(o.stroke),
            opacity,
            lineCap: o.type === "arrow" || o.type === "underline" || o.type === "strikeout" ? LineCapStyle.Butt : LineCapStyle.Round,
          });
        });
        drawn++;
        break;
      }
      case "polygon":
      case "ink": {
        if (!o.points.length || (o.type === "polygon" && o.points.length < 2)) break;
        const d = o.type === "polygon" ? `${inkPathData(o.points, false)} Z` : inkPathData(o.points, o.smooth);
        withMatrix(page, compose(frameMatrix(frame), FLIP_Y), () => {
          page.pushOperators(setLineJoin(LineJoinStyle.Round));
          if (o.type === "polygon") {
            page.drawSvgPath(d, {
              x: 0,
              y: 0,
              ...(o.fill ? { color: color(o.fill) } : {}),
              ...(o.stroke && o.strokeWidth > 0 ? { borderColor: color(o.stroke), borderWidth: o.strokeWidth } : {}),
              opacity,
              borderOpacity: opacity,
            });
          } else {
            page.drawSvgPath(d, { x: 0, y: 0, borderColor: color(o.stroke), borderWidth: o.strokeWidth, borderLineCap: LineCapStyle.Round, borderOpacity: opacity });
          }
        });
        drawn++;
        break;
      }
      case "note":
        addTextAnnotation(doc, page, frame, o, opts.now ?? new Date());
        annotations++;
        break;
    }
  }

  if (fallbackUsed) warnings.push("Some text used letters the chosen font doesn't have, so it was written in the Sans font instead.");
  if (replaced.size) {
    warnings.push(
      `Some characters can't be written yet and were replaced with "?": ${[...replaced].join(" ")}. The editor writes Latin, Greek and Cyrillic letters, numbers and symbols such as ₹; scripts with joined letters (Hindi, Arabic and others) aren't supported in added text yet.`
    );
  }
  if (drawn + annotations + fields.length === 0) throw new UserFacingError("There's nothing to save yet. Add something to a page first.");

  let bytes: Uint8Array = await doc.save({ useObjectStreams: true });
  if (fields.length) {
    const r = await addFormFields(bytes, fields);
    bytes = r.data;
    if (r.xfaRemoved) warnings.push("This PDF also had an XFA form; viewers will now show the standard form fields.");
  }
  return { bytes, warnings, drawn, annotations, fields: fields.length };
}

function toDesignField(o: FieldObj): DesignField {
  return { ...o.spec, id: o.id, pageIndex: o.page, rect: { x: o.x, y: o.y, width: o.w, height: o.h } };
}

/** A real /Text annotation ("sticky note" in Acrobat, Preview and Chrome). */
function addTextAnnotation(doc: PDFDocument, page: PDFPage, frame: PageFrame, n: NoteObj, now: Date) {
  const r = visualRectToUser(frame, { x: n.x, y: n.y, width: NOTE_ICON, height: NOTE_ICON });
  const c = hexToRgb(n.color);
  const created = new Date(n.createdAt);
  const ctx = doc.context;
  const annot = ctx.obj({
    Type: "Annot",
    Subtype: "Text",
    Rect: [r.x, r.y, r.x + r.width, r.y + r.height],
    Contents: PDFHexString.fromText(n.contents),
    T: PDFHexString.fromText(n.author || "Anonymous"),
    M: PDFString.fromDate(now),
    CreationDate: PDFString.fromDate(Number.isNaN(created.getTime()) ? now : created),
    NM: PDFHexString.fromText(n.id),
    C: [c.r, c.g, c.b],
    CA: clamp01(n.opacity),
    Open: false,
    Name: n.kind === "sticky" ? "Note" : "Comment",
    // Print | NoZoom | NoRotate: the icon keeps its size and stays upright.
    F: 4 | 8 | 16,
    P: page.ref,
  });
  annot.set(PDFName.of("Subj"), PDFHexString.fromText(n.kind === "sticky" ? "Sticky Note" : "Comment"));
  page.node.addAnnot(ctx.register(annot));
}

/** Comments and notes already in a PDF (read-only list for PDF Comments). */
export type ExistingNote = { page: number; kind: string; author: string; contents: string };

export async function readExistingNotes(bytes: Uint8Array): Promise<ExistingNote[]> {
  const doc = await loadPdf(bytes);
  const out: ExistingNote[] = [];
  const text = (v: unknown) => (v instanceof PDFString || v instanceof PDFHexString ? v.decodeText() : "");
  doc.getPages().forEach((p, i) => {
    const annots = p.node.Annots();
    if (!annots) return;
    for (let k = 0; k < annots.size(); k++) {
      const a = annots.lookup(k);
      if (!a || !("get" in a)) continue;
      const dict = a as unknown as { lookup(n: PDFName): unknown };
      const sub = dict.lookup(PDFName.of("Subtype"));
      const kind = sub instanceof PDFName ? sub.decodeText() : "";
      if (["Link", "Widget", "Popup"].includes(kind)) continue;
      const contents = text(dict.lookup(PDFName.of("Contents")));
      if (!contents && kind !== "Text") continue;
      out.push({ page: i, kind, author: text(dict.lookup(PDFName.of("T"))), contents });
    }
  });
  return out;
}

export { UserFacingError };
