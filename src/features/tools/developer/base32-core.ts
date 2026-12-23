/** Base32 (RFC 4648 §6), Base32hex (§7) and Crockford Base32. Pure; tested in base32-core.test.ts. */
import { msg } from "@/i18n/msg";
import { UiError } from "./ui-error";

export type Base32Variant = "rfc4648" | "hex" | "crockford";

export const BASE32_ALPHABETS: Record<Base32Variant, string> = {
  rfc4648: "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567",
  hex: "0123456789ABCDEFGHIJKLMNOPQRSTUV",
  crockford: "0123456789ABCDEFGHJKMNPQRSTVWXYZ",
};

export function base32Encode(bytes: Uint8Array, variant: Base32Variant = "rfc4648", pad = true): string {
  const alphabet = BASE32_ALPHABETS[variant];
  let out = "";
  let buffer = 0;
  let bits = 0;
  for (const b of bytes) {
    buffer = (buffer << 8) | b;
    bits += 8;
    while (bits >= 5) {
      out += alphabet[(buffer >>> (bits - 5)) & 31];
      bits -= 5;
    }
    buffer &= (1 << bits) - 1;
  }
  if (bits > 0) out += alphabet[(buffer << (5 - bits)) & 31];
  if (pad && variant !== "crockford") while (out.length % 8) out += "=";
  return out;
}

export function base32Decode(input: string, variant: Base32Variant = "rfc4648"): Uint8Array {
  let s = input.replace(/\s+/g, "").toUpperCase();
  if (variant === "crockford") s = s.replace(/-/g, "").replace(/O/g, "0").replace(/[IL]/g, "1");
  const firstPad = s.indexOf("=");
  if (firstPad >= 0) {
    if (!/^=+$/.test(s.slice(firstPad))) throw new UiError(msg("Padding \"=\" can only appear at the end (found one at position {position})."), { position: String(firstPad + 1) });
    s = s.slice(0, firstPad);
  }
  const alphabet = BASE32_ALPHABETS[variant];
  const rem = s.length % 8;
  if (rem === 1 || rem === 3 || rem === 6)
    throw new UiError(msg("{count} Base32 characters can't be a whole number of bytes. The input looks truncated or has an extra character."), { count: String(s.length) });
  const out: number[] = [];
  let buffer = 0;
  let bits = 0;
  for (let i = 0; i < s.length; i++) {
    const v = alphabet.indexOf(s[i]);
    if (v < 0) {
      const vars = { char: s[i], position: String(i + 1), variant: variant === "rfc4648" ? "Base32" : variant === "hex" ? "Base32hex" : "Crockford Base32" };
      if (variant === "rfc4648" && /[0189]/.test(s[i]))
        throw new UiError(msg("\"{char}\" at position {position} is not a {variant} character. Standard Base32 has no 0, 1, 8 or 9: did you mean Base32hex or Crockford?"), vars);
      throw new UiError(msg("\"{char}\" at position {position} is not a {variant} character."), vars);
    }
    buffer = (buffer << 5) | v;
    bits += 5;
    if (bits >= 8) {
      out.push((buffer >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
    buffer &= (1 << bits) - 1;
  }
  return Uint8Array.from(out);
}

/** "48 65 6c" / "48656c" / "0x48,0x65" → bytes. */
export function hexToBytes(input: string): Uint8Array {
  const clean = input.replace(/0x/gi, "").replace(/[\s,:;-]+/g, "");
  if (!/^[0-9a-fA-F]*$/.test(clean)) throw new Error(msg("Hex input may only contain 0–9 and A–F (spaces, commas and 0x prefixes are fine)."));
  if (clean.length % 2) throw new Error(msg("Hex input has an odd number of digits; each byte needs two."));
  return Uint8Array.from(clean.match(/../g) ?? [], (h) => parseInt(h, 16));
}

export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(" ");
}

/** Strict UTF-8 decode; null when the bytes are not valid UTF-8. */
export function utf8OrNull(bytes: Uint8Array): string | null {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}
