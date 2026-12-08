// @mobile-adapted from kissthepdf-web/src/features/tools/secure/totp.ts (source sha256 af6a64e79284).
// Changes for React Native: HMAC comes from @noble/hashes (no Web Crypto in Hermes), and otpauth://
// links are parsed by hand because React Native's URL polyfill doesn't implement protocol/host/searchParams.
// Behaviour and error messages are the website's; totp.test.ts (RFC 4226 / RFC 6238 vectors) runs unchanged.
import { hmac } from "@noble/hashes/hmac.js";
import { sha1 } from "@noble/hashes/legacy.js";
import { sha256, sha512 } from "@noble/hashes/sha2.js";
/**
 * HOTP (RFC 4226) and TOTP (RFC 6238) with Web Crypto HMAC, plus Base32
 * (RFC 4648 §6) and otpauth:// URIs (the Google Authenticator "Key URI" format).
 */

export type OtpAlgorithm = "SHA-1" | "SHA-256" | "SHA-512";

export interface OtpConfig {
  /** Raw secret bytes. */
  secret: Uint8Array;
  algorithm: OtpAlgorithm;
  digits: number;
  period: number;
  issuer?: string;
  account?: string;
}

const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

/** Base32 → bytes. Tolerates spaces, hyphens, lowercase and "=" padding. */
export function base32Decode(input: string): Uint8Array {
  const clean = input.toUpperCase().replace(/[\s-]+/g, "").replace(/=+$/, "");
  if (!clean) throw new Error("The secret is empty.");
  const bad = clean.match(/[^A-Z2-7]/);
  if (bad) {
    const hint = /[018]/.test(bad[0]) ? " Base32 uses only A–Z and 2–7, so 0, 1 and 8 never appear (did you mean O, I or B?)." : " Base32 uses only the letters A–Z and the digits 2–7.";
    throw new Error(`"${bad[0]}" isn't a Base32 character.${hint}`);
  }
  const out: number[] = [];
  let buf = 0;
  let bits = 0;
  for (const ch of clean) {
    buf = ((buf << 5) | B32.indexOf(ch)) & 0xffff;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      out.push((buf >> bits) & 0xff);
    }
  }
  return new Uint8Array(out);
}

/** Bytes → Base32 without padding (what authenticator apps expect). */
export function base32Encode(bytes: Uint8Array): string {
  let out = "";
  let buf = 0;
  let bits = 0;
  for (const b of bytes) {
    buf = ((buf << 8) | b) & 0xffff;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      out += B32[(buf >> bits) & 31];
    }
  }
  if (bits > 0) out += B32[(buf << (5 - bits)) & 31];
  return out;
}

/** HOTP value for an 8-byte big-endian counter (RFC 4226 §5.3, dynamic truncation). */
export async function hotp(secret: Uint8Array, counter: number, algorithm: OtpAlgorithm = "SHA-1", digits = 6): Promise<string> {
  if (!Number.isSafeInteger(counter) || counter < 0) throw new RangeError("Counter must be a non-negative integer.");
  const msg = new Uint8Array(8);
  const view = new DataView(msg.buffer);
  view.setUint32(0, Math.floor(counter / 2 ** 32));
  view.setUint32(4, counter >>> 0);
  const hash = algorithm === "SHA-512" ? sha512 : algorithm === "SHA-256" ? sha256 : sha1;
  const mac = hmac(hash, secret, msg);
  const offset = mac[mac.length - 1] & 0x0f;
  const bin = ((mac[offset] & 0x7f) << 24) | (mac[offset + 1] << 16) | (mac[offset + 2] << 8) | mac[offset + 3];
  return String(bin % 10 ** digits).padStart(digits, "0");
}

/** The TOTP time step for a Unix time in seconds. */
export function timeStep(unixSeconds: number, period = 30): number {
  return Math.floor(unixSeconds / period);
}

/** TOTP value at `unixSeconds` (RFC 6238, T0 = 0). */
export function totp(secret: Uint8Array, unixSeconds: number, algorithm: OtpAlgorithm = "SHA-1", digits = 6, period = 30): Promise<string> {
  return hotp(secret, timeStep(unixSeconds, period), algorithm, digits);
}

