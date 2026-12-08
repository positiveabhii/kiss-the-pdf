// Copied from kissthepdf-web/src/features/tools/secure/filetype.test.ts by scripts/sync-from-web.mjs (source sha256 f245b216118e).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import JSZip from "jszip";
import { describe, expect, it } from "vitest";
import { checkName, detect, extensionOf, findZipDirectory, firstZipEntry, hexDump, readZipNames } from "./filetype";

const b = (...parts: (number[] | string)[]) => {
  const out: number[] = [];
  for (const p of parts) {
    if (typeof p === "string") for (const c of p) out.push(c.charCodeAt(0));
    else out.push(...p);
  }
  return Uint8Array.from(out);
};
const pad = (u: Uint8Array, n = 64) => {
  const o = new Uint8Array(Math.max(n, u.length));
  o.set(u);
  return o;
};

describe("detect", () => {
  const cases: [string, Uint8Array, string, string?][] = [
    ["pdf", b("%PDF-1.7\n%âãÏÓ"), "PDF document", "pdf"],
    ["pdf with junk before", b("garbage\n%PDF-1.4"), "PDF document", "pdf"],
    ["png", pad(b([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13], "IHDR", [0, 0, 1, 0, 0, 0, 0, 200])), "PNG image", "png"],
    ["jpeg", pad(b([0xff, 0xd8, 0xff, 0xe0, 0, 16], "JFIF")), "JPEG image", "jpg"],
    ["gif", pad(b("GIF89a", [10, 0, 20, 0])), "GIF image", "gif"],
    ["webp", pad(b("RIFF", [0, 0, 0, 0], "WEBPVP8 ")), "WebP image", "webp"],
    ["wav", pad(b("RIFF", [0, 0, 0, 0], "WAVEfmt ")), "WAV audio", "wav"],
    ["heic", pad(b([0, 0, 0, 24], "ftypheic", [0, 0, 0, 0], "mif1heic")), "HEIC image", "heic"],
    ["avif", pad(b([0, 0, 0, 28], "ftypavif", [0, 0, 0, 0], "avifmif1miaf")), "AVIF image", "avif"],
    ["mp4", pad(b([0, 0, 0, 32], "ftypisom", [0, 0, 2, 0], "isomiso2avc1mp41")), "MP4 video", "mp4"],
    ["mov", pad(b([0, 0, 0, 20], "ftypqt  ", [0, 0, 2, 0], "qt  ")), "QuickTime movie", "mov"],
    ["tiff", pad(b("II*", [0, 8, 0, 0, 0])), "TIFF image", "tiff"],
    ["bmp", pad(b("BM", [0x36, 0x10, 0, 0, 0, 0, 0, 0, 0x36, 0, 0, 0, 40, 0, 0, 0])), "BMP image", "bmp"],
    ["ico", pad(b([0, 0, 1, 0, 1, 0, 16, 16])), "Windows icon", "ico"],
    ["7z", pad(b([0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c, 0, 4])), "7-Zip archive", "7z"],
    ["rar5", pad(b("Rar!", [0x1a, 0x07, 0x01, 0x00])), "RAR archive", "rar"],
    ["gzip", pad(b([0x1f, 0x8b, 8, 0])), "Gzip archive", "gz"],
    ["bzip2", pad(b("BZh9", [0x31, 0x41, 0x59])), "Bzip2 archive", "bz2"],
    ["xz", pad(b([0xfd, 0x37, 0x7a, 0x58, 0x5a, 0x00])), "XZ archive", "xz"],
    ["mp3 id3", pad(b("ID3", [4, 0, 0])), "MP3 audio", "mp3"],
    ["mp3 frame", pad(b([0xff, 0xfb, 0x90, 0x64])), "MP3 audio", "mp3"],
    ["ogg", pad(b("OggS", [0, 2])), "Ogg audio", "ogg"],
    ["flac", pad(b("fLaC")), "FLAC audio", "flac"],
    ["webm", pad(b([0x1a, 0x45, 0xdf, 0xa3, 0x9f, 0x42, 0x82, 0x84], "webm")), "WebM video", "webm"],
    ["mkv", pad(b([0x1a, 0x45, 0xdf, 0xa3, 0xa3, 0x42, 0x82, 0x88], "matroska")), "Matroska video", "mkv"],
    ["elf", pad(b([0x7f], "ELF", [2, 1, 1])), "Linux / Unix executable (ELF)", "so"],
    ["mach-o 64", pad(b([0xcf, 0xfa, 0xed, 0xfe, 7, 0, 0, 1])), "macOS executable (Mach-O)", "dylib"],
    ["java class", pad(b([0xca, 0xfe, 0xba, 0xbe, 0, 0, 0, 52])), "Java class file", "class"],
    ["fat mach-o", pad(b([0xca, 0xfe, 0xba, 0xbe, 0, 0, 0, 2])), "macOS universal binary", ""],
    ["wasm", pad(b([0, 0x61, 0x73, 0x6d, 1, 0, 0, 0])), "WebAssembly module", "wasm"],
    ["sqlite", pad(b("SQLite format 3", [0])), "SQLite database", "db"],
    ["ole", pad(b([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])), "Microsoft Office 97–2003 / MSI", "doc"],
    ["svg", b('<?xml version="1.0"?>\n<svg xmlns="http://www.w3.org/2000/svg"></svg>'), "SVG image", "svg"],
    ["html", b("<!DOCTYPE html><html><body>hi</body></html>"), "HTML page", "html"],
    ["json", b('{"a": [1, 2, 3]}'), "JSON", "json"],
    ["utf8 text", new TextEncoder().encode("Grüße, नमस्ते 👋\nline two"), "Plain text (UTF-8)", "txt"],
    ["utf8 bom", b([0xef, 0xbb, 0xbf], "name,age\n"), "Plain text (UTF-8 with BOM)", "csv"],
    ["utf16le", b([0xff, 0xfe], "h\0i\0"), "Plain text (UTF-16 LE)", "txt"],
    ["shebang", b("#!/usr/bin/env python3\nprint(1)"), "Script", "py"],
    ["pem", b("-----BEGIN CERTIFICATE-----\nMIIB"), "PEM key or certificate", "pem"],
    ["random binary", Uint8Array.from([0x13, 0x37, 0x00, 0x99, 0xfe, 0x01, 0x02, 0x03]), "Unknown binary data"],
    ["empty", new Uint8Array(0), "Empty file"],
  ];
  for (const [name, bytes, label, ext] of cases) {
    it(name, () => {
      const det = detect(bytes);
      expect(det.label).toBe(label);
      if (ext !== undefined) expect(det.exts).toContain(ext);
    });
  }

  it("tells a PE executable from a DLL and reads the architecture", () => {
    const pe = new Uint8Array(256);
    pe.set(b("MZ"));
    pe[0x3c] = 0x80;
    pe.set(b("PE", [0, 0, 0x64, 0x86]), 0x80);
    expect(detect(pe)).toMatchObject({ label: "Windows executable", detail: "x64", kind: "executable" });
    pe[0x80 + 23] = 0x20; // IMAGE_FILE_DLL
    expect(detect(pe).label).toBe("Windows DLL");
  });

  it("finds ISO 9660 at sector 16 and DMG from the trailer", () => {
    const iso = new Uint8Array(40000);
    iso.set(b("CD001"), 32769);
    expect(detect(iso).label).toBe("Disc image (ISO 9660)");
    const tail = new Uint8Array(512);
    tail.set(b("koly"));
    expect(detect(Uint8Array.from([0x13, 0, 1, 2]), { tail }).label).toBe("macOS disk image (DMG)");
  });
});

