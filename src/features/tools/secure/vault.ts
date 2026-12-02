/**
 * Password-based encryption for files and text (Encrypt File, Decrypt File,
 * Encrypt Text, Decrypt Text). Web Crypto only: AES-256-GCM with a key derived
 * by PBKDF2-HMAC-SHA-256. Runs in the browser and in Node (tests).
 *
 * FORMAT "KTPV" version 1 (all integers big-endian)
 *
 *   Header, 42 bytes
 *     0   4  magic "KTPV" (4B 54 50 56)
 *     4   1  format version = 1
 *     5   1  KDF id = 1 (PBKDF2-HMAC-SHA-256)
 *     6   4  PBKDF2 iterations (600,000 by default)
 *     10  4  chunk size in bytes (plaintext per data chunk, 4 MiB by default)
 *     14 16  salt (random)
 *     30 12  base nonce (random)
 *   Metadata
 *     42  4  length L of the metadata ciphertext
 *     46  L  chunk #0: AES-GCM(JSON {"name","type","size"} or {"text":true,"size"})
 *   Data chunks #1…#n, back to back
 *     each = AES-GCM(up to `chunk size` plaintext bytes) + 16-byte tag.
 *     Every chunk except the last holds exactly `chunk size` bytes; there is
 *     always at least one data chunk (empty for an empty file).
 *
 *   Key   = PBKDF2-SHA-256(NFC(password), salt, iterations) → 256 bits
 *   Nonce for chunk i = base nonce with its last 4 bytes XOR i (i < 2^32)
 *   AAD for chunk i  = the 42 header bytes ‖ u32 i ‖ kind
 *                      kind: "M" metadata, "D" data, "F" final data chunk
 *
 * The header is authenticated by every chunk, so changing the iteration
 * count, salt or nonce makes decryption fail. Each chunk is bound to its
 * position, so chunks can't be reordered, and the last chunk is marked
 * final, so cutting the file short at a chunk boundary is detected too.
 * AES-GCM can't tell a wrong password from a modified file: both simply fail
 * authentication, and the message says so.
 */

import { concatBytes, fromBase64, toBase64, utf8 } from "./bytes";

export const MAGIC = utf8("KTPV");
export const VERSION = 1;
export const KDF_PBKDF2_SHA256 = 1;
export const HEADER_SIZE = 42;
export const TAG_SIZE = 16;
export const DEFAULT_ITERATIONS = 600_000;
export const DEFAULT_CHUNK_SIZE = 4 * 1024 * 1024;
/** Limits a file may declare, so a crafted header can't make us hang or allocate gigabytes. */
const MAX_ITERATIONS = 10_000_000;
const MAX_CHUNK_SIZE = 64 * 1024 * 1024;
const MAX_META = 64 * 1024;

export type VaultErrorCode = "not-vault" | "unsupported" | "auth" | "truncated" | "corrupt" | "aborted" | "input";

export class VaultError extends Error {
  constructor(
    public code: VaultErrorCode,
    message: string
  ) {
    super(message);
    this.name = "VaultError";
  }
}

const AUTH_MESSAGE =
  "Wrong password, or the file was changed or corrupted after it was encrypted. AES-GCM can't tell these apart: check the password (Caps Lock, keyboard layout) and that you have the complete, original file.";

export interface VaultHeader {
  version: number;
  kdf: number;
  iterations: number;
  chunkSize: number;
  salt: Uint8Array;
  nonce: Uint8Array;
  /** The raw 42 bytes (used as additional authenticated data). */
  raw: Uint8Array;
}

export interface FileMeta {
  name?: string;
  type?: string;
  size: number;
  text?: boolean;
}

export interface EncryptOptions {
  /** Overrides for tests and advanced use; defaults are random / 600k / 4 MiB. */
  iterations?: number;
  chunkSize?: number;
  salt?: Uint8Array;
  nonce?: Uint8Array;
  onProgress?: (done: number, total: number) => void;
  signal?: AbortSignal;
}

