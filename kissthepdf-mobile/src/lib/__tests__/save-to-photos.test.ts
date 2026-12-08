import { describe, expect, it } from "vitest";
import { isPhotoFile, photoFiles } from "../save-to-photos";

describe("save to photos file filter", () => {
  it("accepts the formats Photos can hold", () => {
    for (const [name, mimeType] of [["a.png", "image/png"], ["b.JPG", "image/jpeg"], ["c.jpeg", "image/jpeg"], ["d.webp", "image/webp"], ["e.gif", "image/gif"], ["f.heic", "image/heic"]])
      expect(isPhotoFile({ uri: `file:///cache/${name}`, name, mimeType }), name).toBe(true);
  });

  it("refuses ZIP, PDF, SVG, JPEG 2000 and mismatched names", () => {
    expect(isPhotoFile({ uri: "file:///x.zip", name: "x.zip", mimeType: "application/zip" })).toBe(false);
    expect(isPhotoFile({ uri: "file:///x.pdf", name: "x.pdf", mimeType: "application/pdf" })).toBe(false);
    expect(isPhotoFile({ uri: "file:///x.svg", name: "x.svg", mimeType: "image/svg+xml" })).toBe(false);
    expect(isPhotoFile({ uri: "file:///x.jp2", name: "x.jp2", mimeType: "image/jp2" })).toBe(false);
    expect(isPhotoFile({ uri: "file:///x.txt", name: "x.txt", mimeType: "image/png" })).toBe(false);
  });

  it("falls back to the URI when there is no name, and filters lists", () => {
    expect(isPhotoFile({ uri: "file:///cache/qr.png", mimeType: "image/png" })).toBe(true);
    const files = [
      { uri: "file:///a.png", name: "a.png", mimeType: "image/png" },
      { uri: "file:///b.zip", name: "b.zip", mimeType: "application/zip" },
    ];
    expect(photoFiles(files).map((f) => f.name)).toEqual(["a.png"]);
  });
});
