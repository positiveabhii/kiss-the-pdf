"use client";

import { matchesAccept } from "@/features/tools/core/FileDropZone";

/**
 * Hand files from one screen to the next without uploading anything: the home
 * page's "Drop a file" card stores the files here, then navigates to the tool
 * the user picked; that tool's drop zone takes them on mount. Files only ever
 * live in this tab's memory.
 */

let pending: { files: File[]; at: number } | null = null;
const MAX_AGE_MS = 60_000;

export function setPendingFiles(files: File[]) {
  pending = files.length ? { files, at: Date.now() } : null;
}

/** Take the pending files if they fit `accept` (then they're consumed). */
export function takePendingFiles(accept: string, multiple: boolean): File[] | null {
  if (!pending || Date.now() - pending.at > MAX_AGE_MS) {
    pending = null;
    return null;
  }
  const ok = pending.files.filter((f) => matchesAccept(f, accept));
  if (!ok.length) return null;
  pending = null;
  return multiple ? ok : ok.slice(0, 1);
}

export function peekPendingFiles(): File[] {
  return pending && Date.now() - pending.at <= MAX_AGE_MS ? pending.files : [];
}
