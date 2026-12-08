// Copied from kissthepdf-web/src/features/tools/secure/vault.test.ts by scripts/sync-from-web.mjs (source sha256 5e3c0cbe1ad4).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { concatBytes, fromBase64, toHex, utf8 } from "./bytes";
import {
  HEADER_SIZE,
  TAG_SIZE,
  VaultError,
  chunkNonce,
  decryptBlob,
  decryptText,
  encryptBlob,
  encryptText,
  encryptedSize,
  parseHeader,
  safeOutputName,
} from "./vault";
import { SAMPLE_CIPHERTEXT, SAMPLE_MESSAGE, SAMPLE_PASSWORD } from "./vault-sample";

// Low iteration counts keep the tests fast; the real default (600,000) is used by the tools.
const FAST = { iterations: 1000 };
const bytesOf = async (b: Blob) => new Uint8Array(await b.arrayBuffer());
const fixed = (start: number, n: number) => Uint8Array.from({ length: n }, (_, i) => start + i);

async function expectCode(p: Promise<unknown>, code: string) {
  await expect(p).rejects.toBeInstanceOf(VaultError);
  await p.catch((e: VaultError) => expect(e.code).toBe(code));
}

describe("vault format", () => {
  it("round-trips a file with its name, type and size", async () => {
    const data = utf8("Quarterly numbers: ₹1,00,000 and 🎉");
    const enc = await encryptBlob(new Blob([data as BlobPart]), "pässwörd", { name: "report.txt", type: "text/plain" }, FAST);
    const { blob, meta, header } = await decryptBlob(enc, "pässwörd");
    expect(await bytesOf(blob)).toEqual(data);
    expect(meta).toEqual({ name: "report.txt", type: "text/plain", size: data.length });
    expect(header.iterations).toBe(1000);
  });

  it("round-trips an empty file", async () => {
    const enc = await encryptBlob(new Blob([]), "pw", { name: "empty.bin" }, FAST);
    const { blob, meta } = await decryptBlob(enc, "pw");
    expect(blob.size).toBe(0);
    expect(meta.size).toBe(0);
  });

  it("round-trips many chunks, including an exact multiple of the chunk size", async () => {
    for (const size of [64, 65, 100]) {
      const data = fixed(0, size);
      const enc = await encryptBlob(new Blob([data as BlobPart]), "pw", { name: "x" }, { ...FAST, chunkSize: 16 });
      const metaLen = new DataView(await enc.slice(HEADER_SIZE, HEADER_SIZE + 4).arrayBuffer()).getUint32(0);
      expect(enc.size).toBe(encryptedSize(size, metaLen - TAG_SIZE, 16));
      const progress: number[] = [];
      const { blob } = await decryptBlob(enc, "pw", { onProgress: (d) => progress.push(d) });
      expect(await bytesOf(blob)).toEqual(data);
      expect(progress.at(-1)).toBe(enc.size - HEADER_SIZE - 4 - metaLen);
    }
  });

  it("normalises the password (NFC), so é typed either way works", async () => {
    const enc = await encryptBlob(new Blob([utf8("hi") as BlobPart]), "café", {}, FAST);
    const { blob } = await decryptBlob(enc, "café");
    expect(new TextDecoder().decode(await bytesOf(blob))).toBe("hi");
  });

  it("uses a fresh salt and nonce every time", async () => {
    const a = await bytesOf(await encryptBlob(new Blob([utf8("same") as BlobPart]), "pw", {}, FAST));
    const b = await bytesOf(await encryptBlob(new Blob([utf8("same") as BlobPart]), "pw", {}, FAST));
    expect(toHex(a.slice(14, 42))).not.toBe(toHex(b.slice(14, 42)));
    expect(toHex(a)).not.toBe(toHex(b));
  });

  it("rejects a wrong password", async () => {
    const enc = await encryptBlob(new Blob([utf8("secret") as BlobPart]), "right", {}, FAST);
    await expectCode(decryptBlob(enc, "wrong"), "auth");
  });

  it("detects a flipped byte anywhere: header, metadata or data", async () => {
    const enc = await bytesOf(await encryptBlob(new Blob([fixed(0, 50) as BlobPart]), "pw", { name: "a" }, { ...FAST, chunkSize: 16 }));
    for (const at of [7, 20, 35, HEADER_SIZE + 10, enc.length - 30, enc.length - 1]) {
      const bad = enc.slice();
      bad[at] ^= 1;
      await expect(decryptBlob(new Blob([bad as BlobPart]), "pw")).rejects.toBeInstanceOf(VaultError);
    }
  });

  it("detects truncation at a chunk boundary and mid-chunk", async () => {
    const enc = await bytesOf(await encryptBlob(new Blob([fixed(0, 64) as BlobPart]), "pw", {}, { ...FAST, chunkSize: 16 }));
    // Drop the whole last chunk: the new last chunk was sealed as "D", not "F".
    await expectCode(decryptBlob(new Blob([enc.slice(0, enc.length - (16 + TAG_SIZE)) as BlobPart]), "pw"), "auth");
    await expectCode(decryptBlob(new Blob([enc.slice(0, enc.length - 5) as BlobPart]), "pw"), "auth");
    // Extra bytes appended are rejected too.
    await expect(decryptBlob(new Blob([concatBytes(enc, fixed(0, 40)) as BlobPart]), "pw")).rejects.toBeInstanceOf(VaultError);
  });

  it("detects swapped chunks", async () => {
    const enc = await bytesOf(await encryptBlob(new Blob([fixed(0, 64) as BlobPart]), "pw", {}, { ...FAST, chunkSize: 16 }));
    const metaLen = new DataView(enc.buffer).getUint32(HEADER_SIZE);
    const start = HEADER_SIZE + 4 + metaLen;
    const step = 16 + TAG_SIZE;
    const swapped = concatBytes(enc.slice(0, start), enc.slice(start + step, start + 2 * step), enc.slice(start, start + step), enc.slice(start + 2 * step));
    await expectCode(decryptBlob(new Blob([swapped as BlobPart]), "pw"), "auth");
  });

  it("parses the header and refuses other files", async () => {
    const enc = await bytesOf(await encryptBlob(new Blob([]), "pw", {}, { iterations: 1234, chunkSize: 99, salt: fixed(0, 16), nonce: fixed(100, 12) }));
    const h = parseHeader(enc);
    expect(h).toMatchObject({ version: 1, kdf: 1, iterations: 1234, chunkSize: 99 });
    expect(toHex(h.salt)).toBe("000102030405060708090a0b0c0d0e0f");
    expect(toHex(h.nonce)).toBe("6465666768696a6b6c6d6e6f");
    expect(() => parseHeader(utf8("%PDF-1.7 hello"))).toThrow(/KTPV/);
    const v2 = enc.slice();
    v2[4] = 2;
    expect(() => parseHeader(v2)).toThrow(/version 2/);
    await expectCode(decryptBlob(new Blob([enc.slice(0, 20) as BlobPart]), "pw"), "truncated");
  });

  it("derives per-chunk nonces by XOR-ing the counter into the last 4 bytes", () => {
    const base = fixed(0, 12);
    expect(toHex(chunkNonce(base, 0))).toBe(toHex(base));
    expect(toHex(chunkNonce(base, 0x01020304))).toBe("0001020304050607090b090f");
  });

  it("matches a pinned known-answer vector and the documented layout", async () => {
    const opts = { iterations: 1000, chunkSize: 16, salt: fixed(0, 16), nonce: fixed(16, 12) };
    const enc = await bytesOf(await encryptBlob(new Blob([utf8("Hello, KTPV format!") as BlobPart]), "correct horse", { name: "hello.txt", type: "text/plain" }, opts));
    // Independent decryption following the comment in vault.ts, step by step.
    const base = await crypto.subtle.importKey("raw", utf8("correct horse") as BufferSource, "PBKDF2", false, ["deriveKey"]);
    const key = await crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: opts.salt as BufferSource, iterations: 1000 }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    const header = enc.slice(0, 42);
    expect(toHex(header)).toBe("4b54505601010000" + "03e8" + "00000010" + "000102030405060708090a0b0c0d0e0f" + "101112131415161718191a1b");
    const metaLen = new DataView(enc.buffer).getUint32(42);
    const dec = async (ct: Uint8Array, i: number, kind: string) => {
      const iv = opts.nonce.slice();
      iv[11] ^= i;
      const ad = concatBytes(header, new Uint8Array([0, 0, 0, i]), utf8(kind));
      return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: iv as BufferSource, additionalData: ad as BufferSource }, key, ct as BufferSource));
    };
    expect(JSON.parse(await dec(enc.slice(46, 46 + metaLen), 0, "M"))).toEqual({ name: "hello.txt", type: "text/plain", size: 19 });
    const d0 = 46 + metaLen;
    expect(await dec(enc.slice(d0, d0 + 32), 1, "D")).toBe("Hello, KTPV form");
    expect(await dec(enc.slice(d0 + 32), 2, "F")).toBe("at!");
    // Pinned: any change to the format changes this digest.
    const digest = toHex(new Uint8Array(await crypto.subtle.digest("SHA-256", enc as BufferSource)));
    expect(digest).toBe("129baeb9c7012b7f18fb7a688362d507d2eed559d1665c918e3271d056cc9af1");
  });
});

