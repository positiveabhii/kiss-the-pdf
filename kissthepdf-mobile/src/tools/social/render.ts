import { drawAvatar, type Avatar } from "@web/features/tools/social/tpl-visual-avatar";
import { drawMeme, memeSize, type Meme, type MemeSource } from "@web/features/tools/social/tpl-visual-meme";
import { drawPost, type PostDesign } from "@web/features/tools/social/tpl-visual-post";
import type { ImageSize } from "@web/features/tools/social/platforms";
import { FONT_OPTIONS } from "@web/features/tools/social/tpl-visual-fonts";
import { standInFor } from "./font-map";
import { asContext, SvgCanvas, type FontResolver, type SvgImage } from "./svg-canvas";

/**
 * The website's template drawers, run against the SVG recorder. Each returns
 * an SVG document with a viewBox in output pixels; `outW`/`outH` only set the
 * displayed size (thumbnails), never the geometry.
 */

type CanvasImg = CanvasImageSource & { naturalWidth: number; naturalHeight: number };
const img = (p: SvgImage | null) => p as unknown as CanvasImg | null;

let seq = 0;
const prefix = (k: string) => `${k}${(seq = (seq + 1) % 1e6)}_`;

export function postSvg(d: PostDesign, W: number, H: number, photo: SvgImage | null, preset: ImageSize | undefined, resolve: FontResolver, outW = W, outH = H): string {
  const c = new SvgCanvas(W, H, resolve, prefix("p"));
  drawPost(asContext(c), W, H, d, img(photo), preset);
  return c.toSvg(outW, outH);
}

export function memeGeometry(m: Meme, src: MemeSource, resolve: FontResolver) {
  return memeSize(asContext(new SvgCanvas(1, 1, resolve)), m, src);
}

export function memeSvg(m: Meme, src: MemeSource, resolve: FontResolver, outScale = 1): { xml: string; width: number; height: number } {
  const g = memeGeometry(m, src, resolve);
  const c = new SvgCanvas(g.width, g.height, resolve, prefix("m"));
  drawMeme(asContext(c), m, src);
  return { xml: c.toSvg(g.width * outScale, g.height * outScale), width: g.width, height: g.height };
}

export function avatarSvg(a: Avatar, size: number, photo: SvgImage | null, opaque: boolean, resolve: FontResolver, out = size): string {
  const c = new SvgCanvas(size, size, resolve, prefix("a"));
  drawAvatar(asContext(c), size, img(photo), a, opaque);
  return c.toSvg(out, out);
}

/** The web's font list, with the bundled stand-in named where the app draws a different font. */
export const MOBILE_FONT_OPTIONS = FONT_OPTIONS.map((o) => {
  const stand = standInFor(o.value);
  const label = o.label.replace(" (your device)", "");
  return { value: o.value, label: stand ? `${label} → drawn as ${stand}` : label };
});
