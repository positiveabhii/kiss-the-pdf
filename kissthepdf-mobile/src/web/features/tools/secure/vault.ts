// @mobile-adapted from kissthepdf-web/src/features/tools/secure/vault.ts (source sha256 6a930c4f5d51).
// React Native has no Web Crypto, so PBKDF2 and AES-GCM come from @noble/hashes and @noble/ciphers
// (pure JS, audited). The byte format is unchanged: files and text encrypted here open on the website
// and the other way round. vault.test.ts (the website's own tests, unchanged) proves it, including the
// pinned known-answer digest and the 600,000-iteration sample. Files are read and written through a
// small source/sink interface so the app can stream them with expo-file-system; the Blob functions the
// website uses are kept on top of it (Node tests, and anywhere Blob.arrayBuffer exists).
/**
 * Password-based encryption for files and text (Encrypt File, Decrypt File,
 * Encrypt Text, Decrypt Text): AES-256-GCM with a key derived by
 * PBKDF2-HMAC-SHA-256.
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
 */

import { gcm } from "@noble/ciphers/aes.js";
import { pbkdf2Async } from "@noble/hashes/pbkdf2.js";
import { sha256 } from "@noble/hashes/sha2.js";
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

/** Phase reported while working: deriving the key (slow on phones), then the chunks. */
export type VaultPhase = "key" | "data";

export interface EncryptOptions {
  /** Overrides for tests and advanced use; defaults are random / 600k / 4 MiB. */
  iterations?: number;
  chunkSize?: number;
  salt?: Uint8Array;
  nonce?: Uint8Array;
  onProgress?: (done: number, total: number) => void;
  onPhase?: (phase: VaultPhase) => void;
  signal?: AbortSignal;
}

export interface DecryptOptions {
  onProgress?: (done: number, total: number) => void;
  onPhase?: (phase: VaultPhase) => void;
  signal?: AbortSignal;
}

/** Random-access input: an in-memory array, a Blob, or an expo-file-system file handle. */
export interface ByteSource {
  size: number;
  /** Bytes [start, end), clamped to the size. */
  read(start: number, end: number): Promise<Uint8Array>;
}

