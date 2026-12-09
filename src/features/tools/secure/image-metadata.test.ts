import { describe, expect, it } from "vitest";
import exifr from "exifr";
import { crc32, detectImageFormat, readTiffOrientation, removeGpsFromTiff, stripImageMetadata, cleanName } from "./image-metadata";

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

describe("detectImageFormat", () => {
  it("recognises containers by magic bytes", () => {
    expect(detectImageFormat(jpeg())).toBe("jpeg");
    expect(detectImageFormat(png())).toBe("png");
    expect(detectImageFormat(webp())).toBe("webp");
    expect(detectImageFormat(u8([0, 0, 0, 24], ascii("ftypheic")))).toBe("heic");
    expect(detectImageFormat(u8(ascii("GIF89a")))).toBe("gif");
    expect(detectImageFormat(u8([1, 2, 3, 4]))).toBe("unknown");
  });
});

describe("TIFF helpers", () => {
  it("reads orientation", () => {
    expect(readTiffOrientation(tiffWithGps())).toBe(6);
  });
  it("removes the GPS IFD and keeps the other tags", async () => {
    const t = tiffWithGps();
    expect(removeGpsFromTiff(t)).toBe(true);
    expect(readTiffOrientation(t)).toBe(6);
    expect(removeGpsFromTiff(t)).toBe(false);
    // The latitude rationals are gone.
    expect(contains(t, [51, 0, 0, 0, 1, 0, 0, 0])).toBe(false);
  });
});

describe("JPEG", () => {
  it("fixture is read by exifr with GPS", async () => {
    const gps = await exifr.gps(jpeg());
    expect(gps?.latitude).toBeCloseTo(51.5, 5);
    expect(gps?.longitude).toBeCloseTo(-7 / 60, 5);
  });

  it("removes everything but keeps pixels, JFIF, ICC and orientation", async () => {
    const r = stripImageMetadata(jpeg(), { mode: "all", keepColorProfile: true, keepOrientation: true });
    const out = r.data;
    expect(out[0]).toBe(0xff);
    expect(out[1]).toBe(0xd8);
    expect(contains(out, ENTROPY)).toBe(true);
    expect(contains(out, ascii("JFIF"))).toBe(true);
    expect(contains(out, ascii("ICC_PROFILE"))).toBe(true);
    expect(contains(out, ascii("Canon"))).toBe(false);
    expect(contains(out, ascii("adobe"))).toBe(false);
    expect(contains(out, ascii("Photoshop"))).toBe(false);
    expect(contains(out, ascii("Jane"))).toBe(false);
    expect(contains(out, ascii("TRAILING"))).toBe(false);
    expect(out.slice(-2)).toEqual(new Uint8Array([0xff, 0xd9]));
    expect(r.orientation).toBe(6);
    expect(r.orientationKept).toBe(true);
    expect(await exifr.gps(out)).toBeFalsy();
    const parsed = await exifr.parse(out, { translateValues: false });
    expect(parsed?.Orientation).toBe(6);
    expect(parsed?.Make).toBeUndefined();
    const labels = r.removed.map((x) => x.label).join("|");
    expect(labels).toMatch(/EXIF/);
    expect(labels).toMatch(/XMP/);
    expect(labels).toMatch(/IPTC/);
    expect(labels).toMatch(/Comment/);
    expect(labels).toMatch(/after the image/);
  });

  it("can drop the colour profile and orientation too", () => {
    const r = stripImageMetadata(jpeg(), { mode: "all", keepColorProfile: false, keepOrientation: false });
    expect(contains(r.data, ascii("ICC_PROFILE"))).toBe(false);
    expect(contains(r.data, ascii("Exif"))).toBe(false);
    expect(r.orientationKept).toBe(false);
  });

  it("location mode removes only GPS (plus XMP/IPTC) and keeps the camera", async () => {
    const r = stripImageMetadata(jpeg(), { mode: "location", keepColorProfile: true, keepOrientation: true });
    expect(r.gpsRemoved).toBe(true);
    expect(await exifr.gps(r.data)).toBeFalsy();
    const parsed = await exifr.parse(r.data, { translateValues: false });
    expect(parsed?.Make).toBe("Canon");
    expect(parsed?.Orientation).toBe(6);
    expect(contains(r.data, ascii("GPSLatitude"))).toBe(false);
    expect(contains(r.data, ascii("Jane"))).toBe(true); // comment kept
    expect(contains(r.data, ascii("TRAILING"))).toBe(true);
  });

  it("handles segments between progressive scans", () => {
    const prog = u8(
      [0xff, 0xd8],
      seg(0xc2, [8, 0, 1, 0, 1, 1, 1, 0x11, 0]),
      seg(0xda, [1, 1, 0, 0, 63, 0]),
      [1, 2, 3],
      seg(0xc4, [0, 0xff, 0xd9, 7]), // DHT whose payload happens to contain FF D9
      seg(0xfe, ascii("between")),
      seg(0xda, [1, 1, 0, 0, 63, 0]),
      [4, 5, 6],
      [0xff, 0xd9]
    );
    const r = stripImageMetadata(prog, { mode: "all", keepColorProfile: true, keepOrientation: true });
    expect(contains(r.data, ascii("between"))).toBe(false);
    expect(contains(r.data, [0, 0xff, 0xd9, 7])).toBe(true);
    expect(contains(r.data, [4, 5, 6, 0xff, 0xd9])).toBe(true);
  });

  it("rejects damaged files with a readable message", () => {
    expect(() => stripImageMetadata(u8([0xff, 0xd8, 0xff, 0xe1, 0x40, 0]))).toThrow(/truncated or damaged/);
    expect(() => stripImageMetadata(u8([0, 0, 0, 24], ascii("ftypheic")))).toThrow(/HEIC/);
  });
});

