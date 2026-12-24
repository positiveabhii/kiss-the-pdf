/**
 * HOTP (RFC 4226) and TOTP (RFC 6238) with Web Crypto HMAC, plus Base32
 * (RFC 4648 §6) and otpauth:// URIs (the Google Authenticator "Key URI" format).
 * Pure apart from crypto.subtle, which exists in browsers and Node ≥ 19.
 */

import { msg } from "@/i18n/msg";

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
  if (!clean) throw new Error(msg("The secret is empty."));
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
  const key = await crypto.subtle.importKey("raw", secret as BufferSource, { name: "HMAC", hash: algorithm }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, msg));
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

/** Parse an otpauth://totp/ URI. Throws a readable error for anything else. */
export function parseOtpauth(uri: string): OtpConfig {
  let url: URL;
  try {
    url = new URL(uri.trim());
  } catch {
    throw new Error(msg("That isn't a valid otpauth:// link."));
  }
  if (url.protocol !== "otpauth:") throw new Error(msg("The link must start with otpauth://."));
  const type = url.host.toLowerCase();
  if (type === "hotp") throw new Error(msg("This is a counter-based (HOTP) link. This tool makes time-based (TOTP) codes."));
  if (type !== "totp") throw new Error(`Unknown OTP type "${type}". Expected otpauth://totp/…`);
  const p = url.searchParams;
  const secretText = p.get("secret");
  if (!secretText) throw new Error(msg("The link has no secret= parameter."));
  const algParam = (p.get("algorithm") ?? "SHA1").toUpperCase().replace("-", "");
  const algorithm = ALGS[algParam];
  if (!algorithm) throw new Error(`Unsupported algorithm "${p.get("algorithm")}". Use SHA1, SHA256 or SHA512.`);
  const digits = p.has("digits") ? Number(p.get("digits")) : 6;
  if (![6, 7, 8].includes(digits)) throw new Error(msg("digits must be 6, 7 or 8."));
  const period = p.has("period") ? Number(p.get("period")) : 30;
  if (!Number.isInteger(period) || period < 1 || period > 3600) throw new Error(msg("period must be a whole number of seconds (usually 30)."));

  const label = decodeURIComponent(url.pathname.replace(/^\/+/, ""));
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
  const q = new URLSearchParams({ secret: base32Encode(c.secret) });
  if (issuer) q.set("issuer", issuer);
  q.set("algorithm", c.algorithm.replace("-", ""));
  q.set("digits", String(c.digits));
  q.set("period", String(c.period));
  return `otpauth://totp/${label}?${q.toString()}`;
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
