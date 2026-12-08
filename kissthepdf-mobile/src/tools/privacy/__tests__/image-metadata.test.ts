/**
 * Lossless metadata stripping (the website's image-metadata.ts) checked on the
 * website's own fixture files, read back with the app's EXIF reader instead of
 * exifr (which the app doesn't bundle). Fixture builders copied from
 * kissthepdf-web/src/features/tools/secure/image-metadata.test.ts.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { deflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { assessPrivacy, readGps, summarize } from "@web/features/tools/secure/exif-info";
import { crc32, detectImageFormat, readTiffOrientation, removeGpsFromTiff, stripImageMetadata } from "@web/features/tools/secure/image-metadata";
import { leftoverMetadata, parseIptc, parseXmp, readImageMetadata } from "../exif-read";
import { decodePng } from "../png-decode";

/* ---------- fixture builders ---------- */

const ascii = (s: string) => Array.from(s, (c) => c.charCodeAt(0));
const u8 = (...parts: (number[] | Uint8Array)[]) => {
  const flat: number[] = [];
  for (const p of parts) flat.push(...Array.from(p));
  return new Uint8Array(flat);
};
const le16 = (n: number) => [n & 0xff, n >> 8];
const le32 = (n: number) => [n & 0xff, (n >> 8) & 0xff, (n >> 16) & 0xff, n >>> 24];
const be16 = (n: number) => [n >> 8, n & 0xff];
const be32 = (n: number) => [n >>> 24, (n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff];

/**
 * Little-endian TIFF: IFD0 {Make "Canon", Orientation 6, GPSInfo} ;
 * GPS IFD {LatRef "N", Lat 51/1 30/1 0/1, LonRef "W", Lon 0/1 7/1 0/1}.
 */
function tiffWithGps(): Uint8Array {
  const ifd0 = 8;
  const ifd0Size = 2 + 3 * 12 + 4; // 42
  const makeOff = ifd0 + ifd0Size; // 50
  const gpsOff = makeOff + 6; // 56
  const gpsSize = 2 + 4 * 12 + 4; // 54
  const latOff = gpsOff + gpsSize; // 110
  const lonOff = latOff + 24;
  const entry = (tag: number, type: number, count: number, value: number[]) => [...le16(tag), ...le16(type), ...le32(count), ...value];
  const rat = (a: number) => [...le32(a), ...le32(1)];
  return u8(
    ascii("II"), le16(42), le32(ifd0),
    le16(3),
    entry(0x010f, 2, 6, le32(makeOff)),
    entry(0x0112, 3, 1, [...le16(6), 0, 0]),
    entry(0x8825, 4, 1, le32(gpsOff)),
    le32(0),
    ascii("Canon\0"),
    le16(4),
    entry(0x0001, 2, 2, [...ascii("N\0"), 0, 0]),
    entry(0x0002, 5, 3, le32(latOff)),
    entry(0x0003, 2, 2, [...ascii("W\0"), 0, 0]),
    entry(0x0004, 5, 3, le32(lonOff)),
    le32(0),
    rat(51), rat(30), rat(0),
    rat(0), rat(7), rat(0)
  );
}

const seg = (marker: number, payload: number[] | Uint8Array) => u8([0xff, marker], be16(payload.length + 2), payload);
const XMP = u8(ascii("http://ns.adobe.com/xap/1.0/\0"), ascii('<x:xmpmeta><rdf:Description exif:GPSLatitude="51,30N"/></x:xmpmeta>'));
const ENTROPY = [0x12, 0xff, 0x00, 0x34, 0xff, 0xd0, 0x56, 0x78];

function jpeg(): Uint8Array {
  return u8(
    [0xff, 0xd8],
    seg(0xe0, u8(ascii("JFIF\0"), [1, 1, 0, 0, 1, 0, 1, 0, 0])),
    seg(0xe1, u8(ascii("Exif\0\0"), tiffWithGps())),
    seg(0xe1, XMP),
    seg(0xe2, u8(ascii("ICC_PROFILE\0"), [1, 1, 9, 9, 9])),
    seg(0xed, u8(ascii("Photoshop 3.0\0"), [1, 2, 3])),
    seg(0xfe, ascii("shot by Jane")),
    seg(0xdb, [0, ...new Array(64).fill(1)]),
    seg(0xc0, [8, 0, 1, 0, 1, 1, 1, 0x11, 0]),
    seg(0xda, [1, 1, 0, 0, 63, 0]),
    ENTROPY,
    [0xff, 0xd9],
    ascii("TRAILINGVIDEO")
  );
}

function pngChunk(type: string, data: number[] | Uint8Array): Uint8Array {
  const body = u8(ascii(type), data);
  return u8(be32(data.length), body, be32(crc32(body)));
}

function png(): Uint8Array {
  return u8(
    [0x89, ...ascii("PNG"), 0x0d, 0x0a, 0x1a, 0x0a],
    pngChunk("IHDR", [...be32(1), ...be32(1), 8, 6, 0, 0, 0]),
    pngChunk("eXIf", tiffWithGps()),
    pngChunk("tEXt", ascii("Author\0Jane")),
    pngChunk("iTXt", u8(ascii("XML:com.adobe.xmp\0\0\0\0\0"), ascii("<x/>"))),
    pngChunk("tIME", [7, 234, 1, 1, 0, 0, 0]),
    pngChunk("sRGB", [0]),
    pngChunk("IDAT", [1, 2, 3, 4, 5]),
    pngChunk("IEND", [])
  );
}

function riffChunk(type: string, data: number[] | Uint8Array): Uint8Array {
  return u8(ascii(type), le32(data.length), data, data.length & 1 ? [0] : []);
}
function webp(): Uint8Array {
  const body = u8(
    ascii("WEBP"),
    riffChunk("VP8X", [0x20 | 0x08 | 0x04, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
    riffChunk("ICCP", [1, 2, 3]),
    riffChunk("VP8 ", [9, 9, 9, 9]),
    riffChunk("EXIF", tiffWithGps()),
    riffChunk("XMP ", ascii("<x/>"))
  );
  return u8(ascii("RIFF"), le32(body.length), body);
}

const contains = (hay: Uint8Array, needle: number[] | Uint8Array) => {
  const n = Array.from(needle);
  outer: for (let i = 0; i + n.length <= hay.length; i++) {
    for (let j = 0; j < n.length; j++) if (hay[i + j] !== n[j]) continue outer;
    return true;
  }
  return false;
};

/* ---------- tests ---------- */

const gpsOf = (b: Uint8Array) => {
  const s = readImageMetadata(b).segments;
  return s ? readGps(s) : null;
};

describe("readImageMetadata (the app's exifr stand-in)", () => {
  it("reads IFD0, GPS (as decimals), XMP and the comment from the JPEG fixture", () => {
    const r = readImageMetadata(jpeg());
    expect(r.format).toBe("jpeg");
    const s = r.segments!;
    expect(s.ifd0?.Make).toBe("Canon");
    expect(s.ifd0?.Orientation).toBe("Rotate 90 CW");
    expect(s.gps?.GPSLatitudeRef).toBe("N");
    expect(s.gps?.latitude).toBeCloseTo(51.5, 5);
    expect(s.gps?.longitude).toBeCloseTo(-7 / 60, 5);
    expect(s.xmp?.GPSLatitude).toBe("51,30N");
    expect(s.comment?.Comment).toBe("shot by Jane");
    expect(s.jfif?.JFIFVersion).toBe("1.01");
    expect(s.icc).toBeTruthy();
    const g = readGps(s)!;
    expect(g.latitude).toBeCloseTo(51.5, 5);
    expect(assessPrivacy(s)[0]).toMatchObject({ level: "high", title: "Exact location" });
    expect(summarize(s).find((x) => x.label === "Camera")?.value).toBe("Canon");
  });

  it("reads the PNG and WebP fixtures", () => {
    const p = readImageMetadata(png()).segments!;
    expect(p.ihdr?.ImageWidth).toBe(1);
    expect(p.gps?.latitude).toBeCloseTo(51.5, 5);
    expect(p.png?.Author).toBe("Jane");
    expect(p.png?.ModifyDate).toBe("2026-01-01 00:00:00");
    const w = readImageMetadata(webp()).segments!;
    expect(w.ifd0?.Make).toBe("Canon");
    expect(w.gps?.longitude).toBeCloseTo(-7 / 60, 5);
  });

  it("finds EXIF in a HEIC by signature", () => {
    const heic = u8([0, 0, 0, 24], ascii("ftypheic"), new Array(40).fill(0), [0, 0, 0, 6], ascii("Exif\0\0"), tiffWithGps());
    expect(detectImageFormat(heic)).toBe("heic");
    expect(gpsOf(heic)?.latitude).toBeCloseTo(51.5, 5);
  });

  it("returns null segments for a file without metadata", () => {
    const r = stripImageMetadata(jpeg(), { mode: "all", keepColorProfile: false, keepOrientation: false });
    expect(readImageMetadata(r.data).segments?.ifd0).toBeUndefined();
    expect(leftoverMetadata(r.data)).toEqual([]);
  });

  it("parses XMP attributes and lists, and IPTC records", () => {
    const x = parseXmp('<x:xmpmeta><rdf:RDF><rdf:Description xmp:CreatorTool="Lightroom" photoshop:City="Pune"><dc:creator><rdf:Seq><rdf:li>Jane &amp; Co</rdf:li></rdf:Seq></dc:creator><dc:subject><rdf:Bag><rdf:li>a</rdf:li><rdf:li>b</rdf:li></rdf:Bag></dc:subject></rdf:Description></rdf:RDF></x:xmpmeta>');
    expect(x).toMatchObject({ CreatorTool: "Lightroom", City: "Pune", creator: "Jane & Co", subject: "a, b" });
    const rec = (ds: number, s: string) => [0x1c, 2, ds, 0, s.length, ...ascii(s)];
    const iim = u8(rec(90, "Mumbai"), rec(25, "food"), rec(25, "rain"), rec(80, "Jane"));
    const app13 = u8(ascii("Photoshop 3.0\0"), ascii("8BIM"), [0x04, 0x04], [0, 0], be32(iim.length), iim);
    expect(parseIptc(app13)).toEqual({ City: "Mumbai", Keywords: "food, rain", "By-line": "Jane" });
  });

  it("reads a real camera JPEG without crashing", () => {
    const real = readFileSync(resolve(__dirname, "../../../lib/__tests__/fixtures/photo-q95.jpg"));
    const r = readImageMetadata(new Uint8Array(real));
    expect(r.format).toBe("jpeg");
  });
});

describe("stripImageMetadata (lossless), verified by reading the result back", () => {
  it("JPEG all: no GPS, no camera, orientation kept, pixel data byte-identical", () => {
    const r = stripImageMetadata(jpeg(), { mode: "all", keepColorProfile: true, keepOrientation: true });
    expect(gpsOf(r.data)).toBeNull();
    const s = readImageMetadata(r.data).segments!;
    expect(s.ifd0).toEqual({ Orientation: "Rotate 90 CW" });
    expect(s.comment).toBeUndefined();
    expect(s.xmp).toBeUndefined();
    expect(contains(r.data, ENTROPY)).toBe(true);
    expect(contains(r.data, ascii("TRAILING"))).toBe(false);
    expect(leftoverMetadata(r.data)).toEqual([]);
  });

  it("JPEG location: camera kept, GPS gone", () => {
    const r = stripImageMetadata(jpeg(), { mode: "location", keepColorProfile: true, keepOrientation: true });
    expect(r.gpsRemoved).toBe(true);
    expect(gpsOf(r.data)).toBeNull();
    expect(readImageMetadata(r.data).segments?.ifd0?.Make).toBe("Canon");
  });

  it("PNG all and location", () => {
    const all = stripImageMetadata(png(), { mode: "all", keepColorProfile: true, keepOrientation: false });
    expect(readImageMetadata(all.data).segments?.png).toBeUndefined();
    expect(gpsOf(all.data)).toBeNull();
    const kept = stripImageMetadata(png(), { mode: "all", keepColorProfile: false, keepOrientation: true });
    expect(readImageMetadata(kept.data).segments?.ifd0?.Orientation).toBe("Rotate 90 CW");
    const loc = stripImageMetadata(png(), { mode: "location", keepColorProfile: true, keepOrientation: true });
    expect(gpsOf(loc.data)).toBeNull();
    const dv = new DataView(loc.data.buffer);
    let p = 8;
    while (p < loc.data.length) {
      const len = dv.getUint32(p);
      expect(dv.getUint32(p + 8 + len)).toBe(crc32(loc.data.subarray(p + 4, p + 8 + len)));
      p += 12 + len;
    }
  });

  it("WebP all and location", () => {
    const all = stripImageMetadata(webp(), { mode: "all", keepColorProfile: true, keepOrientation: false });
    expect(readImageMetadata(all.data).segments?.ifd0).toBeUndefined();
    expect(contains(all.data, [9, 9, 9, 9])).toBe(true);
    const loc = stripImageMetadata(webp(), { mode: "location", keepColorProfile: true, keepOrientation: true });
    expect(gpsOf(loc.data)).toBeNull();
    expect(readImageMetadata(loc.data).segments?.ifd0?.Make).toBe("Canon");
  });

  it("TIFF helpers", () => {
    const t = tiffWithGps();
    expect(readTiffOrientation(t)).toBe(6);
    expect(removeGpsFromTiff(t)).toBe(true);
    expect(contains(t, [51, 0, 0, 0, 1, 0, 0, 0])).toBe(false);
  });

  it("refuses HEIC with a readable message", () => {
    expect(() => stripImageMetadata(u8([0, 0, 0, 24], ascii("ftypheic")))).toThrow(/HEIC/);
  });
});

describe("decodePng", () => {
  const pngOf = (w: number, h: number, type: number, rows: number[][]) => {
    const raw = u8(...rows.map((r) => r));
    return u8([0x89, ...ascii("PNG"), 0x0d, 0x0a, 0x1a, 0x0a], pngChunk("IHDR", [...be32(w), ...be32(h), 8, type, 0, 0, 0]), pngChunk("IDAT", new Uint8Array(deflateSync(raw))), pngChunk("IEND", []));
  };
  it("decodes RGB with every row filter", () => {
    // 2×5 RGB, rows use filters 0..4; source pixels (10,20,30) (40,50,60) on every row.
    const px = [10, 20, 30, 40, 50, 60];
    const rows = [
      [0, ...px],
      [1, 10, 20, 30, 30, 30, 30], // sub
      [2, 0, 0, 0, 0, 0, 0], // up
      [3, 10 - 5, 20 - 10, 30 - 15, 40 - 25, 50 - 35, 60 - 45], // average: (left + up) >> 1
      [4, 0, 0, 0, 0, 0, 0], // paeth picks up (same row above)
    ];
    const img = decodePng(pngOf(2, 5, 2, rows));
    expect(img.width).toBe(2);
    for (let y = 0; y < 5; y++) expect(Array.from(img.data.subarray(y * 8, y * 8 + 8))).toEqual([10, 20, 30, 255, 40, 50, 60, 255]);
  });
  it("decodes RGBA and grey", () => {
    expect(Array.from(decodePng(pngOf(1, 1, 6, [[0, 1, 2, 3, 4]])).data)).toEqual([1, 2, 3, 4]);
    expect(Array.from(decodePng(pngOf(1, 1, 0, [[0, 77]])).data)).toEqual([77, 77, 77, 255]);
  });
});
