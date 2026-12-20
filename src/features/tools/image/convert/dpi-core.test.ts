import { describe, expect, it } from "vitest";
import { crc32, dpiForWidthCm, dpiToPpm, jfifSegment, pngChunk, ppmToDpi, printSize, readDpi, sniff, writeDpi } from "./dpi-core";

const bytes = (...xs: number[]) => new Uint8Array(xs);
const ascii = (s: string) => Array.from(s, (c) => c.charCodeAt(0));
const cat = (...parts: (Uint8Array | number[])[]) => {
  const flat = parts.flatMap((p) => Array.from(p));
  return new Uint8Array(flat);
};
const be16 = (v: number) => [(v >> 8) & 0xff, v & 0xff];
const be32 = (v: number) => [(v >>> 24) & 0xff, (v >>> 16) & 0xff, (v >>> 8) & 0xff, v & 0xff];
const le16 = (v: number) => [v & 0xff, (v >> 8) & 0xff];
const le32 = (v: number) => [v & 0xff, (v >>> 8) & 0xff, (v >>> 16) & 0xff, (v >>> 24) & 0xff];

/* ------------------------------------------------------- minimal JPEG files */

const SOI = [0xff, 0xd8];
const EOI = [0xff, 0xd9];
/** SOF0 for a 3-component image of w × h. */
const sof0 = (w: number, h: number) => [0xff, 0xc0, ...be16(17), 8, ...be16(h), ...be16(w), 3, 1, 0x22, 0, 2, 0x11, 1, 3, 0x11, 1];
/** SOS header plus a few bytes of "entropy-coded data" that must survive untouched. */
const SCAN = [0xff, 0xda, ...be16(12), 3, 1, 0, 2, 0x11, 3, 0x11, 0, 63, 0, 0x12, 0x34, 0xff, 0x00, 0x56];
const jfif = (unit: number, x: number, y: number) => [0xff, 0xe0, ...be16(16), ...ascii("JFIF"), 0, 1, 2, unit, ...be16(x), ...be16(y), 0, 0];

/** An Exif APP1 whose IFD0 has XResolution, YResolution and ResolutionUnit. */
function exifApp1(le: boolean, xNum: number, xDen: number, unit: number) {
  const w16 = le ? le16 : be16;
  const w32 = le ? le32 : be32;
  // TIFF header (8) + IFD0: count (2) + 3 entries (36) + next IFD (4) = 50, then two rationals (16).
  const entry = (tag: number, type: number, count: number, value: number[]) => [...w16(tag), ...w16(type), ...w32(count), ...value];
  const tiff = [
    ...(le ? [0x49, 0x49, 0x2a, 0x00] : [0x4d, 0x4d, 0x00, 0x2a]),
    ...w32(8),
    ...w16(3),
    ...entry(0x011a, 5, 1, w32(50)),
    ...entry(0x011b, 5, 1, w32(58)),
    ...entry(0x0128, 3, 1, [...w16(unit), 0, 0]),
    ...w32(0),
    ...w32(xNum),
    ...w32(xDen),
    ...w32(xNum),
    ...w32(xDen),
  ];
  const data = [...ascii("Exif"), 0, 0, ...tiff];
  return [0xff, 0xe1, ...be16(data.length + 2), ...data];
}

const jpegWithJfif = (unit = 1, x = 72, y = 72) => cat(SOI, jfif(unit, x, y), sof0(640, 480), SCAN, EOI);
const jpegWithExifOnly = (le = true) => cat(SOI, exifApp1(le, 72, 1, 2), sof0(4000, 3000), SCAN, EOI);

/* -------------------------------------------------------- minimal PNG files */

const SIG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const ihdr = (w: number, h: number) => pngChunk("IHDR", cat(be32(w), be32(h), [8, 6, 0, 0, 0]));
const idat = pngChunk("IDAT", bytes(0x78, 0x9c, 0x63, 0x00, 0x00, 0x00, 0x01, 0x00, 0x01));
const iend = pngChunk("IEND", new Uint8Array(0));
const png = (...middle: Uint8Array[]) => cat(SIG, ihdr(1200, 800), ...middle, idat, iend);

