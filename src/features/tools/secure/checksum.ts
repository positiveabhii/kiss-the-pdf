import { makeTranslate, type Translate } from "@/i18n/format";
import { md5 } from "js-md5";
import { constantTimeEqual, fromBase64, fromHex, toHex } from "./bytes";
import { Sha1, Sha256, Sha384, Sha512, type IncrementalHash } from "./sha";

/**
 * Checksums for files of any size: incremental hashers, a streaming driver
 * that reads a Blob in slices, and parsing/comparison of expected hashes
 * (bare hex, sha256sum / BSD "SHA256 (file) = …" lines, SRI "sha256-…").
 */

export const ALGORITHMS = ["md5", "sha1", "sha256", "sha384", "sha512"] as const;
export type Algorithm = (typeof ALGORITHMS)[number];

export const ALGO_LABEL: Record<Algorithm, string> = { md5: "MD5", sha1: "SHA-1", sha256: "SHA-256", sha384: "SHA-384", sha512: "SHA-512" };
/** Digest length in bytes. */
export const ALGO_BYTES: Record<Algorithm, number> = { md5: 16, sha1: 20, sha256: 32, sha384: 48, sha512: 64 };

class Md5Hash implements IncrementalHash {
  private h = md5.create();
  update(data: Uint8Array) {
    this.h.update(data);
    return this;
  }
  digest() {
    return new Uint8Array(this.h.arrayBuffer());
  }
}

export function createHasher(algo: Algorithm): IncrementalHash {
  switch (algo) {
    case "md5":
      return new Md5Hash();
    case "sha1":
      return new Sha1();
    case "sha256":
      return new Sha256();
    case "sha384":
      return new Sha384();
    case "sha512":
      return new Sha512();
  }
}

/** Hash bytes held in memory with several algorithms. */
export function hashBytes(data: Uint8Array, algos: readonly Algorithm[]): Record<Algorithm, string> {
  const out = {} as Record<Algorithm, string>;
  for (const a of algos) out[a] = toHex(createHasher(a).update(data).digest());
  return out;
}

export const CHUNK = 4 * 1024 * 1024;

/**
 * Stream a Blob through every chosen algorithm, `chunkSize` bytes at a time,
 * reporting bytes done. Memory use stays at about one chunk whatever the size.
 */
export async function hashBlob(
  blob: Blob,
  algos: readonly Algorithm[],
  onProgress?: (done: number, total: number) => void,
  shouldStop?: () => boolean,
  chunkSize = CHUNK
): Promise<Partial<Record<Algorithm, string>>> {
  const hashers = algos.map((a) => [a, createHasher(a)] as const);
  for (let off = 0; off < blob.size; off += chunkSize) {
    if (shouldStop?.()) throw new Error("cancelled");
    const chunk = new Uint8Array(await blob.slice(off, off + chunkSize).arrayBuffer());
    for (const [, h] of hashers) h.update(chunk);
    onProgress?.(Math.min(off + chunkSize, blob.size), blob.size);
  }
  if (blob.size === 0) onProgress?.(0, 0);
  const out: Partial<Record<Algorithm, string>> = {};
  for (const [a, h] of hashers) out[a] = toHex(h.digest());
  return out;
}

// ---- expected hashes -----------------------------------------------------------

export interface ExpectedHash {
  /** Lowercase hex digest. */
  hex: string;
  /** Algorithm named in the line, or guessed from the length. */
  algo: Algorithm;
  /** File name when the line names one (checksum files). */
  fileName?: string;
}

const BY_HEX_LENGTH: Record<number, Algorithm> = { 32: "md5", 40: "sha1", 64: "sha256", 96: "sha384", 128: "sha512" };

function algoFromName(name: string): Algorithm | null {
  const n = name.toLowerCase().replace(/[^a-z0-9]/g, "");
  return (ALGORITHMS as readonly string[]).includes(n) ? (n as Algorithm) : null;
}