describe("PNG", () => {
  it("removes text, time, XMP and EXIF; keeps image chunks and sRGB", async () => {
    const r = stripImageMetadata(png(), { mode: "all", keepColorProfile: true, keepOrientation: false });
    const out = r.data;
    expect(contains(out, ascii("IDAT"))).toBe(true);
    expect(contains(out, [1, 2, 3, 4, 5])).toBe(true);
    expect(contains(out, ascii("sRGB"))).toBe(true);
    for (const t of ["eXIf", "tEXt", "iTXt", "tIME", "Jane"]) expect(contains(out, ascii(t))).toBe(false);
    expect(await exifr.gps(out)).toBeFalsy();
  });

  it("re-adds orientation as a minimal eXIf with a valid CRC", async () => {
    const r = stripImageMetadata(png(), { mode: "all", keepColorProfile: false, keepOrientation: true });
    expect(r.orientationKept).toBe(true);
    expect(contains(r.data, ascii("sRGB"))).toBe(false);
    const parsed = await exifr.parse(r.data, { translateValues: false });
    expect(parsed?.Orientation).toBe(6);
  });

  it("location mode fixes the eXIf CRC", () => {
    const r = stripImageMetadata(png(), { mode: "location", keepColorProfile: true, keepOrientation: true });
    expect(r.gpsRemoved).toBe(true);
    // Walk chunks and verify every CRC.
    const dv = new DataView(r.data.buffer);
    let p = 8;
    while (p < r.data.length) {
      const len = dv.getUint32(p);
      expect(dv.getUint32(p + 8 + len)).toBe(crc32(r.data.subarray(p + 4, p + 8 + len)));
      p += 12 + len;
    }
    expect(contains(r.data, ascii("Author"))).toBe(true);
    expect(contains(r.data, ascii("XML:com.adobe.xmp"))).toBe(false);
  });
});

describe("WebP", () => {
  it("drops EXIF and XMP, rewrites RIFF size and VP8X flags", () => {
    const r = stripImageMetadata(webp(), { mode: "all", keepColorProfile: true, keepOrientation: true });
    const out = r.data;
    const dv = new DataView(out.buffer);
    expect(dv.getUint32(4, true)).toBe(out.length - 8);
    expect(contains(out, ascii("EXIF"))).toBe(false);
    expect(contains(out, ascii("XMP "))).toBe(false);
    expect(contains(out, [9, 9, 9, 9])).toBe(true);
    expect(out[20] & 0x2c).toBe(0x20); // ICC flag kept, EXIF/XMP cleared
  });
  it("clears the ICC flag when the profile is dropped", () => {
    const r = stripImageMetadata(webp(), { mode: "all", keepColorProfile: false, keepOrientation: true });
    expect(contains(r.data, ascii("ICCP"))).toBe(false);
    expect(r.data[20] & 0x2c).toBe(0);
  });
  it("location mode keeps EXIF without GPS", () => {
    const r = stripImageMetadata(webp(), { mode: "location", keepColorProfile: true, keepOrientation: true });
    expect(r.gpsRemoved).toBe(true);
    expect(contains(r.data, ascii("EXIF"))).toBe(true);
    expect(contains(r.data, ascii("Canon"))).toBe(true);
    expect(r.data[20] & 0x0c).toBe(0x08);
  });
});

describe("cleanName", () => {
  it("adds a suffix before the extension", () => {
    expect(cleanName("IMG_1.JPG")).toBe("IMG_1-clean.JPG");
    expect(cleanName("noext")).toBe("noext-clean");
  });
});

describe("webpMetadataAsJpeg", () => {
  it("lets exifr read a WebP's EXIF", async () => {
    const { webpMetadataAsJpeg } = await import("./image-metadata");
    const shell = webpMetadataAsJpeg(webp())!;
    const gps = await exifr.gps(shell);
    expect(gps.latitude).toBeCloseTo(51.5, 5);
    expect(webpMetadataAsJpeg(png())).toBeNull();
  });
});
