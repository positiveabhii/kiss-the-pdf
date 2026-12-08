import { containRect, coverCrop, fitWithin } from "@web/features/tools/social/image-core";
import { IMAGE_SIZES, SIZE_BY_ID, type ImageSize } from "@web/features/tools/social/platforms";
import { SvgCanvas, asContext, type FontResolver, type SvgImage } from "./svg-canvas";

/**
 * The Social Media Image Resizer's geometry (the website's ImageResizer
 * render(), split so the phone can crop with the native image encoder and
 * only compose "fit" layouts as SVG). Pure: tested in Node.
 */

export type Fit = "cover" | "contain";
export type Backdrop = "blur" | "color";
export type ResizeSettings = { fit: Fit; focusX: number; focusY: number; zoom: number; backdrop: Backdrop; bg: string; padding: number };
export type Target = { id: string; label: string; width: number; height: number; preset?: ImageSize };

export const DEFAULT_SETTINGS: ResizeSettings = { fit: "cover", focusX: 0.5, focusY: 0.5, zoom: 1, backdrop: "blur", bg: "#ffffff", padding: 0 };

/** Whole-pixel crop rectangle inside the photo for "fill the frame" (cover). */
export function pixelCrop(iw: number, ih: number, w: number, h: number, s: Pick<ResizeSettings, "focusX" | "focusY" | "zoom">) {
  const c = coverCrop(iw, ih, w, h, s.focusX, s.focusY, s.zoom);
  const originX = Math.max(0, Math.min(iw - 1, Math.round(c.x)));
  const originY = Math.max(0, Math.min(ih - 1, Math.round(c.y)));
  const width = Math.max(1, Math.min(iw - originX, Math.round(c.w)));
  const height = Math.max(1, Math.min(ih - originY, Math.round(c.h)));
  return { originX, originY, width, height };
}

/** Size of the tiny copy used for the blurred backdrop. */
export const blurSize = (w: number, h: number) => fitWithin(w, h, 32);

/**
 * SVG for a target. Cover draws the cropped photo; contain draws the backdrop
 * (blurred tiny copy, or a colour) and the whole photo inside with padding.
 * `tiny` is the photo already cropped and shrunk to blurSize(w, h).
 */
export function resizeSvg(photo: SvgImage, w: number, h: number, s: ResizeSettings, tiny: SvgImage | null, resolve: FontResolver): string {
  const c = new SvgCanvas(w, h, resolve, "r");
  const ctx = asContext(c);
  const img = photo as unknown as CanvasImageSource;
  const iw = photo.naturalWidth;
  const ih = photo.naturalHeight;
  if (s.fit === "cover") {
    const r = coverCrop(iw, ih, w, h, s.focusX, s.focusY, s.zoom);
    ctx.drawImage(img, r.x, r.y, r.w, r.h, 0, 0, w, h);
    return c.toSvg();
  }
  if (s.backdrop === "blur" && tiny) {
    ctx.drawImage(tiny as unknown as CanvasImageSource, -w * 0.05, -h * 0.05, w * 1.1, h * 1.1);
    ctx.fillStyle = "rgba(0,0,0,0.12)";
    ctx.fillRect(0, 0, w, h);
  } else {
    ctx.fillStyle = s.bg;
    ctx.fillRect(0, 0, w, h);
  }
  const r = containRect(iw, ih, w, h, s.padding);
  ctx.drawImage(img, 0, 0, iw, ih, r.x, r.y, r.w, r.h);
  return c.toSvg();
}

/** Targets for the selected preset ids (plus a custom size when valid). */
export function targetsFor(selected: string[], custom: { width: number; height: number } | null): Target[] {
  const out: Target[] = [];
  for (const id of selected) {
    if (id === "custom") {
      if (custom) out.push({ id: "custom", label: "Custom", width: custom.width, height: custom.height });
      continue;
    }
    const p = SIZE_BY_ID.get(id);
    if (p) out.push({ id: p.id, label: p.label, width: p.width, height: p.height, preset: p });
  }
  return out;
}

/** Every preset for one platform, in the website's order. */
export const presetsFor = (platform: string) => IMAGE_SIZES.filter((x) => x.platform === platform);
