import { decodePDFRawStream, PDFContext, PDFDict, PDFName, PDFRawStream } from "@cantoo/pdf-lib";

/**
 * A small PNG decoder for the redaction tool, which needs the colours of a
 * tiny downscaled copy of each region (React Native can't read pixels back
 * from an image). Handles 8-bit greyscale, RGB, palette, grey+alpha and RGBA,
 * non-interlaced: what the phone's own image encoder writes. Pure TS.
 */

let ctx: PDFContext | null = null;

/** zlib inflate via pdf-lib's FlateDecode (Hermes has no DecompressionStream). */
export function inflate(bytes: Uint8Array): Uint8Array {
  ctx ??= PDFContext.create();
  const dict = PDFDict.withContext(ctx);
  dict.set(PDFName.of("Filter"), PDFName.of("FlateDecode"));
  return decodePDFRawStream(PDFRawStream.of(dict, bytes)).decode();
}

export type RgbaImage = { width: number; height: number; data: Uint8ClampedArray };

const SIG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

export function decodePng(b: Uint8Array): RgbaImage {
  if (!SIG.every((v, i) => b[i] === v)) throw new Error("Not a PNG file.");
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let p = 8;
  let width = 0;
  let height = 0;
  let depth = 0;
  let type = 0;
  let interlace = 0;
  let palette: Uint8Array | null = null;
  let trns: Uint8Array | null = null;
  const idat: Uint8Array[] = [];
  while (p + 8 <= b.length) {
    const len = dv.getUint32(p);
    const name = String.fromCharCode(b[p + 4], b[p + 5], b[p + 6], b[p + 7]);
    const data = b.subarray(p + 8, p + 8 + len);
    if (name === "IHDR") {
      width = dv.getUint32(p + 8);
      height = dv.getUint32(p + 12);
      depth = b[p + 16];
      type = b[p + 17];
      interlace = b[p + 20];
    } else if (name === "PLTE") palette = data;
    else if (name === "tRNS") trns = data;
    else if (name === "IDAT") idat.push(data);
    else if (name === "IEND") break;
    p += 12 + len;
  }
  if (!width || !height) throw new Error("This PNG has no image header.");
  if (depth !== 8) throw new Error(`PNG bit depth ${depth} isn't supported here.`);
  if (interlace) throw new Error("Interlaced PNGs aren't supported here.");
  const channels = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[type as 0 | 2 | 3 | 4 | 6];
  if (!channels) throw new Error(`PNG colour type ${type} isn't supported.`);
  const joined = new Uint8Array(idat.reduce((s, x) => s + x.length, 0));
  let o = 0;
  for (const x of idat) {
    joined.set(x, o);
    o += x.length;
  }
  const raw = inflate(joined);
  const stride = width * channels;
  if (raw.length < height * (stride + 1)) throw new Error("This PNG is truncated.");
  const px = new Uint8Array(height * stride);
  for (let y = 0; y < height; y++) {
    const f = raw[y * (stride + 1)];
    const src = y * (stride + 1) + 1;
    const dst = y * stride;
    for (let i = 0; i < stride; i++) {
      const x = raw[src + i];
      const a = i >= channels ? px[dst + i - channels] : 0;
      const up = y > 0 ? px[dst - stride + i] : 0;
      const c = y > 0 && i >= channels ? px[dst - stride + i - channels] : 0;
      let v: number;
      if (f === 0) v = x;
      else if (f === 1) v = x + a;
      else if (f === 2) v = x + up;
      else if (f === 3) v = x + ((a + up) >> 1);
      else if (f === 4) {
        const pp = a + up - c;
        const pa = Math.abs(pp - a);
        const pb = Math.abs(pp - up);
        const pc = Math.abs(pp - c);
        v = x + (pa <= pb && pa <= pc ? a : pb <= pc ? up : c);
      } else throw new Error("This PNG uses an unknown row filter.");
      px[dst + i] = v & 255;
    }
  }
  const out = new Uint8ClampedArray(width * height * 4);
  for (let i = 0, j = 0; i < width * height; i++, j += channels) {
    const k = i * 4;
    if (type === 6) out.set(px.subarray(j, j + 4), k);
    else if (type === 2) {
      out[k] = px[j];
      out[k + 1] = px[j + 1];
      out[k + 2] = px[j + 2];
      out[k + 3] = 255;
    } else if (type === 0) {
      out[k] = out[k + 1] = out[k + 2] = px[j];
      out[k + 3] = 255;
    } else if (type === 4) {
      out[k] = out[k + 1] = out[k + 2] = px[j];
      out[k + 3] = px[j + 1];
    } else {
      const idx = px[j];
      out[k] = palette?.[idx * 3] ?? 0;
      out[k + 1] = palette?.[idx * 3 + 1] ?? 0;
      out[k + 2] = palette?.[idx * 3 + 2] ?? 0;
      out[k + 3] = trns && idx < trns.length ? trns[idx] : 255;
    }
  }
  return { width, height, data: out };
}
