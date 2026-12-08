// Copied from kissthepdf-web/src/features/tools/design/color.ts by scripts/sync-from-web.mjs (source sha256 c09dcc104cf7).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Colour maths shared by the design tools (converter, palettes, contrast,
 * colour blindness, extractor…). Pure functions, no DOM. Channels are 0–255
 * for RGB, 0–1 for alpha, degrees for hue and 0–100 for percentages.
 */

export type RGB = { r: number; g: number; b: number; a?: number };
export type HSL = { h: number; s: number; l: number };
export type HSV = { h: number; s: number; v: number };
export type OKLCH = { l: number; c: number; h: number };
export type OKLAB = { l: number; a: number; b: number };
export type CMYK = { c: number; m: number; y: number; k: number };

const clamp = (v: number, lo = 0, hi = 255) => Math.min(hi, Math.max(lo, v));
const round = (v: number, d = 0) => {
  const f = 10 ** d;
  return Math.round(v * f) / f;
};
const normHue = (h: number) => ((h % 360) + 360) % 360;

/* ---------------------------------------------------------------- names */

const NAMED_RAW =
  "aliceblue:f0f8ff,antiquewhite:faebd7,aqua:00ffff,aquamarine:7fffd4,azure:f0ffff,beige:f5f5dc,bisque:ffe4c4,black:000000,blanchedalmond:ffebcd,blue:0000ff,blueviolet:8a2be2,brown:a52a2a,burlywood:deb887,cadetblue:5f9ea0,chartreuse:7fff00,chocolate:d2691e,coral:ff7f50,cornflowerblue:6495ed,cornsilk:fff8dc,crimson:dc143c,cyan:00ffff,darkblue:00008b,darkcyan:008b8b,darkgoldenrod:b8860b,darkgray:a9a9a9,darkgreen:006400,darkgrey:a9a9a9,darkkhaki:bdb76b,darkmagenta:8b008b,darkolivegreen:556b2f,darkorange:ff8c00,darkorchid:9932cc,darkred:8b0000,darksalmon:e9967a,darkseagreen:8fbc8f,darkslateblue:483d8b,darkslategray:2f4f4f,darkslategrey:2f4f4f,darkturquoise:00ced1,darkviolet:9400d3,deeppink:ff1493,deepskyblue:00bfff,dimgray:696969,dimgrey:696969,dodgerblue:1e90ff,firebrick:b22222,floralwhite:fffaf0,forestgreen:228b22,fuchsia:ff00ff,gainsboro:dcdcdc,ghostwhite:f8f8ff,gold:ffd700,goldenrod:daa520,gray:808080,green:008000,greenyellow:adff2f,grey:808080,honeydew:f0fff0,hotpink:ff69b4,indianred:cd5c5c,indigo:4b0082,ivory:fffff0,khaki:f0e68c,lavender:e6e6fa,lavenderblush:fff0f5,lawngreen:7cfc00,lemonchiffon:fffacd,lightblue:add8e6,lightcoral:f08080,lightcyan:e0ffff,lightgoldenrodyellow:fafad2,lightgray:d3d3d3,lightgreen:90ee90,lightgrey:d3d3d3,lightpink:ffb6c1,lightsalmon:ffa07a,lightseagreen:20b2aa,lightskyblue:87cefa,lightslategray:778899,lightslategrey:778899,lightsteelblue:b0c4de,lightyellow:ffffe0,lime:00ff00,limegreen:32cd32,linen:faf0e6,magenta:ff00ff,maroon:800000,mediumaquamarine:66cdaa,mediumblue:0000cd,mediumorchid:ba55d3,mediumpurple:9370db,mediumseagreen:3cb371,mediumslateblue:7b68ee,mediumspringgreen:00fa9a,mediumturquoise:48d1cc,mediumvioletred:c71585,midnightblue:191970,mintcream:f5fffa,mistyrose:ffe4e1,moccasin:ffe4b5,navajowhite:ffdead,navy:000080,oldlace:fdf5e6,olive:808000,olivedrab:6b8e23,orange:ffa500,orangered:ff4500,orchid:da70d6,palegoldenrod:eee8aa,palegreen:98fb98,paleturquoise:afeeee,palevioletred:db7093,papayawhip:ffefd5,peachpuff:ffdab9,peru:cd853f,pink:ffc0cb,plum:dda0dd,powderblue:b0e0e6,purple:800080,rebeccapurple:663399,red:ff0000,rosybrown:bc8f8f,royalblue:4169e1,saddlebrown:8b4513,salmon:fa8072,sandybrown:f4a460,seagreen:2e8b57,seashell:fff5ee,sienna:a0522d,silver:c0c0c0,skyblue:87ceeb,slateblue:6a5acd,slategray:708090,slategrey:708090,snow:fffafa,springgreen:00ff7f,steelblue:4682b4,tan:d2b48c,teal:008080,thistle:d8bfd8,tomato:ff6347,turquoise:40e0d0,violet:ee82ee,wheat:f5deb3,white:ffffff,whitesmoke:f5f5f5,yellow:ffff00,yellowgreen:9acd32";