export interface DecryptOptions {
  onProgress?: (done: number, total: number) => void;
  signal?: AbortSignal;
}

function u32(n: number): Uint8Array {
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, n >>> 0);
  return b;
}

export function buildHeader(iterations: number, chunkSize: number, salt: Uint8Array, nonce: Uint8Array): Uint8Array {
  if (salt.length !== 16) throw new VaultError("input", "Salt must be 16 bytes.");
  if (nonce.length !== 12) throw new VaultError("input", "Nonce must be 12 bytes.");
  const h = new Uint8Array(HEADER_SIZE);
  h.set(MAGIC, 0);
  h[4] = VERSION;
  h[5] = KDF_PBKDF2_SHA256;
  h.set(u32(iterations), 6);
  h.set(u32(chunkSize), 10);
  h.set(salt, 14);
  h.set(nonce, 30);
  return h;
}

/** True when the bytes start with the KTPV magic. */
export function isVault(bytes: Uint8Array): boolean {
  return bytes.length >= 4 && MAGIC.every((b, i) => bytes[i] === b);
}

export function parseHeader(bytes: Uint8Array): VaultHeader {
  if (!isVault(bytes)) {
    throw new VaultError("not-vault", "This wasn't encrypted with KissThePDF's Encrypt File or Encrypt Text tool (the KTPV signature is missing).");
  }
  if (bytes.length < HEADER_SIZE) throw new VaultError("truncated", "The encrypted data is cut off: the header is incomplete.");
  const view = new DataView(bytes.buffer, bytes.byteOffset, HEADER_SIZE);
  const version = bytes[4];
  const kdf = bytes[5];
  if (version !== VERSION) throw new VaultError("unsupported", `This file uses format version ${version}; this tool reads version ${VERSION}.`);
  if (kdf !== KDF_PBKDF2_SHA256) throw new VaultError("unsupported", `Unknown key-derivation method (${kdf}).`);
  const iterations = view.getUint32(6);
  const chunkSize = view.getUint32(10);
  if (iterations < 1 || iterations > MAX_ITERATIONS) throw new VaultError("corrupt", "The header's iteration count is out of range; the file is damaged.");
  if (chunkSize < 1 || chunkSize > MAX_CHUNK_SIZE) throw new VaultError("corrupt", "The header's chunk size is out of range; the file is damaged.");
  return {
    version,
    kdf,
    iterations,
    chunkSize,
    salt: bytes.slice(14, 30),
    nonce: bytes.slice(30, 42),
    raw: bytes.slice(0, HEADER_SIZE),
  };
}

export async function deriveKey(password: string, salt: Uint8Array, iterations: number): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey("raw", utf8(password.normalize("NFC")) as BufferSource, "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt: salt as BufferSource, iterations },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

export function chunkNonce(base: Uint8Array, index: number): Uint8Array {
  const n = base.slice();
  const c = u32(index);
  for (let i = 0; i < 4; i++) n[8 + i] ^= c[i];
  return n;
}

type Kind = "M" | "D" | "F";
const aad = (header: Uint8Array, index: number, kind: Kind) => concatBytes(header, u32(index), utf8(kind));

async function seal(key: CryptoKey, header: Uint8Array, nonce: Uint8Array, index: number, kind: Kind, data: Uint8Array) {
  const ct = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: chunkNonce(nonce, index) as BufferSource, additionalData: aad(header, index, kind) as BufferSource, tagLength: 128 },
    key,
    data as BufferSource
  );
  return new Uint8Array(ct);
}

async function open(key: CryptoKey, header: Uint8Array, nonce: Uint8Array, index: number, kind: Kind, data: Uint8Array) {
  try {
    const pt = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: chunkNonce(nonce, index) as BufferSource, additionalData: aad(header, index, kind) as BufferSource, tagLength: 128 },
      key,
      data as BufferSource
    );
    return new Uint8Array(pt);
  } catch {
    throw new VaultError("auth", AUTH_MESSAGE);
  }
}

