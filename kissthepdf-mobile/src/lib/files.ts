import * as DocumentPicker from "expo-document-picker";
import { Directory, File, Paths } from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";

/**
 * Everything file-related, in one place. Files are read from wherever the
 * person picked them, processed in memory, and results are written to this
 * app's private cache folder until the person shares or saves them. Nothing is
 * uploaded anywhere.
 */

export type PickedFile = {
  uri: string;
  name: string;
  size: number;
  mimeType: string;
};

/** Upper bound for a single input file, to keep phones from running out of memory. */
export const MAX_INPUT_BYTES = 80 * 1024 * 1024;

export class UserError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UserError";
  }
}

/** The message to show a person for any thrown value. */
export function errorMessage(err: unknown): string {
  if (err instanceof Error) {
    if (err.name === "UserError" || err.name === "UserFacingError") return err.message;
    return err.message || "Something went wrong.";
  }
  return String(err);
}

function guessMime(name: string, given?: string | null): string {
  if (given && given !== "application/octet-stream") return given;
  const ext = name.toLowerCase().split(".").pop() ?? "";
  const map: Record<string, string> = {
    pdf: "application/pdf",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
    heic: "image/heic",
    heif: "image/heif",
    gif: "image/gif",
    txt: "text/plain",
    csv: "text/csv",
    json: "application/json",
  };
  return map[ext] ?? given ?? "application/octet-stream";
}

/** Opens the system document picker. Returns [] if the person cancels. */
export async function pickDocuments(opts: { types: string[]; multiple?: boolean }): Promise<PickedFile[]> {
  const res = await DocumentPicker.getDocumentAsync({ type: opts.types, multiple: !!opts.multiple, copyToCacheDirectory: true });
  if (res.canceled) return [];
  return res.assets.map((a) => ({ uri: a.uri, name: a.name, size: a.size ?? 0, mimeType: guessMime(a.name, a.mimeType) }));
}

export const pickPdfs = (multiple = false) => pickDocuments({ types: ["application/pdf"], multiple });

/** Photos from the library (HEIC is converted to JPEG by the picker on iOS). */
export async function pickImages(opts: { multiple?: boolean; limit?: number } = {}): Promise<PickedFile[]> {
  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsMultipleSelection: !!opts.multiple,
    selectionLimit: opts.limit ?? 0,
    quality: 1,
    orderedSelection: true,
    exif: false,
  });
  if (res.canceled) return [];
  return res.assets.map((a, i) => {
    const name = a.fileName ?? `photo-${i + 1}.${a.mimeType === "image/png" ? "png" : "jpg"}`;
    return { uri: a.uri, name, size: a.fileSize ?? 0, mimeType: guessMime(name, a.mimeType) };
  });
}

/** Image files from Files / Drive (for PNG/JPEG/WebP that are not in the photo library). */
export const pickImageFiles = (multiple = false) => pickDocuments({ types: ["image/*"], multiple });

/** One photo from the camera. Returns null if cancelled. */
export async function takePhoto(): Promise<PickedFile | null> {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) throw new UserError("Camera access is off. Turn it on for KissThePDF in Settings to take a photo.");
  const res = await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 1, exif: false });
  if (res.canceled || !res.assets[0]) return null;
  const a = res.assets[0];
  return { uri: a.uri, name: a.fileName ?? `photo-${Date.now()}.jpg`, size: a.fileSize ?? 0, mimeType: guessMime("x.jpg", a.mimeType) };
}

export async function readBytes(uri: string): Promise<Uint8Array> {
  const f = new File(uri);
  const size = f.size;
  if (size && size > MAX_INPUT_BYTES) {
    throw new UserError(`This file is ${formatBytes(size)}. The app opens files up to ${formatBytes(MAX_INPUT_BYTES)} so your phone doesn't run out of memory.`);
  }
  return f.bytes();
}

export async function readText(uri: string): Promise<string> {
  return new File(uri).text();
}

function outputDir(): Directory {
  const d = new Directory(Paths.cache, "results");
  if (!d.exists) d.create({ intermediates: true, idempotent: true });
  return d;
}

/** Characters that are unsafe in file names on either platform. */
export function safeFileName(name: string): string {
  const clean = name.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, "-").replace(/\s+/g, " ").trim();
  return clean.slice(0, 120) || "file";
}

export type SavedFile = { uri: string; name: string; size: number; mimeType: string };

/** Writes a result into the app's cache (replacing any older result of the same name). */
export function writeResult(name: string, data: Uint8Array | string, mimeType: string): SavedFile {
  const fileName = safeFileName(name);
  const f = new File(outputDir(), fileName);
  if (f.exists) f.delete();
  f.create();
  f.writeSync(data);
  return { uri: f.uri, name: fileName, size: f.size ?? (typeof data === "string" ? data.length : data.byteLength), mimeType };
}

/** Deletes old results from previous sessions (they are only a staging area for sharing). */
export function clearResults(): void {
  try {
    const d = new Directory(Paths.cache, "results");
    if (d.exists) d.delete();
  } catch {
    // ignore
  }
}

/** Opens the share sheet (Save to Files, AirDrop, WhatsApp, Drive…). */
export async function shareFile(file: { uri: string; mimeType: string; name?: string }): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) throw new UserError("Sharing isn't available on this device.");
  await Sharing.shareAsync(file.uri, {
    mimeType: file.mimeType,
    dialogTitle: file.name ? `Save or share ${file.name}` : "Save or share",
    UTI: Platform.OS === "ios" ? utiFor(file.mimeType) : undefined,
  });
}

function utiFor(mime: string): string | undefined {
  if (mime === "application/pdf") return "com.adobe.pdf";
  if (mime === "image/jpeg") return "public.jpeg";
  if (mime === "image/png") return "public.png";
  if (mime === "application/zip") return "public.zip-archive";
  if (mime.startsWith("text/")) return "public.plain-text";
  return undefined;
}

/** Quick Look on iOS, the default viewer app on Android. */
export async function previewFile(file: { uri: string; mimeType: string; name?: string }): Promise<void> {
  const f = new File(file.uri);
  await f.preview({ mimeType: file.mimeType, title: file.name });
}

export function formatBytes(n: number): string {
  if (!Number.isFinite(n)) return "—";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(n < 10 * 1024 ? 1 : 0)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

export function baseName(name: string): string {
  return name.replace(/\.[^./]+$/, "");
}
