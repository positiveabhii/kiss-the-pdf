import { zlibInflate } from "@web/features/tools/convert/ops/zlib";
import type { Rgba } from "@web/features/tools/pages/analysis/pixels";

/**
 * A small PNG decoder (non-interlaced, 8- or 16-bit, any colour type, plus
 * 1/2/4-bit grey and palette), so page renders from the native renderer can
 * be read as pixels in JavaScript. React Native has no canvas; the website
 * reads pixels with getImageData instead.
 */

const SIG = [137, 80, 78, 71, 13, 10, 26, 10];

function paeth(a: number, b: number, c: number) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

export async function decodePng(bytes: Uint8Array): Promise<Rgba> {
  for (let i = 0; i < 8; i++) if (bytes[i] !== SIG[i]) throw new Error("Not a PNG image.");
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let pos = 8;
  let width = 0;
  let height = 0;
  let depth = 8;
  let colorType = 6;
  let interlace = 0;
  let palette: Uint8Array | null = null;
  let trns: Uint8Array | null = null;
  const idat: Uint8Array[] = [];
  while (pos + 8 <= bytes.length) {
    const len = dv.getUint32(pos);
    const type = String.fromCharCode(bytes[pos + 4], bytes[pos + 5], bytes[pos + 6], bytes[pos + 7]);
    const data = bytes.subarray(pos + 8, pos + 8 + len);
    pos += 12 + len;
    if (type === "IHDR") {
      width = dv.getUint32(pos - 12 - len + 8);
      height = dv.getUint32(pos - 12 - len + 12);
      depth = data[8];
      colorType = data[9];
      interlace = data[12];
    } else if (type === "PLTE") palette = data;
    else if (type === "tRNS") trns = data;
    else if (type === "IDAT") idat.push(data);
    else if (type === "IEND") break;
  }
  if (!width || !height) throw new Error("This PNG has no image header.");
  if (interlace) throw new Error("Interlaced PNGs aren't supported here.");
  const total = idat.reduce((s, d) => s + d.length, 0);
  const joined = new Uint8Array(total);
  let o = 0;
  for (const d of idat) {
    joined.set(d, o);
    o += d.length;
  }
  const raw = await zlibInflate(joined);

  const channels = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[colorType as 0 | 2 | 3 | 4 | 6];
  if (!channels) throw new Error("Unknown PNG colour type.");
  const bitsPerPixel = channels * depth;
  const bpp = Math.max(1, bitsPerPixel >> 3);
  const stride = Math.ceil((width * bitsPerPixel) / 8);
  if (raw.length < height * (stride + 1)) throw new Error("This PNG's image data is incomplete.");

  // Undo the per-row filters in place, row by row.
  const px = new Uint8Array(height * stride);
  for (let y = 0; y < height; y++) {
    const f = raw[y * (stride + 1)];
    const src = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    const row = px.subarray(y * stride, (y + 1) * stride);
    const prev = y > 0 ? px.subarray((y - 1) * stride, y * stride) : null;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? row[x - bpp] : 0;
      const b = prev ? prev[x] : 0;
      const c = prev && x >= bpp ? prev[x - bpp] : 0;
      const v = src[x];
      row[x] = (f === 0 ? v : f === 1 ? v + a : f === 2 ? v + b : f === 3 ? v + ((a + b) >> 1) : f === 4 ? v + paeth(a, b, c) : v) & 0xff;
    }
  }

  const out = new Uint8Array(width * height * 4);
  const sample = (row: number, i: number): number => {
    // i = sample index within the row.
    if (depth === 8) return px[row * stride + i];
    if (depth === 16) return px[row * stride + i * 2];
    const bit = i * depth;
    const byte = px[row * stride + (bit >> 3)];
    const shift = 8 - depth - (bit & 7);
    return (byte >> shift) & ((1 << depth) - 1);
  };
  const scale = depth < 8 && colorType !== 3 ? 255 / ((1 << depth) - 1) : 1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const d = (y * width + x) * 4;
      if (colorType === 3) {
        const idx = sample(y, x);
        out[d] = palette?.[idx * 3] ?? 0;
        out[d + 1] = palette?.[idx * 3 + 1] ?? 0;
        out[d + 2] = palette?.[idx * 3 + 2] ?? 0;
        out[d + 3] = trns && idx < trns.length ? trns[idx] : 255;
      } else if (colorType === 0 || colorType === 4) {
        const g = Math.round(sample(y, x * channels) * scale);
        out[d] = out[d + 1] = out[d + 2] = g;
        out[d + 3] = colorType === 4 ? sample(y, x * 2 + 1) : 255;
      } else {
        out[d] = sample(y, x * channels);
        out[d + 1] = sample(y, x * channels + 1);
        out[d + 2] = sample(y, x * channels + 2);
        out[d + 3] = colorType === 6 ? sample(y, x * 4 + 3) : 255;
      }
    }
  }
  return { data: out, width, height };
}