describe("text encryption", () => {
  it("round-trips text through Base64, tolerating line breaks", async () => {
    const msg = "Meet at 7 — नमस्ते 👋\nline two";
    const armored = await encryptText(msg, "hunter2", FAST);
    expect(armored.startsWith("S1RQV")).toBe(true); // "KTPV" in Base64
    const wrapped = armored.replace(/(.{20})/g, "$1\n");
    expect((await decryptText(wrapped, "hunter2")).text).toBe(msg);
    expect(fromBase64(armored).length).toBeGreaterThan(HEADER_SIZE);
  });

  it("decrypts the sample shipped with Decrypt Text (600,000 iterations)", async () => {
    const { text, header } = await decryptText(SAMPLE_CIPHERTEXT, SAMPLE_PASSWORD);
    expect(text).toBe(SAMPLE_MESSAGE);
    expect(header.iterations).toBe(600_000);
  });

  it("round-trips an empty message", async () => {
    expect((await decryptText(await encryptText("", "pw", FAST), "pw")).text).toBe("");
  });

  it("gives clear errors", async () => {
    await expectCode(decryptText("", "pw"), "input");
    await expectCode(decryptText("not base64 !!", "pw"), "not-vault");
    await expectCode(decryptText("aGVsbG8gd29ybGQ=", "pw"), "not-vault");
    await expectCode(decryptText(await encryptText("x", "a", FAST), "b"), "auth");
    await expectCode(encryptText("x", "", FAST), "input");
  });
});

describe("safeOutputName", () => {
  it("keeps the stored name but strips paths and control characters", () => {
    expect(safeOutputName({ name: "photo.jpg", size: 1 }, "x.ktpv")).toBe("photo.jpg");
    expect(safeOutputName({ name: "../../etc/passwd", size: 1 }, "x.ktpv")).toBe("passwd");
    expect(safeOutputName({ name: "a\u0000b?.txt", size: 1 }, "x.ktpv")).toBe("a_b_.txt");
    expect(safeOutputName({ size: 1 }, "notes.txt.ktpv")).toBe("notes.txt");
    expect(safeOutputName({ size: 1 }, "blob")).toBe("blob.decrypted");
  });
});
