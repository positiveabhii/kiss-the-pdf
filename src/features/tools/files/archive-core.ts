import { msg } from "@/i18n/msg";

export type TarEntryInput = { name: string; data: Uint8Array; mode?: number; mtime?: number };
export type TarExtractedEntry = { name: string; size: number; mode: number; mtime: number; typeFlag: string; data: Uint8Array };

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function writeAscii(buf: Uint8Array, offset: number, length: number, value: string): void {
  const bytes = encoder.encode(value);
  buf.set(bytes.subarray(0, length), offset);
}

function writeOctal(buf: Uint8Array, offset: number, length: number, num: number): void {
  const str = Math.max(0, Math.floor(num)).toString(8).padStart(length - 1, "0") + "\0";
  writeAscii(buf, offset, length, str.slice(-(length)));
}

/** Builds a POSIX USTAR `.tar` archive entirely in memory. */
export function buildTarArchive(entries: TarEntryInput[]): Uint8Array {
  const chunks: Uint8Array[] = [];
  const defaultMtime = Math.floor(Date.now() / 1000);

  for (const entry of entries) {
    const cleanName = entry.name.replace(/^\/+/, "").slice(0, 99) || "file";
    const header = new Uint8Array(512);
    writeAscii(header, 0, 100, cleanName);
    writeOctal(header, 100, 8, entry.mode ?? 0o644);
    writeOctal(header, 108, 8, 0);
    writeOctal(header, 116, 8, 0);
    writeOctal(header, 124, 12, entry.data.length);
    writeOctal(header, 136, 12, entry.mtime ?? defaultMtime);
    for (let i = 148; i < 156; i++) header[i] = 32; // checksum placeholder spaces
    header[156] = 48; // '0' regular file
    writeAscii(header, 257, 6, "ustar\0");
    writeAscii(header, 263, 2, "00");

    let sum = 0;
    for (let i = 0; i < 512; i++) sum += header[i];
    const cksum = sum.toString(8).padStart(6, "0") + "\0 ";
    writeAscii(header, 148, 8, cksum);

    chunks.push(header);
    if (entry.data.length > 0) {
      chunks.push(entry.data);
      const rem = entry.data.length % 512;
      if (rem !== 0) chunks.push(new Uint8Array(512 - rem));
    }
  }

  chunks.push(new Uint8Array(1024)); // Two 512-byte zero blocks at EOF
  const totalLen = chunks.reduce((s, c) => s + c.length, 0);
  const out = new Uint8Array(totalLen);
  let pos = 0;
  for (const c of chunks) {
    out.set(c, pos);
    pos += c.length;
  }
  return out;
}

/** Parses a POSIX/GNU `.tar` byte buffer into entries. */
export function parseTarArchive(bytes: Uint8Array): TarExtractedEntry[] {
  const entries: TarExtractedEntry[] = [];
  let offset = 0;

  while (offset + 512 <= bytes.length) {
    const header = bytes.subarray(offset, offset + 512);
    let allZero = true;
    for (let i = 0; i < 512; i++) {
      if (header[i] !== 0) {
        allZero = false;
        break;
      }
    }
    if (allZero) break;

    const rawName = decoder.decode(header.subarray(0, 100)).split("\0")[0];
    const prefix = decoder.decode(header.subarray(345, 500)).split("\0")[0];
    const name = prefix ? `${prefix}/${rawName}` : rawName;
    const mode = parseInt(decoder.decode(header.subarray(100, 108)).split("\0")[0].trim() || "644", 8);
    const sizeStr = decoder.decode(header.subarray(124, 136)).split("\0")[0].trim();
    const size = parseInt(sizeStr || "0", 8);
    const mtimeStr = decoder.decode(header.subarray(136, 148)).split("\0")[0].trim();
    const mtime = parseInt(mtimeStr || "0", 8);
    const typeFlag = String.fromCharCode(header[156] || 48);

    offset += 512;
    if (!Number.isFinite(size) || size < 0 || offset + size > bytes.length) {
      throw new Error(msg("Invalid or truncated TAR archive entry."));
    }
    const data = bytes.slice(offset, offset + size);
    const blocks = Math.ceil(size / 512) * 512;
    offset += blocks;

    if (typeFlag === "0" || typeFlag === "\0") {
      entries.push({ name, size, mode, mtime, typeFlag: "0", data });
    }
  }
  return entries;
}

