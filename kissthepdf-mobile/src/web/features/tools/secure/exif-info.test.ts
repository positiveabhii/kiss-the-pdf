// Copied from kissthepdf-web/src/features/tools/secure/exif-info.test.ts by scripts/sync-from-web.mjs (source sha256 01eb973dd39d).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { assessPrivacy, exposureText, flattenTags, formatValue, mapLink, readGps, summarize, toDms, type Segments } from "./exif-info";

const sample: Segments = {
  ifd0: { Make: "Canon", Model: "Canon EOS R6", Software: "Firmware 1.8", Artist: "Jane Doe", Orientation: "Horizontal (normal)" },
  exif: {
    ExposureTime: 0.004,
    FNumber: 2.8,
    ISO: 400,
    FocalLength: 50,
    FocalLengthIn35mmFormat: 50,
    DateTimeOriginal: new Date(Date.UTC(2024, 5, 1, 9, 30, 0)),
    BodySerialNumber: "0123456789",
    LensModel: "RF50mm F1.8 STM",
    ExifImageWidth: 6000,
    ExifImageHeight: 4000,
  },
  gps: { GPSLatitudeRef: "N", latitude: 51.5, longitude: -0.1166667, GPSAltitude: 12, GPSAltitudeRef: 0 },
  xmp: { City: "London", nested: { deep: "x" } },
};

describe("formatValue", () => {
  it("formats the value types exifr returns", () => {
    expect(formatValue(new Date(Date.UTC(2024, 0, 2, 3, 4, 5)))).toBe("2024-01-02 03:04:05");
    expect(formatValue([1, 2, 3])).toBe("1, 2, 3");
    expect(formatValue(0.1234567891)).toBe("0.123457");
    expect(formatValue(new Uint8Array([65, 66, 0]))).toBe("AB");
    expect(formatValue(new Uint8Array(300))).toBe("(300 bytes of binary data)");
    expect(formatValue({ a: 1 })).toBe("a: 1");
    expect(formatValue(undefined)).toBe("");
  });
});

describe("summary", () => {
  it("builds readable camera facts", () => {
    const s = Object.fromEntries(summarize(sample).map((i) => [i.label, i.value]));
    expect(s.Camera).toBe("Canon EOS R6");
    expect(s.Exposure).toBe("1/250 s");
    expect(s.Aperture).toBe("f/2.8");
    expect(s.ISO).toBe("400");
    expect(s["Focal length"]).toBe("50 mm");
    expect(s.Dimensions).toBe("6000 × 4000 px");
    expect(s.Lens).toBe("RF50mm F1.8 STM");
  });
  it("exposure text", () => {
    expect(exposureText(2)).toBe("2 s");
    expect(exposureText(1 / 60)).toBe("1/60 s");
    expect(exposureText(0)).toBeNull();
  });
});

describe("GPS", () => {
  it("reads and formats coordinates", () => {
    const g = readGps(sample)!;
    expect(g.latitude).toBe(51.5);
    expect(g.altitude).toBe(12);
    expect(toDms(51.5, true)).toBe("51° 30′ 0.00″ N");
    expect(toDms(-0.1166667, false)).toBe("0° 7′ 0.00″ W");
    expect(toDms(-33.8688, true)).toBe("33° 52′ 7.68″ S");
    expect(mapLink(g)).toBe("https://www.openstreetmap.org/?mlat=51.500000&mlon=-0.116667#map=16/51.500000/-0.116667");
  });
  it("ignores 0,0 and missing coordinates", () => {
    expect(readGps({ gps: { latitude: 0, longitude: 0 } })).toBeNull();
    expect(readGps({ ifd0: {} })).toBeNull();
  });
});

describe("tags and privacy", () => {
  it("flattens nested segments", () => {
    const rows = flattenTags(sample);
    expect(rows.find((r) => r.tag === "nested.deep")).toEqual({ segment: "XMP", tag: "nested.deep", value: "x" });
    expect(rows.find((r) => r.tag === "Make")?.segment).toBe("Image");
  });
  it("ranks risks with location first", () => {
    const r = assessPrivacy(sample);
    expect(r[0].title).toBe("Exact location");
    const titles = r.map((x) => x.title);
    expect(titles).toContain("Place names");
    expect(titles).toContain("Your name");
    expect(titles).toContain("Device serial number");
    expect(titles).toContain("Date and time taken");
    expect(titles.indexOf("Camera or phone model")).toBeGreaterThan(titles.indexOf("Your name"));
  });
  it("reports nothing for a clean file", () => {
    expect(assessPrivacy({})).toEqual([]);
  });
});
