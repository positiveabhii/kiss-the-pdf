/**
 * Identify a file from its content (magic bytes), not its name, and compare
 * the result with the extension. Pure functions over byte arrays so the
 * detector can be tested in Node with synthetic headers.
 *
 * Input: the first HEAD_BYTES of the file, its last TAIL_BYTES, and for ZIP
 * containers the entry names read from the central directory.
 */

import { makeTranslate, type Translate } from "@/i18n/format";

export const HEAD_BYTES = 64 * 1024;
export const TAIL_BYTES = 512;

export type Risk = "executable" | "script" | "archive" | "document" | "media" | "data" | "text" | "unknown";

export interface Detection {
  /** Short name, e.g. "PNG image". */
  label: string;
  mime: string;
  /** Extensions this content is normally saved with (lowercase, no dot). */
  exts: string[];
  kind: Risk;
  /** Extra facts found in the header (dimensions aside), e.g. "64-bit", "PDF 1.7". */
  detail?: string;
}

const UNKNOWN: Detection = { label: "Unknown binary data", mime: "application/octet-stream", exts: [], kind: "unknown" };

const ascii = (b: Uint8Array, off: number, len: number) => {
  let s = "";
  for (let i = off; i < Math.min(b.length, off + len); i++) s += String.fromCharCode(b[i]);
  return s;
};
const startsWith = (b: Uint8Array, sig: number[], off = 0) => b.length >= off + sig.length && sig.every((v, i) => b[off + i] === v);
const u16le = (b: Uint8Array, o: number) => b[o] | (b[o + 1] << 8);
const u32le = (b: Uint8Array, o: number) => (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0;
const u32be = (b: Uint8Array, o: number) => ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0;

const d = (label: string, mime: string, exts: string[], kind: Risk, detail?: string): Detection => ({ label, mime, exts, kind, detail });

function ftyp(b: Uint8Array): Detection | null {
  if (ascii(b, 4, 4) !== "ftyp") return null;
  const brand = ascii(b, 8, 4);
  const size = u32be(b, 0);
  const compat: string[] = [];
  for (let o = 16; o + 4 <= Math.min(size, 64, b.length); o += 4) compat.push(ascii(b, o, 4));
  const all = [brand, ...compat];
  if (all.includes("avif") || all.includes("avis")) return d("AVIF image", "image/avif", ["avif"], "media");
  if (["heic", "heix", "heim", "heis", "hevc", "hevx"].includes(brand)) return d("HEIC image", "image/heic", ["heic", "heif"], "media");
  if (brand === "mif1" || brand === "msf1") return d("HEIF image", "image/heif", ["heif", "heic"], "media");
  if (brand === "crx ") return d("Canon CR3 raw photo", "image/x-canon-cr3", ["cr3"], "media");
  if (brand === "qt  ") return d("QuickTime movie", "video/quicktime", ["mov", "qt"], "media");
  if (brand.startsWith("M4A") || brand === "M4B ") return d("MPEG-4 audio", "audio/mp4", ["m4a", "m4b", "mp4"], "media");
  if (brand.startsWith("M4V")) return d("MPEG-4 video", "video/x-m4v", ["m4v", "mp4"], "media");
  if (brand.startsWith("3g2")) return d("3GPP2 video", "video/3gpp2", ["3g2"], "media");
  if (brand.startsWith("3gp")) return d("3GPP video", "video/3gpp", ["3gp"], "media");
  return d("MP4 video", "video/mp4", ["mp4", "m4v", "m4a", "mov"], "media", `brand ${brand.trim()}`);
}

function riff(b: Uint8Array): Detection | null {
  if (ascii(b, 0, 4) !== "RIFF") return null;
  const t = ascii(b, 8, 4);
  if (t === "WEBP") return d("WebP image", "image/webp", ["webp"], "media");
  if (t === "WAVE") return d("WAV audio", "audio/wav", ["wav"], "media");
  if (t === "AVI ") return d("AVI video", "video/x-msvideo", ["avi"], "media");
  return d("RIFF container", "application/octet-stream", ["riff"], "media", t);
}

function exe(b: Uint8Array): Detection {
  const pe = u32le(b, 0x3c);
  if (pe > 0 && pe + 24 <= b.length && ascii(b, pe, 4) === "PE\0\0") {
    const machine = u16le(b, pe + 4);
    const chars = u16le(b, pe + 22);
    const arch = machine === 0x8664 ? "x64" : machine === 0x14c ? "x86" : machine === 0xaa64 ? "ARM64" : `machine 0x${machine.toString(16)}`;
    if (chars & 0x2000) return d("Windows DLL", "application/vnd.microsoft.portable-executable", ["dll", "ocx", "sys", "cpl", "drv"], "executable", arch);
    return d("Windows executable", "application/vnd.microsoft.portable-executable", ["exe", "scr", "com", "efi", "msstyles", "cpl", "sys"], "executable", arch);
  }
  return d("DOS / Windows executable", "application/x-msdownload", ["exe", "com", "dll"], "executable");
}

function matroska(b: Uint8Array): Detection {
  const head = ascii(b, 0, 64);
  return head.includes("webm") ? d("WebM video", "video/webm", ["webm"], "media") : d("Matroska video", "video/x-matroska", ["mkv", "mka", "mk3d"], "media");
}

/** Classify a ZIP by the names inside it. */
export function classifyZip(entries: string[], firstEntryContent?: string): Detection {
  const has = (p: string) => entries.some((e) => e === p || e.startsWith(p));
  const mimetype = firstEntryContent?.trim();
  if (mimetype === "application/epub+zip") return d("EPUB e-book", mimetype, ["epub"], "document");
  if (mimetype?.startsWith("application/vnd.oasis.opendocument.")) {
    const sub = mimetype.split(".").pop() ?? "";
    const ext = { text: "odt", spreadsheet: "ods", presentation: "odp", graphics: "odg" }[sub] ?? "odf";
    return d(`OpenDocument ${sub}`, mimetype, [ext], "document");
  }
  if (has("word/")) return d("Word document (DOCX)", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", ["docx", "docm", "dotx"], "document", has("word/vbaProject.bin") ? "contains macros" : undefined);
  if (has("xl/")) return d("Excel workbook (XLSX)", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", ["xlsx", "xlsm", "xltx"], "document", has("xl/vbaProject.bin") ? "contains macros" : undefined);
  if (has("ppt/")) return d("PowerPoint (PPTX)", "application/vnd.openxmlformats-officedocument.presentationml.presentation", ["pptx", "pptm", "potx"], "document", has("ppt/vbaProject.bin") ? "contains macros" : undefined);
  if (has("AndroidManifest.xml") && has("classes")) return d("Android app (APK)", "application/vnd.android.package-archive", ["apk"], "executable");
  if (has("Payload/") && entries.some((e) => /^Payload\/[^/]+\.app\//.test(e))) return d("iOS app (IPA)", "application/octet-stream", ["ipa"], "executable");
  if (has("META-INF/MANIFEST.MF") && entries.some((e) => e.endsWith(".class"))) return d("Java archive (JAR)", "application/java-archive", ["jar", "war", "ear"], "executable");
  if (has("extension.vsixmanifest")) return d("VS Code extension", "application/vsix", ["vsix"], "archive");
  if (has("manifest.json") && entries.some((e) => e.endsWith(".js"))) return d("ZIP archive (browser extension?)", "application/zip", ["zip", "xpi", "crx"], "archive");
  return d("ZIP archive", "application/zip", ["zip"], "archive");
}

function isLikelyText(b: Uint8Array): "utf8" | "ascii" | null {
  if (!b.length) return "ascii";
  const n = Math.min(b.length, 8192);
  let high = false;
  for (let i = 0; i < n; i++) {
    const c = b[i];
    if (c === 0) return null;
    if (c < 0x20 && c !== 9 && c !== 10 && c !== 13 && c !== 12 && c !== 27) return null;
    if (c >= 0x80) high = true;
  }
  if (!high) return "ascii";
  try {
    // Cut at the last complete sequence so a multibyte char split by the window doesn't fail.
    let end = n;
    while (end > 0 && end > n - 4 && (b[end - 1] & 0xc0) === 0x80) end--;
    if (end > 0 && b[end - 1] >= 0xc0) end--;
    new TextDecoder("utf-8", { fatal: true }).decode(b.subarray(0, end));
    return "utf8";
  } catch {
    return null;
  }
}

function textType(b: Uint8Array, enc: string): Detection {
  const t = new TextDecoder().decode(b.subarray(0, 4096)).replace(/^﻿/, "").trimStart();
  const lower = t.slice(0, 1024).toLowerCase();
  if (lower.startsWith("{\\rtf")) return d("Rich Text (RTF)", "application/rtf", ["rtf"], "document");
  if (lower.startsWith("#!")) {
    const interp = /^#!\s*(\S+)(?:\s+(\S+))?/.exec(t)?.slice(1).filter(Boolean).join(" ") ?? "";
    return d("Script", "text/x-shellscript", ["sh", "bash", "zsh", "py", "pl", "rb", "js", "command", ""], "script", interp ? `runs ${interp}` : undefined);
  }
  if (/^(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*(<!doctype svg[^>]*>\s*)?<svg[\s>]/.test(lower)) return d("SVG image", "image/svg+xml", ["svg", "svgz"], "media", /<script/i.test(t) ? "contains script" : undefined);
  if (/^(<!--[\s\S]*?-->\s*)*(<!doctype html|<html[\s>]|<head[\s>]|<body[\s>])/.test(lower)) return d("HTML page", "text/html", ["html", "htm", "xhtml", "mhtml"], "script");
  if (lower.startsWith("<?xml")) return d("XML document", "application/xml", ["xml", "plist", "xsd", "xsl", "rss", "atom", "gpx", "kml", "xaml", "csproj", "config", "svg"], "data");
  if (lower.startsWith("-----begin ")) return d("PEM key or certificate", "application/x-pem-file", ["pem", "crt", "cer", "key", "pub", "csr"], "data");
  if (/^[{[]/.test(t)) {
    try {
      JSON.parse(new TextDecoder().decode(b));
      return d("JSON", "application/json", ["json", "geojson", "jsonld", "map", "webmanifest", "har", "ipynb"], "data");
    } catch {
      /* fall through: maybe truncated or just text */
    }
  }
  return d(`Plain text (${enc})`, "text/plain", TEXT_EXTS, "text");
}

/** Extensions that commonly hold plain text with no signature. */
const TEXT_EXTS = [
  "txt", "text", "md", "markdown", "csv", "tsv", "json", "log", "ini", "cfg", "conf", "toml", "yaml", "yml", "xml", "html", "htm", "css", "scss", "less",
  "js", "mjs", "cjs", "ts", "tsx", "jsx", "py", "rb", "php", "java", "kt", "c", "h", "cpp", "hpp", "cs", "go", "rs", "swift", "sql", "sh", "bash", "zsh",
  "ps1", "bat", "cmd", "vbs", "env", "gitignore", "srt", "vtt", "tex", "bib", "rst", "properties", "lock", "svg", "ics", "vcf", "eml", "asc", "pem", "",
];

/**
 * What the bytes are. `tail` = last bytes of the file (for DMG), `zip` = entry
 * names (when the file is a ZIP and they could be read).
 */
export function detect(head: Uint8Array, opts: { tail?: Uint8Array; zipEntries?: string[]; zipFirstContent?: string } = {}): Detection {
  const b = head;
  if (b.length === 0) return d("Empty file", "application/x-empty", [], "unknown");

  // Byte-order marks first: they make text unambiguous.
  if (startsWith(b, [0xef, 0xbb, 0xbf])) return textType(b.subarray(3), "UTF-8 with BOM");
  if (startsWith(b, [0xff, 0xfe, 0, 0])) return d("Plain text (UTF-32 LE)", "text/plain", TEXT_EXTS, "text");
  if (startsWith(b, [0xff, 0xfe])) return d("Plain text (UTF-16 LE)", "text/plain", TEXT_EXTS, "text");
  if (startsWith(b, [0xfe, 0xff])) return d("Plain text (UTF-16 BE)", "text/plain", TEXT_EXTS, "text");

  const pdfAt = ascii(b, 0, 1024).indexOf("%PDF-");
  if (pdfAt === 0 || (pdfAt > 0 && pdfAt < 1024)) return d("PDF document", "application/pdf", ["pdf", "ai"], "document", `PDF ${ascii(b, pdfAt + 5, 3)}${pdfAt > 0 ? `, header at byte ${pdfAt}` : ""}`);

  if (startsWith(b, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    const apng = ascii(b, 0, 4096).includes("acTL");
    return d(apng ? "Animated PNG" : "PNG image", "image/png", ["png", "apng"], "media", b.length >= 24 ? `${u32be(b, 16)} × ${u32be(b, 20)} px` : undefined);
  }
  if (startsWith(b, [0xff, 0xd8, 0xff])) return d("JPEG image", "image/jpeg", ["jpg", "jpeg", "jpe", "jfif"], "media");
  if (ascii(b, 0, 6) === "GIF87a" || ascii(b, 0, 6) === "GIF89a") return d("GIF image", "image/gif", ["gif"], "media", `${u16le(b, 6)} × ${u16le(b, 8)} px`);
  const r = riff(b);
  if (r) return r;
  const f = ftyp(b);
  if (f) return f;
  if (startsWith(b, [0x49, 0x49, 0x2a, 0x00]) || startsWith(b, [0x4d, 0x4d, 0x00, 0x2a])) {
    if (ascii(b, 8, 2) === "CR") return d("Canon CR2 raw photo", "image/x-canon-cr2", ["cr2"], "media");
    return d("TIFF image", "image/tiff", ["tif", "tiff", "dng", "nef", "arw", "orf", "rw2", "pef"], "media");
  }
  if (ascii(b, 0, 2) === "BM" && b.length >= 26 && u32le(b, 2) > 26 && [12, 40, 52, 56, 64, 108, 124].includes(u32le(b, 14))) return d("BMP image", "image/bmp", ["bmp", "dib"], "media");
  if (startsWith(b, [0, 0, 1, 0]) && b.length >= 6 && u16le(b, 4) > 0 && u16le(b, 4) < 256) return d("Windows icon", "image/x-icon", ["ico"], "media");
  if (startsWith(b, [0, 0, 2, 0]) && b.length >= 6 && u16le(b, 4) > 0 && u16le(b, 4) < 256) return d("Windows cursor", "image/x-icon", ["cur"], "media");
  if (ascii(b, 0, 4) === "8BPS") return d("Photoshop document", "image/vnd.adobe.photoshop", ["psd", "psb"], "media");
  if (startsWith(b, [0x00, 0x00, 0x00, 0x0c, 0x6a, 0x58, 0x4c, 0x20]) || startsWith(b, [0xff, 0x0a])) return d("JPEG XL image", "image/jxl", ["jxl"], "media");

  if (startsWith(b, [0x50, 0x4b, 0x03, 0x04]) || startsWith(b, [0x50, 0x4b, 0x05, 0x06]) || startsWith(b, [0x50, 0x4b, 0x07, 0x08])) {
    return classifyZip(opts.zipEntries ?? [], opts.zipFirstContent);
  }
  if (startsWith(b, [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c])) return d("7-Zip archive", "application/x-7z-compressed", ["7z"], "archive");
  if (ascii(b, 0, 6) === "Rar!\x1a\x07") return d("RAR archive", "application/vnd.rar", ["rar"], "archive", b[6] === 1 ? "RAR 5" : "RAR 4");
  if (startsWith(b, [0x1f, 0x8b])) return d("Gzip archive", "application/gzip", ["gz", "tgz", "svgz", "gzip"], "archive");
  if (ascii(b, 0, 3) === "BZh" && b[3] >= 0x31 && b[3] <= 0x39) return d("Bzip2 archive", "application/x-bzip2", ["bz2", "tbz2", "tbz"], "archive");
  if (startsWith(b, [0xfd, 0x37, 0x7a, 0x58, 0x5a, 0x00])) return d("XZ archive", "application/x-xz", ["xz", "txz"], "archive");
  if (startsWith(b, [0x28, 0xb5, 0x2f, 0xfd])) return d("Zstandard archive", "application/zstd", ["zst", "tzst"], "archive");
  if (ascii(b, 257, 5) === "ustar") return d("TAR archive", "application/x-tar", ["tar"], "archive");
  if (startsWith(b, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) return d("Microsoft Office 97–2003 / MSI", "application/x-ole-storage", ["doc", "xls", "ppt", "msi", "msg", "dot", "xlt", "pot", "vsd", "pub"], "document", "legacy compound file; may contain macros");
  if (ascii(b, 0, 5) === "{\\rtf") return d("Rich Text (RTF)", "application/rtf", ["rtf", "doc"], "document");

  if (ascii(b, 0, 3) === "ID3") return d("MP3 audio", "audio/mpeg", ["mp3"], "media", `ID3v2.${b[3]}`);
  if (b[0] === 0xff && (b[1] === 0xfb || b[1] === 0xf3 || b[1] === 0xf2 || b[1] === 0xfa)) return d("MP3 audio", "audio/mpeg", ["mp3"], "media");
  if (b[0] === 0xff && (b[1] === 0xf1 || b[1] === 0xf9)) return d("AAC audio", "audio/aac", ["aac"], "media");
  if (ascii(b, 0, 4) === "OggS") {
    const h = ascii(b, 0, 64);
    return h.includes("OpusHead") ? d("Opus audio", "audio/ogg", ["opus", "ogg", "oga"], "media") : h.includes("theora") ? d("Ogg video", "video/ogg", ["ogv", "ogg"], "media") : d("Ogg audio", "audio/ogg", ["ogg", "oga", "opus"], "media");
  }
  if (ascii(b, 0, 4) === "fLaC") return d("FLAC audio", "audio/flac", ["flac"], "media");
  if (ascii(b, 0, 4) === "MThd") return d("MIDI", "audio/midi", ["mid", "midi"], "media");
  if (startsWith(b, [0x1a, 0x45, 0xdf, 0xa3])) return matroska(b);
  if (ascii(b, 0, 4) === "FORM" && ascii(b, 8, 4) === "AIFF") return d("AIFF audio", "audio/aiff", ["aiff", "aif"], "media");

  if (ascii(b, 0, 2) === "MZ") return exe(b);
  if (startsWith(b, [0x7f, 0x45, 0x4c, 0x46])) return d("Linux / Unix executable (ELF)", "application/x-elf", ["", "so", "o", "elf", "bin", "axf", "ko"], "executable", b[4] === 2 ? "64-bit" : "32-bit");
  if (startsWith(b, [0xfe, 0xed, 0xfa, 0xce]) || startsWith(b, [0xce, 0xfa, 0xed, 0xfe])) return d("macOS executable (Mach-O)", "application/x-mach-binary", ["", "dylib", "bundle", "o"], "executable", "32-bit");
  if (startsWith(b, [0xfe, 0xed, 0xfa, 0xcf]) || startsWith(b, [0xcf, 0xfa, 0xed, 0xfe])) return d("macOS executable (Mach-O)", "application/x-mach-binary", ["", "dylib", "bundle", "o"], "executable", "64-bit");
  if (startsWith(b, [0xca, 0xfe, 0xba, 0xbe])) {
    // Same magic for Java classes and universal Mach-O; a fat binary has a small arch count here.
    const n = u32be(b, 4);
    if (n > 0 && n < 30) return d("macOS universal binary", "application/x-mach-binary", ["", "dylib", "bundle"], "executable", `${n} architectures`);
    return d("Java class file", "application/java-vm", ["class"], "executable", `class version ${(b[6] << 8) | b[7]}`);
  }
  if (startsWith(b, [0x00, 0x61, 0x73, 0x6d])) return d("WebAssembly module", "application/wasm", ["wasm"], "executable");
  if (ascii(b, 0, 2) === "#!") return textType(b, "ASCII");
  if (startsWith(b, [0x4c, 0x00, 0x00, 0x00, 0x01, 0x14, 0x02, 0x00])) return d("Windows shortcut (LNK)", "application/x-ms-shortcut", ["lnk"], "executable", "shortcuts can launch programs");
  if (ascii(b, 0, 4) === "dex\n") return d("Android Dalvik code", "application/x-dex", ["dex"], "executable");

  if (ascii(b, 0, 16) === "SQLite format 3\0") return d("SQLite database", "application/vnd.sqlite3", ["sqlite", "sqlite3", "db", "db3"], "data");
  if (ascii(b, 0, 8) === "bplist00") return d("Apple binary property list", "application/x-bplist", ["plist"], "data");
  if (ascii(b, 0, 4) === "wOFF") return d("WOFF font", "font/woff", ["woff"], "data");
  if (ascii(b, 0, 4) === "wOF2") return d("WOFF2 font", "font/woff2", ["woff2"], "data");
  if (ascii(b, 0, 4) === "OTTO") return d("OpenType font", "font/otf", ["otf"], "data");
  if (startsWith(b, [0x00, 0x01, 0x00, 0x00, 0x00])) return d("TrueType font", "font/ttf", ["ttf", "tte"], "data");
  if (ascii(b, 32769, 5) === "CD001") return d("Disc image (ISO 9660)", "application/x-iso9660-image", ["iso"], "archive");
  if (opts.tail && opts.tail.length >= 512 && ascii(opts.tail, opts.tail.length - 512, 4) === "koly") return d("macOS disk image (DMG)", "application/x-apple-diskimage", ["dmg"], "archive");
  if (ascii(b, 0, 4) === "%!PS") return d("PostScript", "application/postscript", ["ps", "eps"], "document");
  if (ascii(b, 0, 7) === "BEGIN:V") return d(ascii(b, 6, 9) === "VCALENDAR" ? "Calendar (iCalendar)" : "Contact card (vCard)", "text/calendar", ["ics", "vcf", "ical"], "data");

  const enc = isLikelyText(b);
  if (enc) return textType(b, enc === "utf8" ? "UTF-8" : "ASCII");
  return UNKNOWN;
}

// ---- extension check --------------------------------------------------------

export function extensionOf(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? name;
  const i = base.lastIndexOf(".");
  return i > 0 ? base.slice(i + 1).toLowerCase() : "";
}

const RISKY_EXT = /^(exe|scr|com|pif|bat|cmd|msi|msp|lnk|js|jse|vbs|vbe|wsf|wsh|hta|ps1|psm1|jar|apk|app|dmg|pkg|sh|command|cpl|dll|reg|iso|img|vhd|vhdx|xll|docm|xlsm|pptm|one|html?|svg)$/;
const DOC_EXT = /^(pdf|docx?|xlsx?|pptx?|odt|ods|txt|rtf|csv|jpe?g|png|gif|webp|heic|mp3|mp4|mov|zip|rar)$/;

export interface Check {
  level: "ok" | "info" | "warning" | "danger";
  message: string;
}

/** Compare name and content and list anything suspicious. */
export function checkName(name: string, det: Detection, t: Translate = makeTranslate(undefined)): Check[] {
  const out: Check[] = [];
  const ext = extensionOf(name);
  const base = (name.split(/[\\/]/).pop() ?? name).replace(/\s+$/, "");

  if (/[‪-‮⁦-⁩‎‏]/.test(name)) {
    out.push({ level: "danger", message: t("The file name contains invisible text-direction characters. This trick makes a name like \"photo‮gpj.exe\" display as \"photoexe.jpg\". Treat the file as dangerous.") });
  }
  const parts = base.toLowerCase().split(".");
  if (parts.length >= 3) {
    const inner = parts[parts.length - 2];
    if (DOC_EXT.test(inner) && RISKY_EXT.test(ext)) {
      out.push({ level: "danger", message: t("Double extension \".{inner}.{ext}\": it's named to look like a .{inner} file but opens as .{ext}.", { inner, ext }) });
    }
  }
  if (/\s{3,}\.\w+$/.test(name)) out.push({ level: "warning", message: t("Lots of spaces before the extension, a common way to push the real extension out of view.") });

  if (det.kind === "unknown" || det.label === "Empty file") {
    out.push({ level: "info", message: det.label === "Empty file" ? t("The file is empty (0 bytes).") : t("The content has no signature this checker knows, so it can't confirm the extension.") });
    return out;
  }
  if (!ext) {
    out.push({ level: det.kind === "executable" ? "warning" : "info", message: det.exts[0] ? t("No extension. The content is {type} (usually .{ext}).", { type: det.label, ext: det.exts[0] }) : t("No extension. The content is {type}.", { type: det.label }) });
  } else if (det.exts.includes(ext)) {
    out.push({ level: "ok", message: t("The extension .{ext} matches the content ({type}).", { ext, type: det.label }) });
  } else if (det.kind === "text" && !/^(exe|dll|pdf|jpe?g|png|gif|zip|docx?|xlsx?|pptx?|mp[34]|mov)$/.test(ext)) {
    out.push({ level: "info", message: t("Text file saved as .{ext}. Text has no signature, so any text extension is plausible.", { ext }) });
  } else {
    const dangerous = det.kind === "executable" || det.kind === "script";
    out.push({
      level: dangerous ? "danger" : "warning",
      message: dangerous
        ? t("Named .{ext} but the content is {type}. Don't open it: running it could execute code.", { ext, type: det.label })
        : det.exts[0]
          ? t("Named .{ext} but the content is {type} (normally .{normal}). Renaming it to the right extension usually lets it open.", { ext, type: det.label, normal: det.exts[0] })
          : t("Named .{ext} but the content is {type}. Renaming it to the right extension usually lets it open.", { ext, type: det.label }),
    });
  }
  if (det.detail === "contains macros") out.push({ level: "warning", message: t("It contains macros (VBA code). Only enable them if you trust the sender.") });
  if (det.detail === "contains script") out.push({ level: "warning", message: t("This SVG contains script, which can run when it's opened directly in a browser.") });
  return out;
}

// ---- ZIP central directory ----------------------------------------------------

/** Where the central directory is, from the end-of-central-directory record in `tail`. */
export function findZipDirectory(tail: Uint8Array, fileSize: number): { offset: number; size: number; count: number } | null {
  for (let i = tail.length - 22; i >= 0; i--) {
    if (tail[i] === 0x50 && tail[i + 1] === 0x4b && tail[i + 2] === 0x05 && tail[i + 3] === 0x06) {
      const count = u16le(tail, i + 10);
      const size = u32le(tail, i + 12);
      const offset = u32le(tail, i + 16);
      if (offset === 0xffffffff || size === 0xffffffff) return null; // ZIP64: not needed for classification
      if (offset + size > fileSize) return null;
      return { offset, size, count };
    }
  }
  return null;
}

/** Entry names from a central directory block. */
export function readZipNames(dir: Uint8Array, max = 5000): string[] {
  const names: string[] = [];
  let o = 0;
  const dec = new TextDecoder();
  while (o + 46 <= dir.length && names.length < max) {
    if (u32le(dir, o) !== 0x02014b50) break;
    const n = u16le(dir, o + 28);
    const m = u16le(dir, o + 30);
    const k = u16le(dir, o + 32);
    names.push(dec.decode(dir.subarray(o + 46, o + 46 + n)));
    o += 46 + n + m + k;
  }
  return names;
}

/** Name and (stored) content of the first local entry, for EPUB/ODF "mimetype". */
export function firstZipEntry(head: Uint8Array): { name: string; content?: string } | null {
  if (u32le(head, 0) !== 0x04034b50 || head.length < 30) return null;
  const method = u16le(head, 8);
  const csize = u32le(head, 18);
  const n = u16le(head, 26);
  const m = u16le(head, 28);
  const name = new TextDecoder().decode(head.subarray(30, 30 + n));
  const start = 30 + n + m;
  const content = method === 0 && csize < 200 && start + csize <= head.length ? ascii(head, start, csize) : undefined;
  return { name, content };
}

/** Classic hex dump: offset, 16 bytes in hex, ASCII column. */
export function hexDump(b: Uint8Array, length = 128): string {
  const lines: string[] = [];
  for (let o = 0; o < Math.min(b.length, length); o += 16) {
    const row = b.subarray(o, Math.min(o + 16, b.length, length));
    const hex = Array.from(row, (x) => x.toString(16).padStart(2, "0")).join(" ");
    const asc = Array.from(row, (x) => (x >= 0x20 && x < 0x7f ? String.fromCharCode(x) : ".")).join("");
    lines.push(`${o.toString(16).padStart(8, "0")}  ${hex.padEnd(47)}  ${asc}`);
  }
  return lines.join("\n");
}