const checkAbort = (signal?: AbortSignal) => {
  if (signal?.aborted) throw new VaultError("aborted", "Cancelled.");
};

const readSlice = async (blob: Blob, start: number, end: number) => new Uint8Array(await blob.slice(start, end).arrayBuffer());

/** Number of data chunks for `size` plaintext bytes (always at least one). */
export function chunkCount(size: number, chunkSize: number): number {
  return Math.max(1, Math.ceil(size / chunkSize));
}

/** Exact size of the encrypted output, for a progress estimate or a size check. */
export function encryptedSize(size: number, metaLength: number, chunkSize: number): number {
  return HEADER_SIZE + 4 + metaLength + TAG_SIZE + size + chunkCount(size, chunkSize) * TAG_SIZE;
}

/**
 * Encrypt a Blob/File. Reads and encrypts one chunk at a time, so memory use
 * is about the size of the output plus one chunk. Returns the encrypted Blob.
 */
export async function encryptBlob(source: Blob, password: string, meta: Omit<FileMeta, "size">, opts: EncryptOptions = {}): Promise<Blob> {
  if (!password) throw new VaultError("input", "Enter a password.");
  const iterations = opts.iterations ?? DEFAULT_ITERATIONS;
  const chunkSize = opts.chunkSize ?? DEFAULT_CHUNK_SIZE;
  const salt = opts.salt ?? crypto.getRandomValues(new Uint8Array(16));
  const nonce = opts.nonce ?? crypto.getRandomValues(new Uint8Array(12));
  const size = source.size;
  const n = chunkCount(size, chunkSize);
  if (n >= 2 ** 32 - 1) throw new VaultError("input", "This file is too large for one encrypted container.");
  const header = buildHeader(iterations, chunkSize, salt, nonce);
  checkAbort(opts.signal);
  const key = await deriveKey(password, salt, iterations);

  const metaJson: FileMeta = { ...meta, size };
  const metaCt = await seal(key, header, nonce, 0, "M", utf8(JSON.stringify(metaJson)));
  const parts: BlobPart[] = [header as BlobPart, u32(metaCt.length) as BlobPart, metaCt as BlobPart];
  opts.onProgress?.(0, size);
  for (let i = 0; i < n; i++) {
    checkAbort(opts.signal);
    const start = i * chunkSize;
    const plain = await readSlice(source, start, Math.min(size, start + chunkSize));
    parts.push((await seal(key, header, nonce, i + 1, i === n - 1 ? "F" : "D", plain)) as BlobPart);
    opts.onProgress?.(Math.min(size, start + chunkSize), size);
  }
  return new Blob(parts, { type: "application/octet-stream" });
}

export interface DecryptResult {
  blob: Blob;
  meta: FileMeta;
  header: VaultHeader;
}

