import { Directory, File, FileMode, Paths } from "expo-file-system";
import { safeFileName, type SavedFile } from "./files";

/**
 * Chunked file access with expo-file-system's FileHandle, so big files can be
 * hashed, encrypted or decrypted without loading them into memory at once.
 * Calls on one handle are awaited one after another (the docs say operations
 * on a handle aren't guaranteed to run in call order otherwise).
 */

export type StreamSource = {
  size: number;
  read(start: number, end: number): Promise<Uint8Array>;
  close(): void;
};

/** Random-access reader over a file:// URI. Close it when done. */
export function openSource(uri: string): StreamSource {
  const file = new File(uri);
  const handle = file.open(FileMode.ReadOnly);
  const size = handle.size ?? file.size ?? 0;
  let closed = false;
  let queue: Promise<unknown> = Promise.resolve();
  return {
    size,
    read(start, end) {
      const job = queue.then(async () => {
        const from = Math.max(0, Math.min(start, size));
        const to = Math.max(from, Math.min(end, size));
        if (to === from) return new Uint8Array(0);
        handle.offset = from;
        // readBytes may return fewer bytes than asked; keep reading until the range is full.
        const out = new Uint8Array(to - from);
        let got = 0;
        while (got < out.length) {
          const part = await handle.readBytes(out.length - got);
          if (part.length === 0) break;
          out.set(part, got);
          got += part.length;
        }
        return got === out.length ? out : out.subarray(0, got);
      });
      queue = job.catch(() => undefined);
      return job;
    },
    close() {
      if (closed) return;
      closed = true;
      try {
        handle.close();
      } catch {
        // already closed
      }
    },
  };
}

export type StreamSink = {
  write(bytes: Uint8Array): Promise<void>;
  /** Closes the handle and returns the saved result. */
  finish(): SavedFile;
  /** Closes the handle and deletes the partial file (after an error or cancel). */
  discard(): void;
};

function resultsDir(): Directory {
  const d = new Directory(Paths.cache, "results");
  if (!d.exists) d.create({ intermediates: true, idempotent: true });
  return d;
}

/** Sequential writer to a new file in the app's results cache (the same folder writeResult uses). */
export function createSink(name: string, mimeType: string): StreamSink {
  const fileName = safeFileName(name);
  const file = new File(resultsDir(), fileName);
  if (file.exists) file.delete();
  file.create();
  const handle = file.open(FileMode.Truncate);
  let closed = false;
  let written = 0;
  const close = () => {
    if (closed) return;
    closed = true;
    try {
      handle.close();
    } catch {
      // already closed
    }
  };
  return {
    async write(bytes) {
      if (bytes.length === 0) return;
      await handle.writeBytes(bytes);
      written += bytes.length;
    },
    finish() {
      close();
      return { uri: file.uri, name: fileName, size: written, mimeType };
    },
    discard() {
      close();
      try {
        if (file.exists) file.delete();
      } catch {
        // ignore
      }
    },
  };
}

/** Hands back to the UI thread so progress can repaint during long pure-JS work. */
export const nextFrame = () => new Promise<void>((r) => setTimeout(r, 0));
