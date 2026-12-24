/// <reference lib="webworker" />
import { toHex } from "./bytes";
import { CHUNK, createHasher, type Algorithm } from "./checksum";
import { msg } from "@/i18n/msg";

/**
 * Hashes one file per message off the main thread. SHA digests of files up to
 * IN_MEMORY_LIMIT use the browser's native Web Crypto (fast); larger files
 * stream through the incremental TypeScript implementations so memory stays
 * at one chunk. MD5 is always incremental (Web Crypto has no MD5).
 */
export type HashRequest = { id: number; file: Blob; algos: Algorithm[] };
export type HashResponse =
  | { id: number; type: "progress"; done: number; total: number }
  | { id: number; type: "done"; digests: Partial<Record<Algorithm, string>> }
  | { id: number; type: "error"; message: string };

const IN_MEMORY_LIMIT = 512 * 1024 * 1024;
const SUBTLE: Partial<Record<Algorithm, string>> = { sha1: "SHA-1", sha256: "SHA-256", sha384: "SHA-384", sha512: "SHA-512" };

const ctx = self as unknown as DedicatedWorkerGlobalScope;

ctx.onmessage = async (e: MessageEvent<HashRequest>) => {
  const { id, file, algos } = e.data;
  try {
    const native = file.size <= IN_MEMORY_LIMIT && typeof crypto !== "undefined" && !!crypto.subtle;
    const streamed = algos.filter((a) => !native || !SUBTLE[a]).map((a) => [a, createHasher(a)] as const);
    const whole = native ? new Uint8Array(file.size) : null;
    let lastPost = 0;
    for (let off = 0; off < file.size; off += CHUNK) {
      const chunk = new Uint8Array(await file.slice(off, off + CHUNK).arrayBuffer());
      whole?.set(chunk, off);
      for (const [, h] of streamed) h.update(chunk);
      const done = Math.min(off + CHUNK, file.size);
      const now = Date.now();
      if (now - lastPost > 80 || done === file.size) {
        ctx.postMessage({ id, type: "progress", done, total: file.size } satisfies HashResponse);
        lastPost = now;
      }
    }
    const digests: Partial<Record<Algorithm, string>> = {};
    for (const [a, h] of streamed) digests[a] = toHex(h.digest());
    if (whole) {
      for (const a of algos) {
        const name = SUBTLE[a];
        if (name) digests[a] = toHex(new Uint8Array(await crypto.subtle.digest(name, whole)));
      }
    }
    ctx.postMessage({ id, type: "done", digests } satisfies HashResponse);
  } catch (err) {
    const message =
      err instanceof DOMException && err.name === "NotReadableError"
        ? msg("The browser couldn't read this file. It may have been moved or changed since you picked it.")
        : err instanceof RangeError
          ? msg("Not enough memory to read this file.")
          : err instanceof Error
            ? err.message
            : String(err);
    ctx.postMessage({ id, type: "error", message } satisfies HashResponse);
  }
};
