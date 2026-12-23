import { makeTranslate, type Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";
/**
 * Word → PDF, the DOM-free part: recognise the file, read what is inside a
 * .docx (page sizes, tables, pictures, and the features a browser can't lay
 * out exactly), and build the print stylesheet. The document itself is drawn
 * by docx-preview in the browser and printed with the browser's own PDF
 * engine; this module decides what to tell the person about the result.
 */

export type WordKind = "docx" | "doc" | "encrypted" | "rtf" | "odt" | "pages" | "unknown";

const startsWith = (b: Uint8Array, sig: number[]) => sig.every((v, i) => b[i] === v);

/** UTF-16LE bytes of an ASCII name, as stored in an OLE directory. */
const utf16 = (s: string) => Array.from(s).flatMap((c) => [c.charCodeAt(0), 0]);

function contains(bytes: Uint8Array, needle: number[], limit = bytes.length): boolean {
  const end = Math.min(bytes.length, limit) - needle.length;
  outer: for (let i = 0; i <= end; i++) {
    for (let j = 0; j < needle.length; j++) if (bytes[i + j] !== needle[j]) continue outer;
    return true;
  }
  return false;
}

/**
 * What kind of file this is, from its bytes (never its name). A
 * password-protected .docx is an OLE container holding "EncryptedPackage";
 * any other OLE container is a legacy .doc.
 */
export function sniffWordFile(bytes: Uint8Array): WordKind {
  if (startsWith(bytes, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) {
    return contains(bytes, utf16("EncryptedPackage")) || contains(bytes, utf16("EncryptionInfo")) ? "encrypted" : "doc";
  }
  if (startsWith(bytes, [0x7b, 0x5c, 0x72, 0x74, 0x66])) return "rtf"; // {\rtf
  if (startsWith(bytes, [0x50, 0x4b, 0x03, 0x04])) {
    const head = new TextDecoder("latin1").decode(bytes.subarray(0, 4096));
    if (head.includes("mimetypeapplication/vnd.oasis.opendocument.text")) return "odt";
    return "docx"; // confirmed by inspectDocx, which needs the zip directory
  }
  return "unknown";
}

export interface PageSetup {
  /** Points. */
  width: number;
  height: number;
  landscape: boolean;
}

export interface DocxInfo {
  /** Page setup of each section, in order. */
  sections: PageSetup[];
  words: number;
  paragraphs: number;
  tables: number;
  images: number;
  charts: number;
  smartArt: number;
  equations: number;
  textBoxes: number;
  /** Pictures and shapes positioned on the page rather than in the text. */
  floating: number;
  trackedChanges: number;
  comments: number;
  footnotes: number;
  /** PAGE / NUMPAGES fields (page numbers in headers and footers). */
  pageFields: number;
  /** Sections laid out in more than one column. */
  multiColumn: boolean;
  /** Fonts the text asks for (theme fonts resolved where possible), most used first. */
  fonts: string[];
  /** Fonts whose files are embedded in the document. */
  embeddedFonts: string[];
  macros: boolean;
}

/** Word measures pages in twips: twentieths of a point. */
const TWIPS_PER_PT = 20;

const count = (xml: string, re: RegExp) => (xml.match(re) ?? []).length;

function decodeXml(s: string): string {
  return s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

/** Page size of every <w:sectPr>, in document order. */
export function sectionSetups(documentXml: string): PageSetup[] {
  const out: PageSetup[] = [];
  for (const m of documentXml.matchAll(/<w:sectPr\b[\s\S]*?<\/w:sectPr>/g)) {
    const pg = /<w:pgSz\b([^>]*)\/?>/.exec(m[0]);
    const attr = (name: string) => (pg ? new RegExp(`w:${name}="([^"]+)"`).exec(pg[1])?.[1] : undefined);
    // Word's default when a section gives no size is US Letter portrait.
    const w = Number(attr("w")) || 12240;
    const h = Number(attr("h")) || 15840;
    const orient = attr("orient");
    out.push({ width: w / TWIPS_PER_PT, height: h / TWIPS_PER_PT, landscape: orient === "landscape" || w > h });
  }
  return out.length ? out : [{ width: 612, height: 792, landscape: false }];
}

/** Fonts named in run properties, theme fonts resolved through the theme. */
export function fontsUsed(documentXml: string, stylesXml: string, themeXml: string): string[] {
  const tally = new Map<string, number>();
  const add = (name: string | undefined, n = 1) => {
    if (!name) return;
    const clean = decodeXml(name).trim();
    if (clean) tally.set(clean, (tally.get(clean) ?? 0) + n);
  };
  const major = /<a:majorFont>\s*<a:latin typeface="([^"]*)"/.exec(themeXml)?.[1];
  const minor = /<a:minorFont>\s*<a:latin typeface="([^"]*)"/.exec(themeXml)?.[1];
  const scan = (xml: string, weight: number) => {
    for (const m of xml.matchAll(/<w:rFonts\b([^>]*)\/?>/g)) {
      const a = m[1];
      const ascii = /w:ascii="([^"]+)"/.exec(a)?.[1] ?? /w:hAnsi="([^"]+)"/.exec(a)?.[1];
      const theme = /w:asciiTheme="([^"]+)"/.exec(a)?.[1] ?? /w:hAnsiTheme="([^"]+)"/.exec(a)?.[1];
      if (ascii) add(ascii, weight);
      else if (theme) add(theme.startsWith("major") ? major : minor, weight);
    }
  };
  scan(stylesXml, 1);
  scan(documentXml, 1);
  // Text with no font named at all uses the theme's body font (Calibri / Aptos in recent Word).
  if (minor && !tally.size) add(minor);
  return [...tally.entries()].sort((a, b) => b[1] - a[1]).map(([name]) => name);
}

