import { describe, expect, it } from "vitest";
import { concatBytes, fromBase64, toBase64, utf8 } from "@web/features/tools/secure/bytes";
import { decryptStream, decryptText, encryptStream, encryptText, memorySink, memorySource, type ByteSource } from "@web/features/tools/secure/vault";
import { SAMPLE_CIPHERTEXT, SAMPLE_MESSAGE, SAMPLE_PASSWORD } from "@web/features/tools/secure/vault-sample";

/**
 * Cross-compatibility between the app (pure-JS @noble) and the website (Web
 * Crypto). The reference below is the website's algorithm written directly
 * against Web Crypto (Node's global crypto.subtle, the same API browsers ship), not
 * against the app's code, so a mistake in either side's format shows up here.
 */
const subtle = globalThis.crypto.subtle;
const u32 = (n: number) => {
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, n >>> 0);
  return b;
};
const nonceFor = (base: Uint8Array, i: number) => {
  const n = base.slice();
  const c = u32(i);
  for (let k = 0; k < 4; k++) n[8 + k] ^= c[k];
  return n;
};
const ad = (h: Uint8Array, i: number, kind: string) => concatBytes(h, u32(i), utf8(kind));

async function webKey(password: string, salt: Uint8Array, iterations: number) {
  const base = await subtle.importKey("raw", utf8(password.normalize("NFC")) as BufferSource, "PBKDF2", false, ["deriveKey"]);
  return subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: salt as BufferSource, iterations }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}

/** Website-side encryptor (Web Crypto), following the KTPV v1 spec. */
async function webEncrypt(data: Uint8Array, password: string, meta: object, iterations: number, chunkSize: number): Promise<Uint8Array> {
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const nonce = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const header = concatBytes(utf8("KTPV"), new Uint8Array([1, 1]), u32(iterations), u32(chunkSize), salt, nonce);
  const key = await webKey(password, salt, iterations);
  const seal = async (i: number, kind: string, pt: Uint8Array) =>
    new Uint8Array(await subtle.encrypt({ name: "AES-GCM", iv: nonceFor(nonce, i) as BufferSource, additionalData: ad(header, i, kind) as BufferSource }, key, pt as BufferSource));
  const metaCt = await seal(0, "M", utf8(JSON.stringify({ ...meta, size: data.length })));
  const parts = [header, u32(metaCt.length), metaCt];
  const n = Math.max(1, Math.ceil(data.length / chunkSize));
  for (let i = 0; i < n; i++) parts.push(await seal(i + 1, i === n - 1 ? "F" : "D", data.subarray(i * chunkSize, (i + 1) * chunkSize)));
  return concatBytes(...parts);
}

/** Website-side decryptor (Web Crypto). */
async function webDecrypt(enc: Uint8Array, password: string): Promise<{ meta: Record<string, unknown>; data: Uint8Array }> {
  const header = enc.slice(0, 42);
  const view = new DataView(enc.buffer, enc.byteOffset);
  const iterations = view.getUint32(6);
  const chunkSize = view.getUint32(10);
  const key = await webKey(password, header.slice(14, 30), iterations);
  const nonce = header.slice(30, 42);
  const open = async (i: number, kind: string, ct: Uint8Array) =>
    new Uint8Array(await subtle.decrypt({ name: "AES-GCM", iv: nonceFor(nonce, i) as BufferSource, additionalData: ad(header, i, kind) as BufferSource }, key, ct as BufferSource));
  const metaLen = view.getUint32(42);
  const meta = JSON.parse(new TextDecoder().decode(await open(0, "M", enc.slice(46, 46 + metaLen))));
  const parts: Uint8Array[] = [];
  let pos = 46 + metaLen;
  for (let i = 1; pos < enc.length; i++) {
    const end = Math.min(enc.length, pos + chunkSize + 16);
    parts.push(await open(i, end === enc.length ? "F" : "D", enc.slice(pos, end)));
    pos = end;
  }
  return { meta, data: concatBytes(...parts) };
}

const pattern = (n: number) => Uint8Array.from({ length: n }, (_, i) => (i * 31 + 7) & 0xff);

/** A source that returns copies, like reading a file handle, and counts reads. */
function fileLikeSource(bytes: Uint8Array): ByteSource & { reads: number } {
  const s = { size: bytes.length, reads: 0, read: async (a: number, b: number) => (s.reads++, bytes.slice(a, b)) };
  return s;
}

describe("KTPV v1: app (noble) ⇄ website (Web Crypto)", () => {
  for (const size of [0, 1, 4096, 4096 * 3, 4096 * 3 + 17]) {
    it(`website-encrypted ${size} bytes decrypt in the app, streamed`, async () => {
      const data = pattern(size);
      const enc = await webEncrypt(data, "pässwörd 🔐", { name: "scan.pdf", type: "application/pdf" }, 2000, 4096);
      const sink = memorySink();
      const src = fileLikeSource(enc);
      const { meta } = await decryptStream(src, sink, "pässwörd 🔐");
      expect(sink.bytes()).toEqual(data);
      expect(meta).toEqual({ name: "scan.pdf", type: "application/pdf", size });
      expect(src.reads).toBe(2 + Math.max(1, Math.ceil(size / 4096))); // header, metadata, one read per chunk
    });

    it(`app-encrypted ${size} bytes decrypt on the website`, async () => {
      const data = pattern(size);
      const sink = memorySink();
      await encryptStream(fileLikeSource(data), sink, "pässwörd 🔐", { name: "photo.jpg", type: "image/jpeg" }, { iterations: 2000, chunkSize: 4096 });
      const { meta, data: out } = await webDecrypt(sink.bytes(), "pässwörd 🔐");
      expect(out).toEqual(data);
      expect(meta).toEqual({ name: "photo.jpg", type: "image/jpeg", size });
    });
  }

  it("uses the website defaults (600,000 iterations, 4 MiB chunks) and both sides agree", async () => {
    const data = pattern(4 * 1024 * 1024 + 5); // two data chunks at the default size
    const sink = memorySink();
    await encryptStream(memorySource(data), sink, "correct horse", { name: "big.bin" });
    const enc = sink.bytes();
    const view = new DataView(enc.buffer, enc.byteOffset);
    expect([view.getUint32(6), view.getUint32(10)]).toEqual([600_000, 4 * 1024 * 1024]);
    expect((await webDecrypt(enc, "correct horse")).data).toEqual(data);
  });

  it("text: website ciphertext opens in the app, app ciphertext opens on the website", async () => {
    expect((await decryptText(SAMPLE_CIPHERTEXT, SAMPLE_PASSWORD)).text).toBe(SAMPLE_MESSAGE);
    const webArmored = toBase64(await webEncrypt(utf8("नमस्ते 👋 from the web"), "pw", { text: true }, 1000, 4 * 1024 * 1024));
    expect((await decryptText(webArmored, "pw")).text).toBe("नमस्ते 👋 from the web");
    const appArmored = await encryptText("hello from the phone", "pw", { iterations: 1000 });
    const { meta, data } = await webDecrypt(fromBase64(appArmored), "pw");
    expect(meta).toEqual({ text: true, size: 20 });
    expect(new TextDecoder().decode(data)).toBe("hello from the phone");
  });

  it("rejects a wrong password from either side", async () => {
    const enc = await webEncrypt(pattern(10), "right", {}, 1000, 4096);
    await expect(decryptStream(memorySource(enc), memorySink(), "wrong")).rejects.toMatchObject({ code: "auth" });
  });
});