/** Walk the chunks and verify every CRC. */
function chunkList(b: Uint8Array) {
  const out: { type: string; data: Uint8Array; crcOk: boolean }[] = [];
  let o = 8;
  while (o < b.length) {
    const len = ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0;
    const type = String.fromCharCode(...b.subarray(o + 4, o + 8));
    const data = b.subarray(o + 8, o + 8 + len);
    const stored = ((b[o + 8 + len] << 24) | (b[o + 9 + len] << 16) | (b[o + 10 + len] << 8) | b[o + 11 + len]) >>> 0;
    out.push({ type, data, crcOk: stored === crc32(b.subarray(o + 4, o + 8 + len)) });
    o += 12 + len;
  }
  return out;
}

const endsWith = (b: Uint8Array, tail: number[]) => tail.every((v, i) => b[b.length - tail.length + i] === v);

describe("crc32", () => {
  it("matches the standard check values", () => {
    expect(crc32(new Uint8Array(ascii("123456789")))).toBe(0xcbf43926);
    expect(crc32(new Uint8Array(ascii("IEND")))).toBe(0xae426082);
    expect(crc32(new Uint8Array(0))).toBe(0);
  });
  it("builds chunks with the known IEND bytes", () => {
    expect(Array.from(iend)).toEqual([0, 0, 0, 0, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82]);
  });
});

describe("sniff", () => {
  it("recognises JPG and PNG and nothing else", () => {
    expect(sniff(jpegWithJfif())).toBe("jpeg");
    expect(sniff(png())).toBe("png");
    expect(sniff(new Uint8Array(ascii("RIFF....WEBP")))).toBeNull();
    expect(sniff(new Uint8Array(0))).toBeNull();
  });
});

describe("JPG density", () => {
  it("reads JFIF density in dots per inch and per cm", () => {
    expect(readDpi(jpegWithJfif(1, 300, 300))).toMatchObject({ kind: "jpeg", width: 640, height: 480, dpiX: 300, dpiY: 300, source: "jfif" });
    expect(readDpi(jpegWithJfif(2, 118, 118))).toMatchObject({ dpiX: 299.72, source: "jfif" });
  });

  it("treats unit 0 (aspect ratio only) as no DPI", () => {
    expect(readDpi(jpegWithJfif(0, 1, 1))).toMatchObject({ dpiX: null, source: "none" });
  });

  it("rewrites the JFIF segment in place without touching anything else", () => {
    const src = jpegWithJfif(1, 72, 72);
    const out = writeDpi(src, 300);
    expect(out.length).toBe(src.length);
    expect(readDpi(out)).toMatchObject({ dpiX: 300, dpiY: 300, source: "jfif" });
    const diff = Array.from(out).flatMap((v, i) => (v !== src[i] ? [i] : []));
    // Only the density bytes (offsets 14–17: X and Y density) change.
    expect(diff).toEqual([14, 15, 16, 17]);
    expect(endsWith(out, [0x12, 0x34, 0xff, 0x00, 0x56, 0xff, 0xd9])).toBe(true);
  });

  it("switches a dots-per-cm or aspect-only JFIF to dots per inch", () => {
    const out = writeDpi(jpegWithJfif(0, 1, 1), 96);
    expect(out[13]).toBe(1);
    expect(readDpi(out)).toMatchObject({ dpiX: 96, source: "jfif" });
  });

  it("adds a JFIF APP0 right after SOI when the file has none", () => {
    const src = cat(SOI, sof0(10, 10), SCAN, EOI);
    const out = writeDpi(src, 150);
    expect(out.length).toBe(src.length + 18);
    expect(Array.from(out.subarray(0, 20))).toEqual([...SOI, ...Array.from(jfifSegment(150))]);
    expect(Array.from(out.subarray(20))).toEqual(Array.from(src.subarray(2)));
    expect(readDpi(out)).toMatchObject({ width: 10, height: 10, dpiX: 150, source: "jfif" });
  });

  it("reads Exif resolution in both byte orders and updates it with the JFIF value", () => {
    for (const le of [true, false]) {
      const src = jpegWithExifOnly(le);
      expect(readDpi(src)).toMatchObject({ width: 4000, height: 3000, dpiX: 72, dpiY: 72, source: "exif" });
      const out = writeDpi(src, 300);
      expect(readDpi(out)).toMatchObject({ dpiX: 300, source: "jfif" });
      // The Exif copy says 300 too: strip the new JFIF segment and read again.
      const exifOnly = cat(out.subarray(0, 2), out.subarray(20));
      expect(readDpi(exifOnly)).toMatchObject({ dpiX: 300, dpiY: 300, source: "exif" });
    }
  });

  it("converts Exif centimetre units", () => {
    const src = cat(SOI, exifApp1(true, 118, 1, 3), sof0(10, 10), SCAN, EOI);
    expect(readDpi(src).dpiX).toBe(299.72);
  });

  it("rounds JPG density to a whole number and rejects out-of-range values", () => {
    expect(readDpi(writeDpi(jpegWithJfif(), 299.6)).dpiX).toBe(300);
    expect(() => writeDpi(jpegWithJfif(), 0)).toThrow(/between 1 and 65535/);
    expect(() => writeDpi(jpegWithJfif(), 70000)).toThrow(/between/);
    expect(() => writeDpi(jpegWithJfif(), Number.NaN)).toThrow(/between/);
  });

  it("reports damaged files", () => {
    expect(() => readDpi(cat(SOI, [0xff, 0xe0, 0x00, 0x40, 1, 2]))).toThrow(/damaged/);
  });
});