interface ZipLike {
  file(path: string): { async(type: "string"): Promise<string> } | null;
  files: Record<string, unknown>;
}

async function text(zip: ZipLike, path: string): Promise<string> {
  return (await zip.file(path)?.async("string")) ?? "";
}

/** Thrown for files that open as a zip but aren't Word documents, and for damaged files. */
export class NotADocxError extends Error {}

/** Read what is in a .docx. Throws NotADocxError when it isn't one. */
export async function inspectDocx(bytes: Uint8Array): Promise<DocxInfo> {
  const { default: JSZip } = await import("jszip");
  let zip: ZipLike;
  try {
    zip = (await JSZip.loadAsync(bytes)) as unknown as ZipLike;
  } catch {
    throw new NotADocxError(msg("This file is damaged or isn't a Word document: it can't be opened as a .docx."));
  }
  const rels = await text(zip, "_rels/.rels");
  const target = /Type="[^"]*\/officeDocument"[^>]*Target="\/?([^"]+)"/.exec(rels)?.[1] ?? /Target="\/?([^"]+)"[^>]*Type="[^"]*\/officeDocument"/.exec(rels)?.[1];
  const types = await text(zip, "[Content_Types].xml");
  const mainPath = target ?? "word/document.xml";
  const isWord = /wordprocessingml\.document\.main\+xml|wordprocessingml\.template\.main\+xml|ms-word\.document\.macroEnabled\.main\+xml|ms-word\.template\.macroEnabledTemplate\.main\+xml/.test(types);
  const documentXml = await text(zip, mainPath);
  if (!isWord || !documentXml) {
    const what = /spreadsheetml/.test(types) ? "an Excel workbook" : /presentationml/.test(types) ? "a PowerPoint presentation" : "a Word document";
    throw new NotADocxError(what === "a Word document" ? msg("This file isn't a Word document (.docx).") : `This file is ${what}, not a Word document (.docx).`);
  }
  const dir = mainPath.includes("/") ? mainPath.slice(0, mainPath.lastIndexOf("/") + 1) : "";
  const stylesXml = await text(zip, `${dir}styles.xml`);
  const themePath = Object.keys(zip.files).find((p) => /theme\/theme\d*\.xml$/.test(p));
  const themeXml = themePath ? await text(zip, themePath) : "";
  const fontTable = await text(zip, `${dir}fontTable.xml`);
  const commentsXml = await text(zip, `${dir}comments.xml`);

  const embeddedFonts = [...fontTable.matchAll(/<w:font w:name="([^"]+)"[^>]*>([\s\S]*?)<\/w:font>/g)].filter((m) => /<w:embed(Regular|Bold|Italic|BoldItalic)\b/.test(m[2])).map((m) => decodeXml(m[1]));

  const words = [...documentXml.matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>/g)]
    .map((m) => decodeXml(m[1]))
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;

  const fieldCodes = [...documentXml.matchAll(/<w:instrText[^>]*>([^<]*)<\/w:instrText>/g)].map((m) => m[1]);
  const headerFooterXml = (
    await Promise.all(Object.keys(zip.files).filter((p) => new RegExp(`^${dir}(header|footer)\\d*\\.xml$`).test(p)).map((p) => text(zip, p)))
  ).join("");
  const allFields = [...fieldCodes, ...[...headerFooterXml.matchAll(/<w:instrText[^>]*>([^<]*)<\/w:instrText>/g)].map((m) => m[1])];
  const simpleFields = [...(documentXml + headerFooterXml).matchAll(/<w:fldSimple\b[^>]*w:instr="([^"]*)"/g)].map((m) => m[1]);

  return {
    sections: sectionSetups(documentXml),
    words,
    paragraphs: count(documentXml, /<w:p[\s>]/g),
    tables: count(documentXml, /<w:tbl>/g),
    images: count(documentXml, /<pic:pic\b/g) + count(documentXml, /<v:imagedata\b/g),
    charts: count(documentXml, /<c:chart\b/g),
    smartArt: count(documentXml, /<dgm:relIds\b/g),
    equations: count(documentXml, /<m:oMath>/g) + count(documentXml, /<m:oMath\s/g),
    textBoxes: count(documentXml, /<w:txbxContent\b/g),
    floating: count(documentXml, /<wp:anchor\b/g),
    trackedChanges: count(documentXml, /<w:(?:ins|del)\s[^>]*w:id=/g),
    comments: count(commentsXml, /<w:comment\s/g),
    footnotes: count(documentXml, /<w:footnoteReference\b/g),
    pageFields: [...allFields, ...simpleFields].filter((f) => /^\s*(PAGE|NUMPAGES|SECTIONPAGES)\b/i.test(f)).length,
    multiColumn: /<w:cols\b[^>]*w:num="([2-9]|\d{2,})"/.test(documentXml),
    fonts: fontsUsed(documentXml, stylesXml, themeXml),
    embeddedFonts,
    macros: /macroEnabled/i.test(types),
  };
}

