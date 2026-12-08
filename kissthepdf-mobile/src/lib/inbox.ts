import { Directory, File, Paths } from "expo-file-system";
import type { PickedFile } from "./files";

/**
 * Files handed to the app from outside (share sheet, "Open in…"). They are
 * copied into the app's cache, then the next tool the person opens takes
 * them as its input instead of asking them to pick the file again.
 */

let pending: PickedFile[] = [];

export function setInbox(files: PickedFile[]) {
  pending = files;
}

export function peekInbox(): PickedFile[] {
  return pending;
}

/** Takes the files matching `accept` (mime prefixes like "application/pdf" or "image/"); the rest stay. */
export function takeInbox(accept: string[]): PickedFile[] {
  const ok = (f: PickedFile) => accept.some((a) => f.mimeType.startsWith(a));
  const taken = pending.filter(ok);
  pending = pending.filter((f) => !ok(f));
  return taken;
}

function mimeFromName(name: string): string {
  const ext = name.toLowerCase().split(".").pop() ?? "";
  if (ext === "pdf") return "application/pdf";
  if (ext === "png") return "image/png";
  if (ext === "jpg" || ext === "jpeg") return "image/jpeg";
  if (ext === "webp") return "image/webp";
  if (ext === "heic" || ext === "heif") return "image/heic";
  return "application/octet-stream";
}

/** Copies a shared file (file:// or content://) into the app's inbox folder. */
export async function importIncoming(uri: string, name?: string | null, mime?: string | null): Promise<PickedFile> {
  const dir = new Directory(Paths.cache, "inbox");
  if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
  const src = new File(uri);
  const fileName = (name || src.name || `shared-${Date.now()}`).replace(/[\\/:*?"<>|]+/g, "-");
  const dest = new File(dir, `${Date.now()}-${fileName}`);
  await src.copy(dest);
  const type = mime && mime !== "application/octet-stream" ? mime : mimeFromName(fileName);
  return { uri: dest.uri, name: fileName, size: dest.size ?? 0, mimeType: type };
}