export type BinaryDiffSummary = {
  identical: boolean;
  sizeA: number;
  sizeB: number;
  commonLength: number;
  differingBytesInCommon: number;
  totalDifferingBytes: number;
  firstDiffOffset: number | null;
  similarityPct: number;
  sampleDiffs: { offset: number; byteA: number | null; byteB: number | null }[];
};

export function compareBinaryFiles(a: Uint8Array, b: Uint8Array, maxSamples = 64): BinaryDiffSummary {
  const commonLength = Math.min(a.length, b.length);
  const maxLen = Math.max(a.length, b.length);
  let differingBytesInCommon = 0;
  let firstDiffOffset: number | null = null;
  const sampleDiffs: { offset: number; byteA: number | null; byteB: number | null }[] = [];

  for (let i = 0; i < commonLength; i++) {
    if (a[i] !== b[i]) {
      if (firstDiffOffset === null) firstDiffOffset = i;
      differingBytesInCommon++;
      if (sampleDiffs.length < maxSamples) {
        sampleDiffs.push({ offset: i, byteA: a[i], byteB: b[i] });
      }
    }
  }

  if (a.length !== b.length && firstDiffOffset === null) {
    firstDiffOffset = commonLength;
  }

  const sizeDiff = Math.abs(a.length - b.length);
  if (sizeDiff > 0 && sampleDiffs.length < maxSamples) {
    const longer = a.length > b.length ? a : b;
    for (let i = commonLength; i < longer.length && sampleDiffs.length < maxSamples; i++) {
      sampleDiffs.push({
        offset: i,
        byteA: i < a.length ? a[i] : null,
        byteB: i < b.length ? b[i] : null,
      });
    }
  }

  const totalDifferingBytes = differingBytesInCommon + sizeDiff;
  const similarityPct = maxLen === 0 ? 100 : ((maxLen - totalDifferingBytes) / maxLen) * 100;

  return {
    identical: totalDifferingBytes === 0,
    sizeA: a.length,
    sizeB: b.length,
    commonLength,
    differingBytesInCommon,
    totalDifferingBytes,
    firstDiffOffset,
    similarityPct,
    sampleDiffs,
  };
}

export const FILE_SIZE_MULTIPLIERS: Record<string, number> = {
  B: 1,
  KB: 1000,
  MB: 1000 ** 2,
  GB: 1000 ** 3,
  TB: 1000 ** 4,
  KiB: 1024,
  MiB: 1024 ** 2,
  GiB: 1024 ** 3,
};

export const BANDWIDTH_BITS_PER_SEC: Record<string, number> = {
  kbps: 1000,
  Mbps: 1000 ** 2,
  Gbps: 1000 ** 3,
  MBps: 8 * 1000 ** 2,
  KBps: 8 * 1000,
};

export function downloadSeconds(fileBytes: number, speedBpsBits: number, overheadPct = 0): number {
  if (speedBpsBits <= 0) return Infinity;
  const effectiveBitsPerSec = speedBpsBits * Math.max(0.05, 1 - overheadPct / 100);
  return (fileBytes * 8) / effectiveBitsPerSec;
}

export function compressionStats(originalBytes: number, compressedBytes: number): {
  ratio: number;
  spaceSavedBytes: number;
  spaceSavedPct: number;
  pctOfOriginal: number;
  factorText: string;
} {
  const spaceSavedBytes = originalBytes - compressedBytes;
  const ratio = compressedBytes > 0 ? originalBytes / compressedBytes : 0;
  const spaceSavedPct = originalBytes > 0 ? (spaceSavedBytes / originalBytes) * 100 : 0;
  const pctOfOriginal = originalBytes > 0 ? (compressedBytes / originalBytes) * 100 : 0;
  return {
    ratio,
    spaceSavedBytes,
    spaceSavedPct,
    pctOfOriginal,
    factorText: ratio > 0 ? `${ratio.toFixed(2)} : 1` : "—",
  };
}