export interface Caveat {
  tone: "info" | "warning";
  text: string;
}

const english = makeTranslate(undefined, "en-US");

/** What the person should know about this document's conversion, most important first. */
export function caveats(info: DocxInfo, missingFonts: string[] = [], t: Translate = english): Caveat[] {
  const out: Caveat[] = [];
  if (missingFonts.length) {
    const fonts = missingFonts.slice(0, 4).join(", ");
    out.push({
      tone: "warning",
      text:
        missingFonts.length === 1
          ? t("{font} isn't installed on this device and isn't embedded in the file, so a similar font is used. Line and page breaks can shift; installing the font and converting again fixes it.", { font: fonts })
          : missingFonts.length > 4
            ? t("{fonts} and others aren't installed on this device and aren't embedded in the file, so a similar font is used. Line and page breaks can shift; installing the font and converting again fixes it.", { fonts })
            : t("{fonts} aren't installed on this device and aren't embedded in the file, so a similar font is used. Line and page breaks can shift; installing the font and converting again fixes it.", { fonts }),
    });
  }
  const add = (tone: Caveat["tone"], text: string) => out.push({ tone, text });
  if (info.charts) add("warning", info.charts === 1 ? t("1 chart can't be drawn and is left out. Paste charts as pictures in Word to keep them.") : t("{count} charts can't be drawn and are left out. Paste charts as pictures in Word to keep them.", { count: info.charts }));
  if (info.smartArt) add("warning", info.smartArt === 1 ? t("1 SmartArt diagram can't be drawn and is left out or shown as plain text.") : t("{count} SmartArt diagrams can't be drawn and are left out or shown as plain text.", { count: info.smartArt }));
  if (info.textBoxes || info.floating) {
    const count = info.textBoxes + info.floating;
    add("warning", count === 1 ? t("1 text box or floating object is placed approximately; check its position in the preview.") : t("{count} text boxes and floating objects are placed approximately; check their position in the preview.", { count }));
  }
  if (info.pageFields) add("warning", t("Page-number fields show the number Word last saved (or nothing), not the page they are printed on."));
  if (info.trackedChanges) add("info", info.trackedChanges === 1 ? t("The document has 1 tracked change; the PDF shows the text with it accepted.") : t("The document has {count} tracked changes; the PDF shows the text with all of them accepted.", { count: info.trackedChanges }));
  if (info.comments) add("info", info.comments === 1 ? t("1 comment isn't included in the PDF.") : t("{count} comments aren't included in the PDF.", { count: info.comments }));
  if (info.equations) add("info", info.equations === 1 ? t("1 equation is drawn with your browser's maths support; check it in the preview.") : t("{count} equations are drawn with your browser's maths support; check them in the preview.", { count: info.equations }));
  if (info.multiColumn) add("info", t("Multi-column sections are laid out by the browser, so columns can break at different lines than in Word."));
  if (info.macros) add("info", t("Macros in this file are never run; only the document's content is converted."));
  return out;
}