/** The 148 CSS named colours, name → hex (without #). */
export const NAMED_COLORS: Record<string, string> = Object.fromEntries(NAMED_RAW.split(",").map((p) => p.split(":") as [string, string]));

/* ---------------------------------------------------------------- parse */

function hexToRgb(hex: string): RGB | null {
  let h = hex.replace(/^#/, "").trim();
  if (!/^[0-9a-f]+$/i.test(h) || ![3, 4, 6, 8].includes(h.length)) return null;
  if (h.length <= 4) h = [...h].map((c) => c + c).join("");
  const n = (i: number) => parseInt(h.slice(i, i + 2), 16);
  const out: RGB = { r: n(0), g: n(2), b: n(4) };
  if (h.length === 8) out.a = round(n(6) / 255, 3);
  return out;
}

/** Number with optional %, scaled so that 100% = `full`. */
function num(token: string, full: number): number {
  const t = token.trim();
  if (t === "none") return 0;
  const v = parseFloat(t);
  if (!Number.isFinite(v)) return NaN;
  return t.endsWith("%") ? (v / 100) * full : v;
}

function hueToken(token: string): number {
  const t = token.trim().toLowerCase();
  const v = parseFloat(t);
  if (t.endsWith("turn")) return v * 360;
  if (t.endsWith("grad")) return v * 0.9;
  if (t.endsWith("rad")) return (v * 180) / Math.PI;
  return v;
}

function alphaToken(token: string | undefined): number | undefined {
  if (token === undefined) return undefined;
  const v = num(token, 1);
  return Number.isFinite(v) ? clamp(v, 0, 1) : undefined;
}

/** Splits "a, b, c / d" or "a b c / d" into [a, b, c, d?]. */
function args(body: string): string[] {
  const [main, alpha] = body.split("/");
  const parts = main.includes(",") ? main.split(",") : main.trim().split(/\s+/);
  const list = parts.map((p) => p.trim()).filter(Boolean);
  if (alpha !== undefined) list.push(alpha.trim());
  return list;
}

/**
 * Parses any colour people paste: #hex (3/4/6/8 digits, # optional), rgb()/rgba(),
 * hsl()/hsla(), hsv()/hsb(), hwb(), oklch(), oklab(), cmyk(), a CSS name or
 * "r, g, b". Returns null if it can't be read.
 */
export function parseColor(input: string): RGB | null {
  const s = input.trim().toLowerCase().replace(/;$/, "");
  if (!s) return null;
  if (s === "transparent") return { r: 0, g: 0, b: 0, a: 0 };
  if (NAMED_COLORS[s]) return hexToRgb(NAMED_COLORS[s]);
  if (/^#?[0-9a-f]{3,8}$/.test(s)) return hexToRgb(s);

  const fn = /^([a-z]+)\((.*)\)$/.exec(s);
  if (!fn) {
    // Bare "255, 128, 0" or "255 128 0".
    const bare = args(s);
    if (bare.length >= 3 && bare.length <= 4 && bare.every((b) => /^[\d.]+%?$/.test(b))) {
      return parseColor(`rgb(${s})`);
    }
    return null;
  }
  const [, name, body] = fn;
  const a = args(body);
  if (a.length < 3) return null;
  let out: RGB | null = null;
  switch (name) {
    case "rgb":
    case "rgba": {
      const [r, g, b] = a.slice(0, 3).map((t) => num(t, 255));
      if ([r, g, b].some((v) => !Number.isFinite(v))) return null;
      out = { r: clamp(r), g: clamp(g), b: clamp(b) };
      break;
    }
    case "hsl":
    case "hsla": {
      const h = hueToken(a[0]);
      const sat = num(a[1], 100);
      const l = num(a[2], 100);
      if ([h, sat, l].some((v) => !Number.isFinite(v))) return null;
      out = hslToRgb({ h, s: clamp(sat, 0, 100), l: clamp(l, 0, 100) });
      break;
    }
    case "hsv":
    case "hsb": {
      const h = hueToken(a[0]);
      const sat = num(a[1], 100);
      const v = num(a[2], 100);
      if ([h, sat, v].some((x) => !Number.isFinite(x))) return null;
      out = hsvToRgb({ h, s: clamp(sat, 0, 100), v: clamp(v, 0, 100) });
      break;
    }
    case "hwb": {
      const h = hueToken(a[0]);
      const w = num(a[1], 100) / 100;
      const bl = num(a[2], 100) / 100;
      if ([h, w, bl].some((x) => !Number.isFinite(x))) return null;
      if (w + bl >= 1) {
        const g = (w / (w + bl)) * 255;
        out = { r: g, g, b: g };
      } else {
        const base = hslToRgb({ h, s: 100, l: 50 });
        const f = (c: number) => (c / 255) * (1 - w - bl) * 255 + w * 255;
        out = { r: f(base.r), g: f(base.g), b: f(base.b) };
      }
      break;
    }
    case "oklch": {
      const l = num(a[0], 1);
      const c = num(a[1], 0.4);
      const h = a[2] === "none" ? 0 : hueToken(a[2]);
      if ([l, c, h].some((x) => !Number.isFinite(x))) return null;
      out = oklchToRgb({ l: a[0].includes("%") ? l : l > 1 ? l / 100 : l, c, h });
      break;
    }
    case "oklab": {
      const l = num(a[0], 1);
      const aa = num(a[1], 0.4);
      const bb = num(a[2], 0.4);
      if ([l, aa, bb].some((x) => !Number.isFinite(x))) return null;
      out = oklabToRgb({ l: l > 1 ? l / 100 : l, a: aa, b: bb });
      break;
    }
    case "cmyk":
    case "device-cmyk": {
      if (a.length < 4) return null;
      const raw = a.slice(0, 4);
      const fractions = raw.every((t) => !t.includes("%") && parseFloat(t) <= 1);
      const [c, m, y, k] = raw.map((t) => (t.includes("%") ? num(t, 100) : fractions ? parseFloat(t) * 100 : parseFloat(t)));
      if ([c, m, y, k].some((x) => !Number.isFinite(x))) return null;
      return cmykToRgb({ c, m, y, k });
    }
    default:
      return null;
  }
  const alpha = alphaToken(a[3]);
  if (alpha !== undefined && alpha < 1) out.a = alpha;
  return out;
}

/* -------------------------------------------------------------- convert */

export function rgbToHex({ r, g, b, a }: RGB, withAlpha = true): string {
  const h = (v: number) => Math.round(clamp(v)).toString(16).padStart(2, "0");
  const base = `#${h(r)}${h(g)}${h(b)}`;
  return withAlpha && a !== undefined && a < 1 ? base + h(a * 255) : base;
}

export function rgbToHsl({ r, g, b }: RGB): HSL {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
  }
  return { h: normHue(h), s: s * 100, l: l * 100 };
}

export function hslToRgb({ h, s, l }: HSL): RGB {
  const sn = s / 100;
  const ln = l / 100;
  const k = (n: number) => (n + normHue(h) / 30) % 12;
  const a = sn * Math.min(ln, 1 - ln);
  const f = (n: number) => ln - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return { r: f(0) * 255, g: f(8) * 255, b: f(4) * 255 };
}

export function rgbToHsv({ r, g, b }: RGB): HSV {
  const { h } = rgbToHsl({ r, g, b });
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  return { h, s: max === 0 ? 0 : ((max - min) / max) * 100, v: max * 100 };
}

export function hsvToRgb({ h, s, v }: HSV): RGB {
  const sn = s / 100;
  const vn = v / 100;
  const f = (n: number) => {
    const k = (n + normHue(h) / 60) % 6;
    return vn - vn * sn * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return { r: f(5) * 255, g: f(3) * 255, b: f(1) * 255 };
}

/** sRGB channel (0–255) → linear light (0–1). */
export function toLinear(c: number): number {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

/** Linear light (0–1) → sRGB channel (0–255), unclamped. */
export function fromLinear(v: number): number {
  const s = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.sign(v) * Math.abs(v) ** (1 / 2.4) - 0.055;
  return s * 255;
}

export function rgbToOklab({ r, g, b }: RGB): OKLAB {
  const lr = toLinear(r);
  const lg = toLinear(g);
  const lb = toLinear(b);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  };
}

/** OKLab → sRGB, unclamped (channels may fall outside 0–255 when out of gamut). */
export function oklabToRgbRaw({ l: L, a, b }: OKLAB): RGB {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return {
    r: fromLinear(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    g: fromLinear(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    b: fromLinear(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  };
}

export function oklabToRgb(lab: OKLAB): RGB {
  const raw = oklabToRgbRaw(lab);
  return { r: clamp(raw.r), g: clamp(raw.g), b: clamp(raw.b) };
}

export function rgbToOklch(rgb: RGB): OKLCH {
  const { l, a, b } = rgbToOklab(rgb);
  const c = Math.sqrt(a * a + b * b);
  return { l, c, h: c < 1e-4 ? 0 : normHue((Math.atan2(b, a) * 180) / Math.PI) };
}

const inGamut = (c: RGB) => [c.r, c.g, c.b].every((v) => v >= -0.5 && v <= 255.5);

/**
 * OKLCH → sRGB. Out-of-gamut colours are brought into sRGB by reducing chroma
 * (keeping lightness and hue), as CSS Color 4 recommends.
 */
export function oklchToRgb({ l, c, h }: OKLCH): RGB {
  const lab = (cc: number) => ({ l, a: cc * Math.cos((h * Math.PI) / 180), b: cc * Math.sin((h * Math.PI) / 180) });
  const first = oklabToRgbRaw(lab(c));
  if (inGamut(first) || l <= 0 || l >= 1) return oklabToRgb(lab(c));
  let lo = 0;
  let hi = c;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut(oklabToRgbRaw(lab(mid)))) lo = mid;
    else hi = mid;
  }
  return oklabToRgb(lab(lo));
}

export function rgbToCmyk({ r, g, b }: RGB): CMYK {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const k = 1 - Math.max(rn, gn, bn);
  if (k >= 1) return { c: 0, m: 0, y: 0, k: 100 };
  return { c: ((1 - rn - k) / (1 - k)) * 100, m: ((1 - gn - k) / (1 - k)) * 100, y: ((1 - bn - k) / (1 - k)) * 100, k: k * 100 };
}

export function cmykToRgb({ c, m, y, k }: CMYK): RGB {
  const kk = 1 - clamp(k, 0, 100) / 100;
  return { r: 255 * (1 - clamp(c, 0, 100) / 100) * kk, g: 255 * (1 - clamp(m, 0, 100) / 100) * kk, b: 255 * (1 - clamp(y, 0, 100) / 100) * kk };
}

/* --------------------------------------------------------------- format */

const alphaSuffix = (a: number | undefined, sep: string) => (a !== undefined && a < 1 ? `${sep}${round(a, 2)}` : "");

export function formatRgb(c: RGB): string {
  const [r, g, b] = [c.r, c.g, c.b].map((v) => Math.round(clamp(v)));
  return c.a !== undefined && c.a < 1 ? `rgba(${r}, ${g}, ${b}, ${round(c.a, 2)})` : `rgb(${r}, ${g}, ${b})`;
}

export function formatHsl(c: RGB): string {
  const { h, s, l } = rgbToHsl(c);
  const body = `${Math.round(h)}, ${Math.round(s)}%, ${Math.round(l)}%`;
  return c.a !== undefined && c.a < 1 ? `hsla(${body}, ${round(c.a, 2)})` : `hsl(${body})`;
}

export function formatHsv(c: RGB): string {
  const { h, s, v } = rgbToHsv(c);
  return `hsv(${Math.round(h)}, ${Math.round(s)}%, ${Math.round(v)}%)`;
}

export function formatOklch(c: RGB): string {
  const { l, c: ch, h } = rgbToOklch(c);
  return `oklch(${round(l * 100, 1)}% ${round(ch, 3)} ${round(h, 1)}${alphaSuffix(c.a, " / ")})`;
}

export function formatCmyk(c: RGB): string {
  const { c: cc, m, y, k } = rgbToCmyk(c);
  return `cmyk(${Math.round(cc)}%, ${Math.round(m)}%, ${Math.round(y)}%, ${Math.round(k)}%)`;
}

/* --------------------------------------------------------- perception */

/** WCAG 2.x relative luminance (0 = black, 1 = white). */
export function luminance({ r, g, b }: RGB): number {
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/** WCAG 2.x contrast ratio, 1–21. */
export function contrastRatio(a: RGB, b: RGB): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Composites a translucent colour over an opaque background. */
export function flatten(fg: RGB, bg: RGB): RGB {
  const a = fg.a ?? 1;
  return { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a) };
}

/** Perceptual distance in OKLab (0 = identical; ~0.02 is barely noticeable). */
export function deltaE(a: RGB, b: RGB): number {
  const x = rgbToOklab(a);
  const y = rgbToOklab(b);
  return Math.hypot(x.l - y.l, x.a - y.a, x.b - y.b);
}

/** Closest CSS colour name. `exact` when the hex matches. */
export function nearestName(c: RGB): { name: string; hex: string; exact: boolean; distance: number } {
  let best = { name: "black", hex: "#000000", distance: Infinity };
  const seen = new Set<string>();
  for (const [name, hex] of Object.entries(NAMED_COLORS)) {
    if (seen.has(hex)) continue; // prefer the first spelling (gray before grey)
    seen.add(hex);
    const d = deltaE(c, hexToRgb(hex)!);
    if (d < best.distance) best = { name, hex: `#${hex}`, distance: d };
  }
  return { ...best, exact: best.distance < 1e-6 || rgbToHex(c, false) === best.hex };
}

/** Black or white, whichever reads better on `bg`. */
export function readableOn(bg: RGB): "#000000" | "#ffffff" {
  return contrastRatio(bg, { r: 0, g: 0, b: 0 }) >= contrastRatio(bg, { r: 255, g: 255, b: 255 }) ? "#000000" : "#ffffff";
}

/* ------------------------------------------------------------ generate */

/** Linear mix in sRGB (t = 0 → a, t = 1 → b). */
export function mix(a: RGB, b: RGB, t: number): RGB {
  return { r: a.r + (b.r - a.r) * t, g: a.g + (b.g - a.g) * t, b: a.b + (b.b - a.b) * t };
}

/** Mix in OKLab, which keeps hues cleaner than sRGB mixing. */
export function mixOklab(a: RGB, b: RGB, t: number): RGB {
  const x = rgbToOklab(a);
  const y = rgbToOklab(b);
  return oklabToRgb({ l: x.l + (y.l - x.l) * t, a: x.a + (y.a - x.a) * t, b: x.b + (y.b - x.b) * t });
}

export const WHITE: RGB = { r: 255, g: 255, b: 255 };
export const BLACK: RGB = { r: 0, g: 0, b: 0 };

/** `amount` 0–1 towards white. */
export const tint = (c: RGB, amount: number) => mix(c, WHITE, amount);
/** `amount` 0–1 towards black. */
export const shade = (c: RGB, amount: number) => mix(c, BLACK, amount);

/** Rotates the hue in OKLCH, keeping perceived lightness. */
export function rotateHue(c: RGB, deg: number): RGB {
  const o = rgbToOklch(c);
  return oklchToRgb({ ...o, h: normHue(o.h + deg) });
}

/** Rounded hex helper for UI: any parseable colour → "#rrggbb" (or null). */
export function toHex(input: string): string | null {
  const c = parseColor(input);
  return c ? rgbToHex(c, false) : null;
}

export function randomRgb(rand: () => number = Math.random): RGB {
  return { r: Math.floor(rand() * 256), g: Math.floor(rand() * 256), b: Math.floor(rand() * 256) };
}
