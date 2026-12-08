import { blockSize, pixelate, type Rect, type Region } from "@web/features/tools/secure/image-redact";
import type { SvgImage } from "@/tools/social/svg-canvas";
import { escapeXml } from "@/tools/social/svg-canvas";
import type { RgbaImage } from "./png-decode";

/**
 * Image redaction on the phone. React Native can't edit pixels in place the
 * way the website's canvas does, so each region is drawn over the photo in an
 * SVG that is then captured at full size:
 *  - box: a solid black rectangle;
 *  - pixelate: one solid rectangle per block, coloured with the block's
 *    average (the website's pixelate() run on a small copy of the region);
 *  - blur: a tiny copy of the region (one pixel per block) stretched over it.
 * In every case the original pixels under the region are not in the output.
 * Pure: tested in Node.
 */

/** Pixels per block in the small copy used to average block colours. */
export const CELL = 4;

export function gridFor(r: Rect): { block: number; cols: number; rows: number } {
  const block = blockSize(r);
  return { block, cols: Math.max(1, Math.ceil(r.w / block)), rows: Math.max(1, Math.ceil(r.h / block)) };
}

/** Average colour of each block, from a cols×CELL by rows×CELL copy of the region. */
export function cellColors(img: RgbaImage, cols: number, rows: number): string[] {
  const data = new Uint8ClampedArray(img.data);
  pixelate(data, img.width, img.height, { x: 0, y: 0, w: img.width, h: img.height }, CELL);
  const out: string[] = [];
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const x = Math.min(img.width - 1, i * CELL);
      const y = Math.min(img.height - 1, j * CELL);
      const k = (y * img.width + x) * 4;
      const a = data[k + 3] / 255;
      // Transparent pixels are shown over white.
      const c = (v: number) => Math.round(v * a + 255 * (1 - a));
      out.push(`rgb(${c(data[k])},${c(data[k + 1])},${c(data[k + 2])})`);
    }
  }
  return out;
}

export type RegionFill = { cells?: string[]; blur?: SvgImage };

const n = (v: number) => String(Math.round(v * 100) / 100);

/** The redacted image as SVG in image pixels. Regions without their fill yet are drawn as solid boxes (never left open). */
export function redactSvg(photo: SvgImage, regions: Region[], fills: Map<number, RegionFill>): string {
  const W = photo.naturalWidth;
  const H = photo.naturalHeight;
  const parts: string[] = [`<image x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="none" href="${escapeXml(photo.uri)}"/>`];
  const defs: string[] = [];
  for (const r of regions) {
    const f = fills.get(r.id);
    if (r.style === "pixelate" && f?.cells) {
      const { block, cols, rows } = gridFor(r);
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const x = r.x + i * block;
          const y = r.y + j * block;
          const w = Math.min(block, r.x + r.w - x) + (i < cols - 1 ? 0.5 : 0);
          const h = Math.min(block, r.y + r.h - y) + (j < rows - 1 ? 0.5 : 0);
          parts.push(`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${f.cells[j * cols + i] ?? "#000"}"/>`);
        }
      }
    } else if (r.style === "blur" && f?.blur) {
      const id = `rb${r.id}`;
      defs.push(`<clipPath id="${id}"><rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}"/></clipPath>`);
      // A solid base first, so nothing of the photo shows through at the edges.
      parts.push(`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="#808080"/>`);
      parts.push(`<g clip-path="url(#${id})"><image x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" preserveAspectRatio="none" href="${escapeXml(f.blur.uri)}"/></g>`);
    } else {
      parts.push(`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="#000000"/>`);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${defs.length ? `<defs>${defs.join("")}</defs>` : ""}${parts.join("")}</svg>`;
}

/** Outlines for the on-screen editor (not exported). */
export function outlineSvg(W: number, H: number, regions: Region[], selected: number | null, draft: Rect | null, dispW: number, dispH: number): string {
  const sw = Math.max(2, Math.min(W, H) / 250);
  const rects = regions
    .map((r) => `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="none" stroke="${r.id === selected ? "#ffd45c" : "#5b3df5"}" stroke-width="${sw * (r.id === selected ? 2 : 1)}"/>`)
    .join("");
  const d = draft ? `<rect x="${draft.x}" y="${draft.y}" width="${draft.w}" height="${draft.h}" fill="rgb(91,61,245)" fill-opacity="0.25" stroke="#5b3df5" stroke-width="${sw}" stroke-dasharray="${sw * 3} ${sw * 2}"/>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${dispW}" height="${dispH}" viewBox="0 0 ${W} ${H}">${rects}${d}</svg>`;
}
