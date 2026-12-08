import type { Family, TextObj } from "./model";
import { layoutText, resolveText, roughLayoutSize, textPathData, type Face } from "./text";

export type FaceLookup = (family: Family, bold: boolean) => Face | null;

export type TextGeometry = { w: number; h: number; d: string | null; usedFallback: boolean; replaced: string[] };

/** Size and glyph outlines of a text object, exactly as the exporter will lay it out. */
export function textGeometry(o: Pick<TextObj, "text" | "family" | "bold" | "italic" | "size" | "align" | "x" | "y">, faces: FaceLookup): TextGeometry {
  const primary = faces(o.family, o.bold);
  const fallback = faces("sans", o.bold);
  if (!primary) return { ...roughLayoutSize(o.text, o.size), d: null, usedFallback: false, replaced: [] };
  const r = resolveText(o.text, primary, fallback ?? undefined);
  const face = r.usedFallback && fallback ? fallback : primary;
  const layout = layoutText(face, r.text, o.size, o.align);
  return { w: layout.w, h: layout.h, d: textPathData(face, layout, o.size, o.x, o.y, o.italic), usedFallback: r.usedFallback, replaced: r.replaced };
}

/** The object with `w`/`h` brought in line with its text (call after any text or font change). */
export function sizedText(o: TextObj, faces: FaceLookup): TextObj {
  const g = textGeometry(o, faces);
  return g.w === o.w && g.h === o.h ? o : { ...o, w: g.w, h: g.h };
}