/** "595.3pt" → 595.3; also px. Returns NaN for anything else. */
export function cssLengthToPt(v: string): number {
  const m = /^\s*(-?[\d.]+)\s*(pt|px|in|cm|mm)?\s*$/.exec(v);
  if (!m) return NaN;
  const x = Number(m[1]);
  switch (m[2]) {
    case "px":
      return (x * 72) / 96;
    case "in":
      return x * 72;
    case "cm":
      return (x * 72) / 2.54;
    case "mm":
      return (x * 72) / 25.4;
    default:
      return x;
  }
}

/**
 * The print stylesheet: one named @page per distinct page size, so a
 * landscape section prints on a landscape page, and the on-screen page
 * chrome removed. `sizes` are the rendered pages' sizes in points; the
 * returned `pageNames[i]` goes on page i's `page` CSS property.
 */
export function printCss(sizes: { width: number; height: number }[]): { css: string; pageNames: string[] } {
  const names = new Map<string, string>();
  const pageNames = sizes.map((s) => {
    const key = `${s.width.toFixed(1)}x${s.height.toFixed(1)}`;
    if (!names.has(key)) names.set(key, `kp-page-${names.size}`);
    return names.get(key)!;
  });
  const rules = [...names.entries()].map(([key, name]) => {
    const [w, h] = key.split("x");
    return `@page ${name} { size: ${w}pt ${h}pt; margin: 0; }`;
  });
  const css = [
    "@page { margin: 0; }",
    ...rules,
    "@media print {",
    "  html, body { margin: 0 !important; padding: 0 !important; background: none !important; }",
    "  .docx-wrapper { background: none !important; padding: 0 !important; display: block !important; zoom: 1 !important; }",
    "  .docx-wrapper > section.docx { box-shadow: none !important; margin: 0 !important; break-after: page; break-inside: auto; }",
    "  .docx-wrapper > section.docx:last-child { break-after: auto; }",
    "  * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }",
    "}",
  ].join("\n");
  return { css, pageNames };
}