describe("ZIP containers", () => {
  async function zipOf(files: Record<string, string>, mimetypeFirst?: string) {
    const z = new JSZip();
    if (mimetypeFirst) z.file("mimetype", mimetypeFirst, { compression: "STORE" });
    for (const [k, v] of Object.entries(files)) z.file(k, v);
    const bytes = await z.generateAsync({ type: "uint8array", compression: "DEFLATE" });
    const tail = bytes.subarray(Math.max(0, bytes.length - 66000));
    const dir = findZipDirectory(tail, bytes.length)!;
    const names = readZipNames(bytes.subarray(dir.offset, dir.offset + dir.size));
    const first = firstZipEntry(bytes);
    return detect(bytes, { zipEntries: names, zipFirstContent: first?.name === "mimetype" ? first.content : undefined });
  }
  it("docx / xlsx / pptx / macros", async () => {
    expect((await zipOf({ "[Content_Types].xml": "<x/>", "word/document.xml": "<w/>" })).exts).toContain("docx");
    expect((await zipOf({ "[Content_Types].xml": "<x/>", "xl/workbook.xml": "<w/>" })).exts).toContain("xlsx");
    expect((await zipOf({ "[Content_Types].xml": "<x/>", "ppt/presentation.xml": "<w/>" })).exts).toContain("pptx");
    expect((await zipOf({ "word/document.xml": "<w/>", "word/vbaProject.bin": "x" })).detail).toBe("contains macros");
  });
  it("epub / odt via the stored mimetype entry", async () => {
    expect((await zipOf({ "OEBPS/content.opf": "<x/>" }, "application/epub+zip")).label).toBe("EPUB e-book");
    expect((await zipOf({ "content.xml": "<x/>" }, "application/vnd.oasis.opendocument.text")).exts).toEqual(["odt"]);
  });
  it("apk / jar / plain zip", async () => {
    expect((await zipOf({ "AndroidManifest.xml": "x", "classes.dex": "x" })).label).toBe("Android app (APK)");
    expect((await zipOf({ "META-INF/MANIFEST.MF": "x", "a/B.class": "x" })).label).toBe("Java archive (JAR)");
    expect((await zipOf({ "photo.jpg": "x" })).label).toBe("ZIP archive");
  });
});

describe("checkName", () => {
  const exe = { label: "Windows executable", mime: "x", exts: ["exe"], kind: "executable" as const };
  const pdf = detect(b("%PDF-1.7"));
  it("accepts a matching extension", () => {
    expect(checkName("report.PDF", pdf)[0].level).toBe("ok");
  });
  it("flags an executable pretending to be a document", () => {
    expect(checkName("invoice.pdf", exe)[0]).toMatchObject({ level: "danger" });
  });
  it("flags double extensions and right-to-left override", () => {
    expect(checkName("invoice.pdf.exe", exe).some((c) => c.level === "danger" && /Double extension/.test(c.message))).toBe(true);
    expect(checkName("photo‮gpj.exe", exe)[0].level).toBe("danger");
  });
  it("is relaxed about text extensions", () => {
    expect(checkName("notes.md", detect(b("hello")))[0].level).toBe("ok");
    expect(checkName("data.foo", detect(b("hello")))[0].level).toBe("info");
    expect(checkName("photo.jpg", detect(b("hello")))[0].level).toBe("warning");
  });
  it("extensionOf", () => {
    expect(extensionOf("a/b/archive.tar.GZ")).toBe("gz");
    expect(extensionOf(".bashrc")).toBe("");
  });
});

it("hexDump", () => {
  expect(hexDump(b("%PDF-1.7\n"), 16)).toBe("00000000  25 50 44 46 2d 31 2e 37 0a                       %PDF-1.7.");
});
