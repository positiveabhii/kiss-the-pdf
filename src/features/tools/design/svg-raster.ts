import { msg } from "@/i18n/msg";
/** Output-size maths for SVG rasterising (pure, testable). */

export type SizeMode = "scale" | "width" | "height" | "exact";

export type SizeOptions = { mode: SizeMode; scale: number; width: number; height: number };

/**
 * Pixel size of the exported image. "width"/"height" keep the aspect ratio;
 * "exact" fits the drawing inside the box (letterboxed) with the box as the
 * canvas size.
 */
export function outputSize(natural: { width: number; height: number }, o: SizeOptions): { width: number; height: number } {
  const { width: nw, height: nh } = natural;
  if (!(nw > 0 && nh > 0)) throw new Error(msg("The SVG has no usable size. Add width/height or a viewBox."));
  let w: number;
  let h: number;
  switch (o.mode) {
    case "scale":
      if (!(o.scale > 0)) throw new Error(msg("Scale must be above 0."));
      w = nw * o.scale;
      h = nh * o.scale;
      break;
    case "width":
      if (!(o.width >= 1)) throw new Error(msg("Enter a width of at least 1 px."));
      w = o.width;
      h = (o.width * nh) / nw;
      break;
    case "height":
      if (!(o.height >= 1)) throw new Error(msg("Enter a height of at least 1 px."));
      h = o.height;
      w = (o.height * nw) / nh;
      break;
    case "exact":
      if (!(o.width >= 1 && o.height >= 1)) throw new Error(msg("Enter a width and height of at least 1 px."));
      w = o.width;
      h = o.height;
      break;
  }
  return { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) };
}

/** Where to draw the SVG inside the canvas so it fits without distortion. */
export function fitRect(natural: { width: number; height: number }, box: { width: number; height: number }) {
  const s = Math.min(box.width / natural.width, box.height / natural.height);
  const w = natural.width * s;
  const h = natural.height * s;
  return { x: (box.width - w) / 2, y: (box.height - h) / 2, width: w, height: h };
}

/** "logo.svg" → "logo.png" (or "logo@2x.png" at 2× scale). */
export function rasterName(svgName: string, ext: string, scale?: number): string {
  const stem = svgName.replace(/\.svgz?$/i, "") || "image";
  const suffix = scale && scale !== 1 && Number.isInteger(scale) ? `@${scale}x` : "";
  return `${stem}${suffix}.${ext}`;
}
