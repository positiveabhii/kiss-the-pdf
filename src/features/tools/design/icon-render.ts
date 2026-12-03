/**
 * Draws icons (from an image or from letters/emoji) onto canvases and packs
 * favicon / app icon bundles. Browser only; the pure parts live in icon-ico.ts.
 */
import { canvasToBlob, loadImage, makeCanvas, svgSize, withSize } from "./canvas";
import {
  ANDROID_ADAPTIVE_DP,
  ANDROID_DENSITIES,
  ANDROID_LEGACY_DP,
  ANDROID_SAFE_DP,
  FAVICON_PNGS,
  ICO_SIZES,
  MASKABLE_PNG,
  androidAdaptiveXml,
  androidBackgroundXml,
  buildManifest,
  encodeIco,
  faviconHtml,
  iosContentsJson,
  iosFiles,
  type ManifestOptions,
} from "./icon-ico";

export type IconSource =
  | { kind: "image"; img: HTMLImageElement | null; fit: "contain" | "cover" }
  | { kind: "text"; text: string; font: string; weight: number; color: string };

export type IconShape = "square" | "rounded" | "circle";

export type IconStyle = {
  /** null = transparent. */
  background: string | null;
  shape: IconShape;
  /** Corner radius for "rounded", % of the side (0–50). */
  radius: number;
  /** Space around the artwork, % of the side (0–40). */
  padding: number;
  /** Optional second colour: the background becomes a linear gradient. */
  gradient?: { to: string; angle: number } | null;
  /** Optional inner ring, width in % of the side. */
  ring?: { color: string; width: number } | null;
};

/** Fills the whole square with the style's background (solid or gradient). */
function fillBackground(ctx: CanvasRenderingContext2D, size: number, color: string, style: IconStyle) {
  if (style.gradient) {
    const a = ((style.gradient.angle - 90) * Math.PI) / 180;
    const dx = (Math.cos(a) * size) / 2;
    const dy = (Math.sin(a) * size) / 2;
    const g = ctx.createLinearGradient(size / 2 - dx, size / 2 - dy, size / 2 + dx, size / 2 + dy);
    g.addColorStop(0, color);
    g.addColorStop(1, style.gradient.to);
    ctx.fillStyle = g;
  } else ctx.fillStyle = color;
  ctx.fillRect(0, 0, size, size);
}

/**
 * How a particular file is drawn:
 * - plain: exactly as designed;
 * - opaque: full square on a solid background (Apple and iOS refuse transparency and round corners themselves);
 * - maskable: full square, artwork shrunk into the 80% safe zone;
 * - foreground: Android adaptive foreground layer (transparent, artwork in the centre 66 of 108 dp).
 */
export type IconRole = "plain" | "opaque" | "maskable" | "foreground";

export const FONT_STACKS: { value: string; label: string; stack: string }[] = [
  { value: "sans", label: "Sans", stack: "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" },
  { value: "serif", label: "Serif", stack: "Georgia, 'Times New Roman', Times, serif" },
  { value: "mono", label: "Mono", stack: "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace" },
  { value: "rounded", label: "Rounded", stack: "ui-rounded, 'SF Pro Rounded', 'Arial Rounded MT Bold', system-ui, sans-serif" },
  { value: "condensed", label: "Condensed", stack: "'Arial Narrow', 'Roboto Condensed', 'Helvetica Neue', sans-serif" },
  { value: "slab", label: "Slab", stack: "Rockwell, 'Roboto Slab', 'Courier New', serif" },
];

export const stackFor = (key: string) => (FONT_STACKS.find((f) => f.value === key) ?? FONT_STACKS[0]).stack;

function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function shapePath(ctx: CanvasRenderingContext2D, size: number, shape: IconShape, radiusPct: number) {
  if (shape === "circle") {
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.closePath();
  } else roundRectPath(ctx, 0, 0, size, size, shape === "rounded" ? (radiusPct / 100) * size : 0);
}

