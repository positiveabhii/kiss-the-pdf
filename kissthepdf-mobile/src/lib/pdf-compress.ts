import { PDFArray, PDFDocument, PDFName, PDFNumber, PDFRawStream, PDFRef } from "@cantoo/pdf-lib";
import { UserFacingError } from "@web/features/tools/core/pdf-io";

/**
 * Honest PDF compression on the phone.
 *
 * What it does: re-encodes the JPEG photos inside the PDF (DCTDecode images in
 * RGB or greyscale) at a lower quality and, if they're larger than needed, a
 * smaller pixel size; then re-saves the file with compressed object streams.
 * What it doesn't do: touch text, vector drawings, fonts, CMYK or non-JPEG
 * images. A PDF that is mostly text or vector art usually can't get much
 * smaller here, and the result says so instead of handing back the same file.
 *
 * The image encoder is injected so this file stays free of React Native and
 * can be unit-tested; the app passes one built on expo-image-manipulator.
 */

export type Recompress = (jpeg: Uint8Array, o: { maxSide: number; quality: number }) => Promise<{ bytes: Uint8Array; width: number; height: number } | null>;

export type CompressLevel = "light" | "balanced" | "strong" | "smallest";

export const LEVELS: Record<CompressLevel, { maxSide: number; quality: number; label: string }> = {
  light: { maxSide: 2200, quality: 0.75, label: "Light" },
  balanced: { maxSide: 1600, quality: 0.6, label: "Balanced" },
  strong: { maxSide: 1100, quality: 0.45, label: "Strong" },
  smallest: { maxSide: 850, quality: 0.35, label: "Smallest" },
};

export type CompressReport = {
  data: Uint8Array;
  before: number;
  after: number;
  images: { found: number; recompressed: number; skipped: number };
};

function isPlainJpeg(s: PDFRawStream): boolean {
  const d = s.dict;
  if (d.get(PDFName.of("Subtype")) !== PDFName.of("Image")) return false;
  const filter = d.get(PDFName.of("Filter"));
  const dct = PDFName.of("DCTDecode");
  const ok = filter === dct || (filter instanceof PDFArray && filter.size() === 1 && filter.get(0) === dct);
  if (!ok) return false;
  if (d.has(PDFName.of("Decode")) || d.has(PDFName.of("ImageMask"))) return false;
  const bpc = d.lookup(PDFName.of("BitsPerComponent"));
  if (bpc instanceof PDFNumber && bpc.asNumber() !== 8) return false;
  const cs = d.lookup(PDFName.of("ColorSpace"));
  if (cs === PDFName.of("DeviceRGB") || cs === PDFName.of("DeviceGray")) return true;
  // ICCBased RGB/grey profiles: the re-encoded JPEG is sRGB, a close match.
  if (cs instanceof PDFArray && cs.lookup(0) === PDFName.of("ICCBased")) {
    const profile = cs.lookup(1);
    const n = profile instanceof PDFRawStream ? profile.dict.lookup(PDFName.of("N")) : undefined;
    return n instanceof PDFNumber && (n.asNumber() === 3 || n.asNumber() === 1);
  }
  return false; // CMYK, Indexed, Lab…: skipped (phones' JPEG encoders write RGB only)
}

export function countImages(doc: PDFDocument): { jpeg: number; other: number } {
  let jpeg = 0;
  let other = 0;
  for (const [, obj] of doc.context.enumerateIndirectObjects()) {
    if (!(obj instanceof PDFRawStream) || obj.dict.get(PDFName.of("Subtype")) !== PDFName.of("Image")) continue;
    if (isPlainJpeg(obj)) jpeg++;
    else other++;
  }
  return { jpeg, other };
}

export async function compressPdf(bytes: Uint8Array, level: CompressLevel, recompress: Recompress, onProgress?: (done: number, total: number) => void): Promise<CompressReport> {
  let doc: PDFDocument;
  try {
    doc = await PDFDocument.load(bytes, { updateMetadata: false });
  } catch (e) {
    if (/encrypt/i.test(String(e))) throw new UserFacingError("This PDF is password-protected. Remove the password first, then compress it.");
    throw new UserFacingError("This file couldn't be read as a PDF. It may be damaged.");
  }
  const { maxSide, quality } = LEVELS[level];
  const targets: [PDFRef, PDFRawStream][] = [];
  let found = 0;
  for (const [ref, obj] of doc.context.enumerateIndirectObjects()) {
    if (!(obj instanceof PDFRawStream) || obj.dict.get(PDFName.of("Subtype")) !== PDFName.of("Image")) continue;
    found++;
    if (isPlainJpeg(obj)) targets.push([ref, obj]);
  }

  let recompressed = 0;
  for (let i = 0; i < targets.length; i++) {
    const [ref, stream] = targets[i];
    const original = stream.getContents();
    let r: Awaited<ReturnType<Recompress>> = null;
    try {
      r = await recompress(original, { maxSide, quality });
    } catch {
      r = null; // an image the phone can't decode stays as it was
    }
    onProgress?.(i + 1, targets.length);
    if (!r || r.bytes.length >= original.length * 0.95) continue;
    const dict = stream.dict.clone(doc.context);
    dict.set(PDFName.of("Width"), PDFNumber.of(r.width));
    dict.set(PDFName.of("Height"), PDFNumber.of(r.height));
    dict.set(PDFName.of("ColorSpace"), PDFName.of("DeviceRGB"));
    dict.set(PDFName.of("Filter"), PDFName.of("DCTDecode"));
    dict.delete(PDFName.of("DecodeParms"));
    dict.set(PDFName.of("Length"), PDFNumber.of(r.bytes.length));
    doc.context.assign(ref, PDFRawStream.of(dict, r.bytes));
    recompressed++;
  }

  const data = await doc.save({ useObjectStreams: true, updateFieldAppearances: false });
  return { data, before: bytes.length, after: data.length, images: { found, recompressed, skipped: found - targets.length } };
}

/** Plain-language verdict; throws instead of returning a file that isn't really smaller. */
export function verdict(r: CompressReport): { summary: string; warning?: string } {
  const saved = 1 - r.after / r.before;
  if (saved < 0.02) {
    const why = r.images.found === 0
      ? "It has no photos or scans in it, and text and drawings are already stored compactly."
      : r.images.recompressed === 0
        ? r.images.skipped === r.images.found
          ? "Its images use formats this app doesn't re-encode (for example CMYK or lossless images)."
          : "Its photos are already compressed about as much as they can be at this setting."
        : "Its images were already compact.";
    throw new UserFacingError(`This PDF couldn't be made meaningfully smaller. ${why} Try the Strong setting, or the website's compressor for other file types.`);
  }
  const pct = Math.round(saved * 100);
  const summary = `${pct}% smaller. ${r.images.recompressed} of ${r.images.found} image${r.images.found === 1 ? "" : "s"} re-compressed.`;
  const warning = r.images.skipped ? `${r.images.skipped} image${r.images.skipped === 1 ? " was" : "s were"} left as ${r.images.skipped === 1 ? "it was" : "they were"} (not a JPEG the app can re-encode).` : undefined;
  return { summary, warning };
}
