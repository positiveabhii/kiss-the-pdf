/**
 * Where the receiver writes incoming bytes (see limits.ts for which is used):
 *
 * - file-system: the file the person picked in Chrome/Edge's save dialog.
 *   Chrome writes to a temporary file and only moves it into place on close,
 *   so a cancelled or failed transfer leaves nothing behind.
 * - opfs: the browser's private file storage for this site (Origin Private
 *   File System). The finished file is disk-backed, so downloading it doesn't
 *   need the whole file in memory. Staged files are deleted when the person
 *   starts another transfer, leaves the page, or on the next visit.
 * - memory: Blob parts in the tab.
 *
 * Browser-only.
 */
import type { Storage } from "./limits";
import type { FileMeta, Sink } from "./session";

const STAGING_DIR = "kissthepdf-p2p-staging";

type WritableHandle = FileSystemFileHandle & { createWritable?: () => Promise<FileSystemWritableFileStream> };
type PickerWindow = Window & { showSaveFilePicker?: (opts: { suggestedName?: string }) => Promise<FileSystemFileHandle> };

export function hasSaveFilePicker(): boolean {
  return typeof (window as PickerWindow).showSaveFilePicker === "function";
}

export function hasOpfs(): boolean {
  return typeof navigator !== "undefined" && typeof navigator.storage?.getDirectory === "function";
}

/** Free bytes the browser says this site can still store, or null if it won't say. */
export async function storageFree(): Promise<number | null> {
  try {
    const est = await navigator.storage?.estimate?.();
    if (!est || typeof est.quota !== "number") return null;
    return Math.max(0, est.quota - (est.usage ?? 0));
  } catch {
    return null;
  }
}

/** Opens the save dialog (must run inside the Accept click). Null if the person closed it. */
export async function pickSaveTarget(name: string): Promise<FileSystemFileHandle | null> {
  try {
    return (await (window as PickerWindow).showSaveFilePicker!({ suggestedName: name })) ?? null;
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") return null;
    throw e;
  }
}

export async function fileSystemSink(handle: FileSystemFileHandle): Promise<Sink> {
  const w = await (handle as WritableHandle).createWritable!();
  return {
    write: (c) => w.write(c as Uint8Array<ArrayBuffer>),
    close: async () => {
      await w.close();
      return null;
    },
    abort: () => w.abort().catch(() => {}),
  };
}

export async function opfsSink(meta: FileMeta): Promise<Sink> {
  const root = await navigator.storage.getDirectory();
  const dir = await root.getDirectoryHandle(STAGING_DIR, { create: true });
  const entry = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const handle = (await dir.getFileHandle(entry, { create: true })) as WritableHandle;
  if (typeof handle.createWritable !== "function") {
    await dir.removeEntry(entry).catch(() => {});
    throw new Error("OPFS without createWritable");
  }
  const w = await handle.createWritable();
  return {
    write: (c) => w.write(c as Uint8Array<ArrayBuffer>),
    close: async () => {
      await w.close();
      const file = await handle.getFile();
      return new File([file], meta.name, { type: meta.type || "application/octet-stream", lastModified: meta.lastModified });
    },
    abort: async () => {
      await w.abort().catch(() => {});
      await dir.removeEntry(entry).catch(() => {});
    },
  };
}

export function memorySink(meta: FileMeta): Sink {
  let parts: Uint8Array[] = [];
  return {
    write: async (c) => void parts.push(c.slice()),
    close: async () => {
      const file = new File(parts as Uint8Array<ArrayBuffer>[], meta.name, { type: meta.type || "application/octet-stream", lastModified: meta.lastModified });
      parts = [];
      return file;
    },
    abort: async () => {
      parts = [];
    },
  };
}

/** OPFS when it works, memory otherwise. */
export async function stagingSink(storage: Storage, meta: FileMeta): Promise<{ sink: Sink; storage: Storage }> {
  if (storage === "opfs") {
    try {
      return { sink: await opfsSink(meta), storage: "opfs" };
    } catch {
      // Safari before createWritable, private windows, or blocked storage.
    }
  }
  return { sink: memorySink(meta), storage: "memory" };
}

/** Deletes every staged file of this tool (earlier sessions included). */
export async function clearStaging(): Promise<void> {
  if (!hasOpfs()) return;
  try {
    const root = await navigator.storage.getDirectory();
    await root.removeEntry(STAGING_DIR, { recursive: true });
  } catch {
    // nothing staged, or storage unavailable
  }
}