/** "abc…", "abc…  file.iso", "abc… *file.iso", "SHA256 (file.iso) = abc…", "sha384-BASE64". */
export function parseExpected(text: string, t: Translate = makeTranslate(undefined)): { entries: ExpectedHash[]; errors: string[] } {
  const entries: ExpectedHash[] = [];
  const errors: string[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    let m: RegExpExecArray | null;
    if ((m = /^(MD5|SHA-?1|SHA-?256|SHA-?384|SHA-?512)\s*\((.+)\)\s*=\s*([0-9a-fA-F]+)$/i.exec(line))) {
      const algo = algoFromName(m[1])!;
      if (m[3].length !== ALGO_BYTES[algo] * 2) errors.push(t("\"{name}\": a {algorithm} hash has {expected} hex digits, this one has {actual}.", { name: m[2], algorithm: ALGO_LABEL[algo], expected: ALGO_BYTES[algo] * 2, actual: m[3].length }));
      else entries.push({ algo, hex: m[3].toLowerCase(), fileName: m[2] });
      continue;
    }
    if ((m = /^(sha256|sha384|sha512)-([A-Za-z0-9+/=_-]+)$/i.exec(line))) {
      const algo = algoFromName(m[1])!;
      try {
        const b = fromBase64(m[2]);
        if (b.length !== ALGO_BYTES[algo]) throw new Error();
        entries.push({ algo, hex: toHex(b) });
      } catch {
        errors.push(t("\"{value}…\" isn't a valid {algorithm} integrity value.", { value: line.slice(0, 40), algorithm: ALGO_LABEL[algo] }));
      }
      continue;
    }
    if ((m = /^(?:0x)?([0-9a-fA-F]+)(?:\s+\*?(.+))?$/.exec(line))) {
      const hex = m[1].toLowerCase();
      const algo = BY_HEX_LENGTH[hex.length];
      if (!algo) errors.push(t("A hash with {count} hex digits doesn't match MD5 (32), SHA-1 (40), SHA-256 (64), SHA-384 (96) or SHA-512 (128).", { count: hex.length }));
      else entries.push({ algo, hex, fileName: m[2]?.trim() });
      continue;
    }
    errors.push(t("Couldn't read \"{line}\" as a hash.", { line: line.length > 48 ? `${line.slice(0, 48)}…` : line }));
  }
  return { entries, errors };
}

export type Verdict = { status: "match"; algo: Algorithm; expected: ExpectedHash } | { status: "mismatch"; algo: Algorithm; expected: ExpectedHash } | { status: "none" };

/**
 * Compare a file's digests with the expected hashes. Lines that name a file
 * apply to that file only; bare hashes apply to every file. Compared in
 * constant time on the decoded bytes, so case and spacing don't matter.
 */
export function verify(fileName: string, digests: Partial<Record<Algorithm, string>>, expected: ExpectedHash[]): Verdict {
  const base = fileName.split(/[\\/]/).pop() ?? fileName;
  const named = expected.filter((e) => e.fileName && (e.fileName.split(/[\\/]/).pop() ?? e.fileName) === base);
  const candidates = named.length ? named : expected.filter((e) => !e.fileName);
  let firstMismatch: Verdict | null = null;
  for (const e of candidates) {
    const got = digests[e.algo];
    if (!got) continue;
    if (constantTimeEqual(fromHex(got), fromHex(e.hex))) return { status: "match", algo: e.algo, expected: e };
    firstMismatch ??= { status: "mismatch", algo: e.algo, expected: e };
  }
  return firstMismatch ?? { status: "none" };
}

/** Checksum file text: GNU format for one algorithm, BSD tagged lines for several. */
export function checksumFile(results: { name: string; digests: Partial<Record<Algorithm, string>> }[], algos: readonly Algorithm[], upper = false): string {
  const c = (h: string) => (upper ? h.toUpperCase() : h);
  if (algos.length === 1) return results.map((r) => `${c(r.digests[algos[0]] ?? "")}  ${r.name}`).join("\n") + "\n";
  const lines: string[] = [];
  for (const r of results) for (const a of algos) if (r.digests[a]) lines.push(`${ALGO_LABEL[a].replace("-", "")} (${r.name}) = ${c(r.digests[a]!)}`);
  return lines.join("\n") + "\n";
}
