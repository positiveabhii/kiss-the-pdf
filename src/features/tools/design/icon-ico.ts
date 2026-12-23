import { msg } from "@/i18n/msg";
/**
 * Pure icon packaging logic (no DOM): the .ico encoder, the favicon file set,
 * site.webmanifest, the HTML snippet, and the iOS / Android app icon sets.
 */

/* ------------------------------------------------------------------ ICO */

/** PNG signature bytes: every PNG starts with these. */
const PNG_SIG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

/** Reads width/height from a PNG's IHDR chunk. */
export function pngSize(png: Uint8Array): { width: number; height: number } {
  if (png.length < 24 || PNG_SIG.some((b, i) => png[i] !== b)) throw new Error(msg("Not a PNG image."));
  const dv = new DataView(png.buffer, png.byteOffset, png.byteLength);
  return { width: dv.getUint32(16), height: dv.getUint32(20) };
}

/**
 * Builds a Windows .ico file holding one PNG per size (the "PNG-in-ICO"
 * format every browser and Windows Vista+ reads). Each image may be up to 256 px.
 */
export function encodeIco(pngs: Uint8Array[]): Uint8Array {
  if (!pngs.length) throw new Error(msg("An .ico needs at least one image."));
  const header = 6;
  const entry = 16;
  let offset = header + entry * pngs.length;
  const total = offset + pngs.reduce((n, p) => n + p.length, 0);
  const out = new Uint8Array(total);
  const dv = new DataView(out.buffer);
  dv.setUint16(0, 0, true); // reserved
  dv.setUint16(2, 1, true); // type 1 = icon
  dv.setUint16(4, pngs.length, true);
  pngs.forEach((png, i) => {
    const { width, height } = pngSize(png);
    if (width > 256 || height > 256) throw new Error(msg("ICO images can be at most 256×256."));
    const e = header + entry * i;
    out[e] = width === 256 ? 0 : width; // 0 means 256
    out[e + 1] = height === 256 ? 0 : height;
    out[e + 2] = 0; // palette size
    out[e + 3] = 0; // reserved
    dv.setUint16(e + 4, 1, true); // colour planes
    dv.setUint16(e + 6, 32, true); // bits per pixel
    dv.setUint32(e + 8, png.length, true);
    dv.setUint32(e + 12, offset, true);
    out.set(png, offset);
    offset += png.length;
  });
  return out;
}

/* -------------------------------------------------------------- favicon */

export type FaviconFile = {
  name: string;
  size: number;
  /** How the PNG is drawn: as designed, on a solid background (Apple), or with a safe-zone margin (maskable). */
  role: "plain" | "apple" | "maskable";
};

export const ICO_SIZES = [16, 32, 48];

export const FAVICON_PNGS: FaviconFile[] = [
  { name: "favicon-16x16.png", size: 16, role: "plain" },
  { name: "favicon-32x32.png", size: 32, role: "plain" },
  { name: "apple-touch-icon.png", size: 180, role: "apple" },
  { name: "android-chrome-192x192.png", size: 192, role: "plain" },
  { name: "android-chrome-512x512.png", size: 512, role: "plain" },
];

export const MASKABLE_PNG: FaviconFile = { name: "maskable-icon-512x512.png", size: 512, role: "maskable" };

export type ManifestOptions = {
  name: string;
  shortName: string;
  themeColor: string;
  backgroundColor: string;
  maskable: boolean;
  /** Path prefix where the files will live, e.g. "/" or "/static/icons/". */
  path: string;
};