const ALGS: Record<string, OtpAlgorithm> = { SHA1: "SHA-1", SHA256: "SHA-256", SHA512: "SHA-512" };

const safeDecode = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

/** application/x-www-form-urlencoded query → first value per key (what URLSearchParams.get gives). */
function queryParams(query: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const pair of query.split("&")) {
    if (!pair) continue;
    const eq = pair.indexOf("=");
    const k = safeDecode((eq < 0 ? pair : pair.slice(0, eq)).replace(/\+/g, " "));
    const v = eq < 0 ? "" : safeDecode(pair.slice(eq + 1).replace(/\+/g, " "));
    if (!out.has(k)) out.set(k, v);
  }
  return out;
}

const formEncode = (s: string) => encodeURIComponent(s).replace(/%20/g, "+");

/** Parse an otpauth://totp/ URI. Throws a readable error for anything else. */
export function parseOtpauth(uri: string): OtpConfig {
  const m = /^([a-z][a-z0-9+.-]*):\/\/([^/?#]*)([^?#]*)(?:\?([^#]*))?/i.exec(uri.trim());
  if (!m) {
    if (/^[a-z][a-z0-9+.-]*:/i.test(uri.trim()) && !/^otpauth:/i.test(uri.trim())) throw new Error("The link must start with otpauth://.");
    throw new Error("That isn't a valid otpauth:// link.");
  }
  if (m[1].toLowerCase() !== "otpauth") throw new Error("The link must start with otpauth://.");
  const type = m[2].toLowerCase();
  if (type === "hotp") throw new Error("This is a counter-based (HOTP) link. This tool makes time-based (TOTP) codes.");
  if (type !== "totp") throw new Error(`Unknown OTP type "${type}". Expected otpauth://totp/…`);
  const p = queryParams(m[4] ?? "");
  const secretText = p.get("secret");
  if (!secretText) throw new Error("The link has no secret= parameter.");
  const algParam = (p.get("algorithm") ?? "SHA1").toUpperCase().replace("-", "");
  const algorithm = ALGS[algParam];
  if (!algorithm) throw new Error(`Unsupported algorithm "${p.get("algorithm")}". Use SHA1, SHA256 or SHA512.`);
  const digits = p.has("digits") ? Number(p.get("digits")) : 6;
  if (![6, 7, 8].includes(digits)) throw new Error("digits must be 6, 7 or 8.");
  const period = p.has("period") ? Number(p.get("period")) : 30;
  if (!Number.isInteger(period) || period < 1 || period > 3600) throw new Error("period must be a whole number of seconds (usually 30).");

  const label = safeDecode(m[3].replace(/^\/+/, ""));
  const colon = label.indexOf(":");
  const labelIssuer = colon >= 0 ? label.slice(0, colon).trim() : undefined;
  const account = (colon >= 0 ? label.slice(colon + 1) : label).trim() || undefined;
  const issuer = p.get("issuer")?.trim() || labelIssuer || undefined;
  return { secret: base32Decode(secretText), algorithm, digits, period, issuer, account };
}

/** Build an otpauth://totp/ URI that authenticator apps can scan. */
export function buildOtpauth(c: OtpConfig): string {
  const issuer = c.issuer?.trim();
  const account = c.account?.trim() || "account";
  const label = issuer ? `${encodeURIComponent(issuer)}:${encodeURIComponent(account)}` : encodeURIComponent(account);
  const q: [string, string][] = [["secret", base32Encode(c.secret)]];
  if (issuer) q.push(["issuer", issuer]);
  q.push(["algorithm", c.algorithm.replace("-", "")], ["digits", String(c.digits)], ["period", String(c.period)]);
  return `otpauth://totp/${label}?${q.map(([k, v]) => `${k}=${formEncode(v)}`).join("&")}`;
}

/** Accepts either an otpauth:// URI or a bare Base32 secret. */
export function parseSecretInput(text: string): { secret: Uint8Array; fromUri?: OtpConfig } {
  const t = text.trim();
  if (/^otpauth:/i.test(t)) {
    const c = parseOtpauth(t);
    return { secret: c.secret, fromUri: c };
  }
  const secret = base32Decode(t);
  return { secret };
}