/** Sequential output. */
export interface ByteSink {
  write(bytes: Uint8Array): Promise<void> | void;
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

function nfc(s: string): string {
  try {
    return typeof s.normalize === "function" ? s.normalize("NFC") : s;
  } catch {
    return s;
  }
}

/** The 32-byte AES key: PBKDF2-HMAC-SHA-256(NFC(password), salt, iterations). */
export async function deriveKey(password: string, salt: Uint8Array, iterations: number): Promise<Uint8Array> {
  return pbkdf2Async(sha256, utf8(nfc(password)), salt, { c: iterations, dkLen: 32, asyncTick: 20 });
}

export function chunkNonce(base: Uint8Array, index: number): Uint8Array {
  const n = base.slice();
  const c = u32(index);
  for (let i = 0; i < 4; i++) n[8 + i] ^= c[i];
  return n;
}

type Kind = "M" | "D" | "F";
const aad = (header: Uint8Array, index: number, kind: Kind) => concatBytes(header, u32(index), utf8(kind));

/** Lets the UI repaint between chunks (pure-JS AES runs on the JS thread). */
const yieldToUi = () => new Promise<void>((r) => setTimeout(r, 0));

function seal(key: Uint8Array, header: Uint8Array, nonce: Uint8Array, index: number, kind: Kind, data: Uint8Array): Uint8Array {
  return gcm(key, chunkNonce(nonce, index), aad(header, index, kind)).encrypt(data);
}

function open(key: Uint8Array, header: Uint8Array, nonce: Uint8Array, index: number, kind: Kind, data: Uint8Array): Uint8Array {
  try {
    return gcm(key, chunkNonce(nonce, index), aad(header, index, kind)).decrypt(data);
  } catch {
    throw new VaultError("auth", AUTH_MESSAGE);
  }
}

const checkAbort = (signal?: AbortSignal) => {
  if (signal?.aborted) throw new VaultError("aborted", "Cancelled.");
};

/** Number of data chunks for `size` plaintext bytes (always at least one). */
export function chunkCount(size: number, chunkSize: number): number {
  return Math.max(1, Math.ceil(size / chunkSize));
}

/** Exact size of the encrypted output, for a progress estimate or a size check. */
export function encryptedSize(size: number, metaLength: number, chunkSize: number): number {
  return HEADER_SIZE + 4 + metaLength + TAG_SIZE + size + chunkCount(size, chunkSize) * TAG_SIZE;
}

/** A ByteSource over bytes in memory. */
export function memorySource(bytes: Uint8Array): ByteSource {
  return { size: bytes.length, read: async (s, e) => bytes.subarray(Math.min(s, bytes.length), Math.min(e, bytes.length)) };
}

/** A ByteSink that collects into memory; `bytes()` joins the parts. */
export function memorySink(): ByteSink & { bytes: () => Uint8Array } {
  const parts: Uint8Array[] = [];
  return { write: (b) => void parts.push(b), bytes: () => concatBytes(...parts) };
}

/**
 * Encrypt `source` into `sink`, one chunk at a time, so memory use is about
 * one chunk whatever the file size.
 */
export async function encryptStream(source: ByteSource, sink: ByteSink, password: string, meta: Omit<FileMeta, "size">, opts: EncryptOptions = {}): Promise<void> {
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
  opts.onPhase?.("key");
  const key = await deriveKey(password, salt, iterations);
  checkAbort(opts.signal);
  opts.onPhase?.("data");

  const metaJson: FileMeta = { ...meta, size };
  const metaCt = seal(key, header, nonce, 0, "M", utf8(JSON.stringify(metaJson)));
  await sink.write(concatBytes(header, u32(metaCt.length), metaCt));
  opts.onProgress?.(0, size);
  for (let i = 0; i < n; i++) {
    checkAbort(opts.signal);
    const start = i * chunkSize;
    const end = Math.min(size, start + chunkSize);
    const plain = await source.read(start, end);
    if (plain.length !== end - start) throw new VaultError("input", "The file changed or couldn't be read completely while encrypting.");
    await sink.write(seal(key, header, nonce, i + 1, i === n - 1 ? "F" : "D", plain));
    opts.onProgress?.(end, size);
    if (n > 1) await yieldToUi();
  }
}

export interface StreamDecryptResult {
  meta: FileMeta;
  header: VaultHeader;
}

/**
 * Decrypt a KTPV `source` into `sink`, verifying every chunk and the declared
 * size. Plaintext is written as each chunk authenticates; if this throws, the
 * caller must discard whatever the sink received.
 */
export async function decryptStream(source: ByteSource, sink: ByteSink, password: string, opts: DecryptOptions = {}): Promise<StreamDecryptResult> {
  if (!password) throw new VaultError("input", "Enter the password.");
  const head = await source.read(0, HEADER_SIZE + 4);
  const header = parseHeader(head);
  if (head.length < HEADER_SIZE + 4) throw new VaultError("truncated", "The encrypted data is cut off right after the header.");
  const metaLen = new DataView(head.buffer, head.byteOffset + HEADER_SIZE, 4).getUint32(0);
  if (metaLen < TAG_SIZE || metaLen > MAX_META) throw new VaultError("corrupt", "The file's metadata block is damaged.");
  let pos = HEADER_SIZE + 4;
  if (source.size < pos + metaLen + TAG_SIZE) throw new VaultError("truncated", "The encrypted data is cut off: it ends before the first data chunk.");
  checkAbort(opts.signal);
  opts.onPhase?.("key");
  const key = await deriveKey(password, header.salt, header.iterations);
  checkAbort(opts.signal);
  opts.onPhase?.("data");
  const metaBytes = open(key, header.raw, header.nonce, 0, "M", await source.read(pos, pos + metaLen));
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
  let written = 0;
  let index = 1;
  opts.onProgress?.(0, total);
  while (pos < source.size) {
    checkAbort(opts.signal);
    const end = Math.min(source.size, pos + step);
    const final = end === source.size;
    const ct = await source.read(pos, end);
    if (ct.length < TAG_SIZE) throw new VaultError("truncated", "The last chunk is incomplete: the file was cut off.");
    // A full-size chunk that happens to end the file must carry the final flag; if it
    // was encrypted as "D", the file was cut at a chunk boundary and this fails.
    const plain = open(key, header.raw, header.nonce, index, final ? "F" : "D", ct);
    await sink.write(plain);
    written += plain.length;
    pos = end;
    index++;
    opts.onProgress?.(pos - dataStart, total);
    if (!final) await yieldToUi();
  }
  if (index === 1) throw new VaultError("truncated", "The file contains no data chunks: it was cut off.");
  if (written !== meta.size) throw new VaultError("corrupt", `The decrypted size (${written} bytes) doesn't match the recorded size (${meta.size} bytes).`);
  return { meta, header };
}

/* ---------------------------------------------------------------- Blob API (as on the website) */

const blobSource = (blob: Blob): ByteSource => ({ size: blob.size, read: async (s, e) => new Uint8Array(await blob.slice(s, e).arrayBuffer()) });

/** Encrypt a Blob (where Blob.arrayBuffer exists: Node, browsers). */
export async function encryptBlob(source: Blob, password: string, meta: Omit<FileMeta, "size">, opts: EncryptOptions = {}): Promise<Blob> {
  const parts: Uint8Array[] = [];
  await encryptStream(blobSource(source), { write: (b) => void parts.push(b) }, password, meta, opts);
  return new Blob(parts as BlobPart[], { type: "application/octet-stream" });
}

export interface DecryptResult {
  blob: Blob;
  meta: FileMeta;
  header: VaultHeader;
}

/** Decrypt a KTPV Blob (where Blob.arrayBuffer exists: Node, browsers). */
export async function decryptBlob(source: Blob, password: string, opts: DecryptOptions = {}): Promise<DecryptResult> {
  const parts: Uint8Array[] = [];
  const { meta, header } = await decryptStream(blobSource(source), { write: (b) => void parts.push(b) }, password, opts);
  return { blob: new Blob(parts as BlobPart[], { type: meta.type || "application/octet-stream" }), meta, header };
}

/* ---------------------------------------------------------------- text */

/** Encrypt text → Base64 of a KTPV container (same scheme as files). */
export async function encryptText(text: string, password: string, opts: EncryptOptions = {}): Promise<string> {
  const sink = memorySink();
  await encryptStream(memorySource(utf8(text)), sink, password, { text: true }, opts);
  return toBase64(sink.bytes());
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
  const sink = memorySink();
  const { header } = await decryptStream(memorySource(bytes), sink, password, opts);
  try {
    return { text: new TextDecoder("utf-8", { fatal: true }).decode(sink.bytes()), header };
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
  // eslint-disable-next-line no-control-regex
  const raw = (meta.name ?? "").split(/[\\/]/).pop()?.replace(/[\u0000-\u001f<>:"|?*]/g, "_").trim() ?? "";
  if (raw && raw !== "." && raw !== "..") return raw;
  const base = fallbackFrom.replace(/\.ktpv$/i, "");
  return base && base !== fallbackFrom ? base : `${fallbackFrom}.decrypted`;
}