export function normalisePath(p: string): string {
  let out = p.trim() || "/";
  if (!out.startsWith("/") && !/^https?:\/\//.test(out)) out = `/${out}`;
  if (!out.endsWith("/")) out += "/";
  return out;
}

export function buildManifest(o: ManifestOptions): string {
  const p = normalisePath(o.path);
  const icons: Record<string, string>[] = [
    { src: `${p}android-chrome-192x192.png`, sizes: "192x192", type: "image/png" },
    { src: `${p}android-chrome-512x512.png`, sizes: "512x512", type: "image/png" },
  ];
  if (o.maskable) icons.push({ src: `${p}maskable-icon-512x512.png`, sizes: "512x512", type: "image/png", purpose: "maskable" });
  const manifest = {
    name: o.name.trim() || "My Site",
    short_name: (o.shortName.trim() || o.name.trim() || "Site").slice(0, 12),
    icons,
    theme_color: o.themeColor,
    background_color: o.backgroundColor,
    display: "standalone",
    start_url: "/",
  };
  return `${JSON.stringify(manifest, null, 2)}\n`;
}

export function faviconHtml(o: { path: string; themeColor: string; svg: boolean }): string {
  const p = normalisePath(o.path);
  return [
    `<link rel="icon" href="${p}favicon.ico" sizes="48x48">`,
    o.svg ? `<link rel="icon" href="${p}favicon.svg" type="image/svg+xml">` : null,
    `<link rel="icon" type="image/png" sizes="32x32" href="${p}favicon-32x32.png">`,
    `<link rel="icon" type="image/png" sizes="16x16" href="${p}favicon-16x16.png">`,
    `<link rel="apple-touch-icon" sizes="180x180" href="${p}apple-touch-icon.png">`,
    `<link rel="manifest" href="${p}site.webmanifest">`,
    `<meta name="theme-color" content="${o.themeColor}">`,
  ]
    .filter(Boolean)
    .join("\n");
}

/* ------------------------------------------------------------- app icons */

export type IosIcon = { idiom: "iphone" | "ipad" | "ios-marketing"; size: number; scale: 1 | 2 | 3 };

/** The classic full AppIcon set (works with every Xcode version). */
export const IOS_ICONS: IosIcon[] = [
  { idiom: "iphone", size: 20, scale: 2 },
  { idiom: "iphone", size: 20, scale: 3 },
  { idiom: "iphone", size: 29, scale: 2 },
  { idiom: "iphone", size: 29, scale: 3 },
  { idiom: "iphone", size: 40, scale: 2 },
  { idiom: "iphone", size: 40, scale: 3 },
  { idiom: "iphone", size: 60, scale: 2 },
  { idiom: "iphone", size: 60, scale: 3 },
  { idiom: "ipad", size: 20, scale: 1 },
  { idiom: "ipad", size: 20, scale: 2 },
  { idiom: "ipad", size: 29, scale: 1 },
  { idiom: "ipad", size: 29, scale: 2 },
  { idiom: "ipad", size: 40, scale: 1 },
  { idiom: "ipad", size: 40, scale: 2 },
  { idiom: "ipad", size: 76, scale: 1 },
  { idiom: "ipad", size: 76, scale: 2 },
  { idiom: "ipad", size: 83.5, scale: 2 },
  { idiom: "ios-marketing", size: 1024, scale: 1 },
];

export const iosPixels = (i: IosIcon) => Math.round(i.size * i.scale);
export const iosFileName = (i: IosIcon) => `Icon-${i.size}${i.scale > 1 ? `@${i.scale}x` : ""}.png`;

/** Contents.json for AppIcon.appiconset. Shared pixel sizes reuse one file. */
export function iosContentsJson(icons: IosIcon[] = IOS_ICONS): string {
  const images = icons.map((i) => ({
    filename: iosFileName(i),
    idiom: i.idiom,
    scale: `${i.scale}x`,
    size: `${i.size}x${i.size}`,
  }));
  return `${JSON.stringify({ images, info: { author: "xcode", version: 1 } }, null, 2)}\n`;
}

/** Unique iOS files to render: file name → pixel size. */
export function iosFiles(icons: IosIcon[] = IOS_ICONS): Map<string, number> {
  const m = new Map<string, number>();
  for (const i of icons) m.set(iosFileName(i), iosPixels(i));
  return m;
}

export const ANDROID_DENSITIES = [
  { folder: "mipmap-mdpi", scale: 1 },
  { folder: "mipmap-hdpi", scale: 1.5 },
  { folder: "mipmap-xhdpi", scale: 2 },
  { folder: "mipmap-xxhdpi", scale: 3 },
  { folder: "mipmap-xxxhdpi", scale: 4 },
];

/** Legacy launcher icons are 48 dp; adaptive icon layers are 108 dp. */
export const ANDROID_LEGACY_DP = 48;
export const ANDROID_ADAPTIVE_DP = 108;
/** Only the centre 66 dp of a 108 dp adaptive layer is guaranteed visible. */
export const ANDROID_SAFE_DP = 66;

export function androidAdaptiveXml(): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
`;
}

export function androidBackgroundXml(color: string): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">${color}</color>
</resources>
`;
}