/** Draws the artwork (image or text) centred in a box of side `box`. */
function drawArtwork(ctx: CanvasRenderingContext2D, size: number, box: number, src: IconSource) {
  const cx = size / 2;
  const cy = size / 2;
  if (src.kind === "image") {
    const img = src.img;
    if (!img) return;
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    if (!iw || !ih) return;
    const s = src.fit === "cover" ? Math.max(box / iw, box / ih) : Math.min(box / iw, box / ih);
    const w = iw * s;
    const h = ih * s;
    ctx.save();
    if (src.fit === "cover") {
      ctx.beginPath();
      ctx.rect(cx - box / 2, cy - box / 2, box, box);
      ctx.clip();
    }
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, cx - w / 2, cy - h / 2, w, h);
    ctx.restore();
    return;
  }
  const text = src.text.trim();
  if (!text) return;
  const probe = 200;
  ctx.font = `${src.weight} ${probe}px ${src.font}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  const m = ctx.measureText(text);
  const L = m.actualBoundingBoxLeft || 0;
  const R = m.actualBoundingBoxRight || m.width;
  const A = m.actualBoundingBoxAscent || probe * 0.72;
  const D = m.actualBoundingBoxDescent || 0;
  const w = Math.max(1, L + R);
  const h = Math.max(1, A + D);
  const k = Math.min(box / w, box / h);
  const fs = probe * k;
  ctx.font = `${src.weight} ${fs}px ${src.font}`;
  ctx.fillStyle = src.color;
  ctx.fillText(text, cx + ((L - R) * k) / 2, cy + ((A - D) * k) / 2);
}

/** Renders one square icon at `size` px. */
export function drawIcon(size: number, src: IconSource, style: IconStyle, role: IconRole = "plain"): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas(size, size);
  const pad = Math.max(0, Math.min(40, style.padding)) / 100;
  let box = size * (1 - 2 * pad);

  if (role === "foreground") {
    box *= ANDROID_SAFE_DP / ANDROID_ADAPTIVE_DP;
    drawArtwork(ctx, size, box, src);
    return canvas;
  }

  const bg = role === "opaque" || role === "maskable" ? style.background ?? "#ffffff" : style.background;
  if (role === "maskable") box *= 0.8;

  ctx.save();
  if (role === "plain") {
    shapePath(ctx, size, style.shape, style.radius);
    ctx.clip();
  }
  if (bg) fillBackground(ctx, size, bg, style);
  if (style.ring && style.ring.width > 0) {
    const lw = (style.ring.width / 100) * size;
    const inset = size * (role === "maskable" ? 0.14 : 0.06) + lw / 2;
    ctx.save();
    ctx.strokeStyle = style.ring.color;
    ctx.lineWidth = lw;
    if (style.shape === "circle") {
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2 - inset, 0, Math.PI * 2);
    } else roundRectPath(ctx, inset, inset, size - inset * 2, size - inset * 2, style.shape === "rounded" ? Math.max(0, (style.radius / 100) * size - inset) : 0);
    ctx.stroke();
    ctx.restore();
  }
  drawArtwork(ctx, size, box, src);
  ctx.restore();
  return canvas;
}

export async function iconPng(size: number, src: IconSource, style: IconStyle, role: IconRole = "plain"): Promise<Uint8Array> {
  const blob = await canvasToBlob(drawIcon(size, src, style, role), "image/png");
  return new Uint8Array(await blob.arrayBuffer());
}

/** Reads an uploaded image (SVG included) and keeps the SVG markup when there is one. */
export async function readIconFile(file: File): Promise<{ img: HTMLImageElement; svg: string | null }> {
  const isSvg = file.type === "image/svg+xml" || /\.svg$/i.test(file.name);
  if (!isSvg) return { img: await loadImage(file), svg: null };
  const markup = await file.text();
  if (!/<svg[\s>]/i.test(markup)) throw new Error("This SVG file has no <svg> element.");
  const s = svgSize(markup) ?? { width: 512, height: 512 };
  const k = 1024 / Math.max(s.width, s.height);
  const img = await loadImage(new Blob([withSize(markup, s.width * k, s.height * k)], { type: "image/svg+xml" }));
  return { img, svg: markup };
}

export async function faviconIco(src: IconSource, style: IconStyle): Promise<Uint8Array> {
  return encodeIco(await Promise.all(ICO_SIZES.map((s) => iconPng(s, src, style))));
}

/** Every favicon file, zipped. */
export async function faviconZip(src: IconSource, style: IconStyle, manifest: ManifestOptions, svgMarkup: string | null): Promise<Blob> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  zip.file("favicon.ico", await faviconIco(src, style));
  const files = manifest.maskable ? [...FAVICON_PNGS, MASKABLE_PNG] : FAVICON_PNGS;
  for (const f of files) {
    const role: IconRole = f.role === "apple" ? "opaque" : f.role === "maskable" ? "maskable" : "plain";
    zip.file(f.name, await iconPng(f.size, src, style, role));
  }
  if (svgMarkup) zip.file("favicon.svg", svgMarkup);
  zip.file("site.webmanifest", buildManifest(manifest));
  zip.file("favicon-html.txt", `${faviconHtml({ path: manifest.path, themeColor: manifest.themeColor, svg: !!svgMarkup })}\n`);
  return zip.generateAsync({ type: "blob" });
}

/** iOS AppIcon.appiconset + Android mipmaps (legacy, round, adaptive) + Play Store icon. */
export async function appIconZip(
  src: IconSource,
  style: IconStyle,
  opts: { ios: boolean; android: boolean; androidBg: string }
): Promise<Blob> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  if (opts.ios) {
    const dir = zip.folder("ios/AppIcon.appiconset")!;
    for (const [name, px] of iosFiles()) dir.file(name, await iconPng(px, src, style, "opaque"));
    dir.file("Contents.json", iosContentsJson());
  }
  if (opts.android) {
    const res = zip.folder("android/app/src/main/res")!;
    const adaptiveStyle: IconStyle = { ...style, background: null };
    for (const d of ANDROID_DENSITIES) {
      const dir = res.folder(d.folder)!;
      const legacy = Math.round(ANDROID_LEGACY_DP * d.scale);
      dir.file("ic_launcher.png", await iconPng(legacy, src, { ...style, background: style.background ?? opts.androidBg }, "plain"));
      dir.file("ic_launcher_round.png", await iconPng(legacy, src, { ...style, background: style.background ?? opts.androidBg, shape: "circle" }, "plain"));
      dir.file("ic_launcher_foreground.png", await iconPng(Math.round(ANDROID_ADAPTIVE_DP * d.scale), src, adaptiveStyle, "foreground"));
    }
    res.folder("mipmap-anydpi-v26")!.file("ic_launcher.xml", androidAdaptiveXml());
    res.folder("mipmap-anydpi-v26")!.file("ic_launcher_round.xml", androidAdaptiveXml());
    res.folder("values")!.file("ic_launcher_background.xml", androidBackgroundXml(opts.androidBg));
    zip.file("android/playstore-icon.png", await iconPng(512, src, { ...style, background: style.background ?? opts.androidBg }, "opaque"));
  }
  return zip.generateAsync({ type: "blob" });
}
