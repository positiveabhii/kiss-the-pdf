import { md5 } from "js-md5";
import { msg } from "@/i18n/msg";
import { UiError } from "./ui-error";

/** Text hashing and HMAC: MD5 (js-md5) and SHA-1/256/384/512 (Web Crypto). */

export const HASH_ALGS = ["MD5", "SHA-1", "SHA-256", "SHA-384", "SHA-512"] as const;
export type HashAlg = (typeof HASH_ALGS)[number];

export type InputEncoding = "utf8" | "hex" | "base64";
export type OutputEncoding = "hex" | "HEX" | "base64" | "base64url";

const utf8 = new TextEncoder();

/** Bytes of `text` in the chosen input encoding. */
export function inputBytes(text: string, enc: InputEncoding, what: string = msg("The input")): Uint8Array {
  if (enc === "utf8") return utf8.encode(text);
  const s = text.replace(/\s+/g, "");
  if (enc === "hex") {
    const h = s.replace(/^0x/i, "");
    if (!/^[0-9a-f]*$/i.test(h)) throw new UiError(msg("{what} is not hex: only 0–9 and a–f are allowed."), { what });
    if (h.length % 2) throw new UiError(msg("{what} has an odd number of hex digits ({count}); each byte needs two."), { what, count: String(h.length) });
    return Uint8Array.from(h.match(/../g) ?? [], (b) => parseInt(b, 16));
  }
  if (!/^[A-Za-z0-9+/_-]*=*$/.test(s) || s.replace(/=+$/, "").length % 4 === 1) throw new UiError(msg("{what} is not valid Base64."), { what });
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/").replace(/=+$/, "");
  const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

export function encodeDigest(bytes: Uint8Array, enc: OutputEncoding): string {
  if (enc === "hex" || enc === "HEX") {
    const h = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    return enc === "HEX" ? h.toUpperCase() : h;
  }
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  const b64 = btoa(bin);
  return enc === "base64" ? b64 : b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function digest(alg: HashAlg, data: Uint8Array): Promise<Uint8Array> {
  if (alg === "MD5") return new Uint8Array(md5.arrayBuffer(data));
  return new Uint8Array(await crypto.subtle.digest(alg, data as BufferSource));
}

export async function hmac(alg: HashAlg, key: Uint8Array, data: Uint8Array): Promise<Uint8Array> {
  if (alg === "MD5") return new Uint8Array(md5.hmac.arrayBuffer(key, data));
  // HMAC zero-pads keys to the block size, so an empty key equals a single zero byte (Web Crypto rejects empty keys).
  const k = await crypto.subtle.importKey("raw", (key.length ? key : new Uint8Array(1)) as BufferSource, { name: "HMAC", hash: alg }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, data as BufferSource));
}

/** Normalises a pasted digest for comparison: hex is case-insensitive; Base64 variants are unified. */
export function normaliseDigest(s: string): string {
  const t = s.trim().replace(/\s+/g, "");
  if (/^[0-9a-f]+$/i.test(t)) return t.toLowerCase();
  return t.replace(/-/g, "+").replace(/_/g, "/").replace(/=+$/, "");
}

/** Does `expected` (hex or Base64, any case for hex) equal `digest` bytes? */
export function matchesExpected(bytes: Uint8Array, expected: string): boolean {
  const e = normaliseDigest(expected);
  if (!e) return false;
  return e === encodeDigest(bytes, "hex") || e === normaliseDigest(encodeDigest(bytes, "base64"));
}

export const DIGEST_BITS: Record<HashAlg, number> = { MD5: 128, "SHA-1": 160, "SHA-256": 256, "SHA-384": 384, "SHA-512": 512 };