describe("PNG pHYs", () => {
  it("converts between DPI and pixels per metre", () => {
    expect(dpiToPpm(300)).toBe(11811);
    expect(dpiToPpm(72)).toBe(2835);
    expect(ppmToDpi(11811)).toBe(300);
    expect(ppmToDpi(2835)).toBe(72.01);
    expect(ppmToDpi(3780)).toBe(96.01);
  });

  it("reports no DPI when pHYs is missing", () => {
    expect(readDpi(png())).toMatchObject({ kind: "png", width: 1200, height: 800, dpiX: null, source: "none" });
  });

  it("inserts pHYs right after IHDR with a valid CRC", () => {
    const src = png();
    const out = writeDpi(src, 300);
    expect(out.length).toBe(src.length + 21);
    const list = chunkList(out);
    expect(list.map((c) => c.type)).toEqual(["IHDR", "pHYs", "IDAT", "IEND"]);
    expect(list.every((c) => c.crcOk)).toBe(true);
    expect(Array.from(list[1].data)).toEqual([0, 0, 0x2e, 0x23, 0, 0, 0x2e, 0x23, 1]);
    expect(readDpi(out)).toMatchObject({ dpiX: 300, dpiY: 300, source: "phys" });
    // IDAT bytes are identical.
    expect(Array.from(list[2].data)).toEqual(Array.from(chunkList(src)[1].data));
  });

  it("replaces an existing pHYs instead of adding a second", () => {
    const old = pngChunk("pHYs", cat(be32(2835), be32(2835), [1]));
    const text = pngChunk("tEXt", new Uint8Array([...ascii("Title"), 0, ...ascii("Test")]));
    const src = png(text, old);
    expect(readDpi(src).dpiX).toBe(72.01);
    const out = writeDpi(src, 600);
    const list = chunkList(out);
    expect(list.map((c) => c.type)).toEqual(["IHDR", "tEXt", "pHYs", "IDAT", "IEND"]);
    expect(list.every((c) => c.crcOk)).toBe(true);
    expect(out.length).toBe(src.length);
    expect(readDpi(out).dpiX).toBe(600);
  });

  it("ignores pHYs with an unknown unit", () => {
    const aspect = pngChunk("pHYs", cat(be32(1), be32(1), [0]));
    expect(readDpi(png(aspect)).dpiX).toBeNull();
  });

  it("rejects damaged PNGs", () => {
    expect(() => readDpi(cat(SIG, idat))).toThrow(/IHDR/);
    expect(() => readDpi(cat(SIG, ihdr(1, 1).subarray(0, 10)))).toThrow(/damaged/);
  });
});

describe("other formats and print size", () => {
  it("explains that WebP has no DPI field", () => {
    expect(() => readDpi(new Uint8Array(ascii("RIFF0000WEBPVP8 ")))).toThrow(/Only JPG and PNG/);
  });

  it("works out print size and DPI for a print width", () => {
    const p = printSize(3000, 2000, 300);
    expect(p.inW).toBe(10);
    expect(p.cmW).toBeCloseTo(25.4, 5);
    expect(p.cmH).toBeCloseTo(16.93, 2);
    expect(dpiForWidthCm(3000, 25.4)).toBe(300);
    expect(dpiForWidthCm(3000, 0)).toBe(0);
  });
});