/** Decrypt a KTPV Blob/File chunk by chunk, verifying every chunk and the declared size. */
export async function decryptBlob(source: Blob, password: string, opts: DecryptOptions = {}): Promise<DecryptResult> {
  if (!password) throw new VaultError("input", "Enter the password.");
  const head = await readSlice(source, 0, HEADER_SIZE + 4);
  const header = parseHeader(head);
  if (head.length < HEADER_SIZE + 4) throw new VaultError("truncated", "The encrypted data is cut off right after the header.");
  const metaLen = new DataView(head.buffer, head.byteOffset + HEADER_SIZE, 4).getUint32(0);
  if (metaLen < TAG_SIZE || metaLen > MAX_META) throw new VaultError("corrupt", "The file's metadata block is damaged.");
  let pos = HEADER_SIZE + 4;
  if (source.size < pos + metaLen + TAG_SIZE) throw new VaultError("truncated", "The encrypted data is cut off: it ends before the first data chunk.");
  checkAbort(opts.signal);
  const key = await deriveKey(password, header.salt, header.iterations);
  const metaBytes = await open(key, header.raw, header.nonce, 0, "M", await readSlice(source, pos, pos + metaLen));
  pos += metaLen;
  let meta: FileMeta;
  try {
    meta = JSON.parse(new TextDecoder().decode(metaBytes)) as FileMeta;
    if (typeof meta.size !== "number" || meta.size < 0) throw new Error();
  } catch {
    throw new VaultError("corrupt", "The decrypted metadata is unreadable.");
  }

  const dataStart = pos;
  const total = source.size - dataStart;
  const step = header.chunkSize + TAG_SIZE;
  const parts: BlobPart[] = [];
  let written = 0;
  let index = 1;
  opts.onProgress?.(0, total);
  while (pos < source.size) {
    checkAbort(opts.signal);
    const end = Math.min(source.size, pos + step);
    const final = end === source.size;
    const ct = await readSlice(source, pos, end);
    if (ct.length < TAG_SIZE) throw new VaultError("truncated", "The last chunk is incomplete: the file was cut off.");
    // A full-size chunk that happens to end the file must carry the final flag; if it
    // was encrypted as "D", the file was cut at a chunk boundary and this fails.
    const plain = await open(key, header.raw, header.nonce, index, final ? "F" : "D", ct);
    parts.push(plain as BlobPart);
    written += plain.length;
    pos = end;
    index++;
    opts.onProgress?.(pos - dataStart, total);
  }
  if (index === 1) throw new VaultError("truncated", "The file contains no data chunks: it was cut off.");
  if (written !== meta.size) throw new VaultError("corrupt", `The decrypted size (${written} bytes) doesn't match the recorded size (${meta.size} bytes).`);
  return { blob: new Blob(parts, { type: meta.type || "application/octet-stream" }), meta, header };
}

/** Encrypt text → Base64 of a KTPV container (same scheme as files). */
export async function encryptText(text: string, password: string, opts: EncryptOptions = {}): Promise<string> {
  const blob = await encryptBlob(new Blob([utf8(text) as BlobPart]), password, { text: true }, opts);
  return toBase64(new Uint8Array(await blob.arrayBuffer()));
}

/** Base64 of a KTPV container → text. Accepts line breaks and URL-safe Base64. */
export async function decryptText(armored: string, password: string, opts: DecryptOptions = {}): Promise<{ text: string; header: VaultHeader }> {
  const trimmed = armored.trim();
  if (!trimmed) throw new VaultError("input", "Paste the encrypted text first.");
  let bytes: Uint8Array;
  try {
    bytes = fromBase64(trimmed);
  } catch {
    throw new VaultError("not-vault", "That isn't Base64. Paste the whole encrypted block exactly as Encrypt Text produced it.");
  }
  const { blob, header } = await decryptBlob(new Blob([bytes as BlobPart]), password, opts);
  const out = new Uint8Array(await blob.arrayBuffer());
  try {
    return { text: new TextDecoder("utf-8", { fatal: true }).decode(out), header };
  } catch {
    throw new VaultError("corrupt", "This decrypted to binary data, not text. It was probably an encrypted file: use Decrypt File instead.");
  }
}

/** Name for the encrypted file: the original name + ".ktpv", or a neutral name when hiding it. */
export function encryptedFileName(name: string, hideName: boolean): string {
  return hideName ? "encrypted.ktpv" : `${name}.ktpv`;
}

/** A safe file name to save the decrypted file as (strips any path a crafted file might carry). */
export function safeOutputName(meta: FileMeta, fallbackFrom: string): string {
  const raw = (meta.name ?? "").split(/[\\/]/).pop()?.replace(/[\u0000-\u001f<>:"|?*]/g, "_").trim() ?? "";
  if (raw && raw !== "." && raw !== "..") return raw;
  const base = fallbackFrom.replace(/\.ktpv$/i, "");
  return base && base !== fallbackFrom ? base : `${fallbackFrom}.decrypted`;
}
