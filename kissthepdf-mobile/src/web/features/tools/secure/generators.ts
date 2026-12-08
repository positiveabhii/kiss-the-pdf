// Copied from kissthepdf-web/src/features/tools/secure/generators.ts by scripts/sync-from-web.mjs (source sha256 ffb027341207).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Pure logic for the random generators (passphrase, random string, secret key,
 * PIN). All randomness comes from random.ts (Web Crypto, unbiased). Entropy
 * figures are exact for the way each value is generated, not estimates from
 * the output.
 */
import { toBase64, toBase64Url, toHex } from "./bytes";
import { randomInt, randomFrom } from "./random";

/* ------------------------------------------------------------------ */
/* Passphrases                                                         */
/* ------------------------------------------------------------------ */

export type Capitalisation = "lower" | "title" | "upper" | "random";

export type PassphraseOptions = {
  words: number;
  separator: string;
  capitalisation: Capitalisation;
  /** Append one random digit to one randomly chosen word. */
  addNumber: boolean;
  /** Append one random symbol to one randomly chosen word. */
  addSymbol: boolean;
};

export const PASSPHRASE_SYMBOLS = "!#$%&*+-=?@^_~";

function capitalise(word: string, mode: Capitalisation): string {
  switch (mode) {
    case "upper":
      return word.toUpperCase();
    case "title":
      return word.charAt(0).toUpperCase() + word.slice(1);
    case "random":
      // One fair coin flip per word: all lower case or all upper case.
      return randomInt(2) ? word.toUpperCase() : word;
    default:
      return word;
  }
}

export function makePassphrase(list: readonly string[], o: PassphraseOptions): string {
  if (list.length < 2) throw new Error("The word list is empty.");
  if (!Number.isInteger(o.words) || o.words < 1) throw new Error("Choose at least one word.");
  const words = Array.from({ length: o.words }, () => capitalise(list[randomInt(list.length)], o.capitalisation));
  if (o.addNumber) {
    const i = randomInt(words.length);
    words[i] += String(randomInt(10));
  }
  if (o.addSymbol) {
    const i = randomInt(words.length);
    words[i] += PASSPHRASE_SYMBOLS[randomInt(PASSPHRASE_SYMBOLS.length)];
  }
  return words.join(o.separator);
}

/**
 * Bits of entropy of a passphrase made by makePassphrase, assuming the
 * attacker knows the word list and every option (Kerckhoffs's principle).
 */
export function passphraseEntropy(listSize: number, o: PassphraseOptions): number {
  let bits = o.words * Math.log2(listSize);
  if (o.capitalisation === "random") bits += o.words;
  if (o.addNumber) bits += Math.log2(10 * o.words);
  if (o.addSymbol) bits += Math.log2(PASSPHRASE_SYMBOLS.length * o.words);
  return bits;
}

/* ------------------------------------------------------------------ */
/* Random strings                                                      */
/* ------------------------------------------------------------------ */

export const CHARSETS = {
  alphanumeric: { label: "Letters + digits", chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789" },
  lowerDigits: { label: "a–z + 0–9", chars: "abcdefghijklmnopqrstuvwxyz0123456789" },
  letters: { label: "Letters only", chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz" },
  upper: { label: "A–Z", chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ" },
  lower: { label: "a–z", chars: "abcdefghijklmnopqrstuvwxyz" },
  digits: { label: "Digits", chars: "0123456789" },
  hex: { label: "Hex (0–9 a–f)", chars: "0123456789abcdef" },
  urlSafe: { label: "URL-safe (A–Z a–z 0–9 - _)", chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_" },
  base58: { label: "Base58 (no 0 O I l)", chars: "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz" },
  base32: { label: "Base32 (RFC 4648)", chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567" },
  crockford: { label: "Crockford Base32", chars: "0123456789ABCDEFGHJKMNPQRSTVWXYZ" },
  printable: { label: "All printable ASCII", chars: "!\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~" },
  custom: { label: "Custom", chars: "" },
} as const;

export type CharsetId = keyof typeof CHARSETS;

/** The distinct characters (by code point, emoji-safe) of a custom alphabet, in first-seen order. */
export function uniqueChars(s: string): string[] {
  return Array.from(new Set(Array.from(s.normalize("NFC"))));
}

export function resolveAlphabet(id: CharsetId, custom: string): string[] {
  const chars = id === "custom" ? uniqueChars(custom) : Array.from(CHARSETS[id].chars);
  if (chars.length < 2) throw new Error(id === "custom" ? "Enter at least two different characters." : "Alphabet too small.");
  return chars;
}

export function randomString(alphabet: string[], length: number, prefix = ""): string {
  if (!Number.isInteger(length) || length < 1) throw new Error("Length must be at least 1.");
  return prefix + randomFrom(alphabet.join(""), length);
}

/* ------------------------------------------------------------------ */
/* Secret keys                                                         */
/* ------------------------------------------------------------------ */

export type KeyEncoding = "hex" | "base64" | "base64url";

export function randomBytes(n: number): Uint8Array {
  const out = new Uint8Array(n);
  // getRandomValues is limited to 65,536 bytes per call.
  for (let o = 0; o < n; o += 65536) crypto.getRandomValues(out.subarray(o, Math.min(n, o + 65536)));
  return out;
}

export function encodeKey(bytes: Uint8Array, enc: KeyEncoding): string {
  return enc === "hex" ? toHex(bytes) : enc === "base64" ? toBase64(bytes) : toBase64Url(bytes);
}

/** Length in characters of `bits` bits in an encoding (no padding for base64url). */
export function encodedLength(bits: number, enc: KeyEncoding): number {
  const n = Math.ceil(bits / 8);
  return enc === "hex" ? n * 2 : enc === "base64" ? Math.ceil(n / 3) * 4 : Math.ceil((n * 8) / 6);
}

/* ------------------------------------------------------------------ */
/* PINs                                                                */
/* ------------------------------------------------------------------ */

/** Frequently chosen 4-digit PINs (well documented in PIN-usage studies). */
const COMMON_PINS = new Set([
  "1234", "1111", "0000", "1212", "7777", "1004", "2000", "4444", "2222", "6969", "9999", "3333", "5555", "6666", "1122", "1313",
  "8888", "4321", "2001", "1010", "2580", "0852", "1342", "1230", "1500", "2468", "1357", "1123", "0007", "0069", "1984", "1986",
  "123456", "654321", "111111", "000000", "121212", "123123", "112233", "159753", "147258", "789456", "666666", "696969", "131313",
]);

/** Why a PIN is easy to guess, or null if none of the known weak patterns apply. */
export function weakPinReason(pin: string): string | null {
  if (!/^\d+$/.test(pin)) return "Not all digits";
  const d = Array.from(pin, Number);
  if (d.every((x) => x === d[0])) return "All the same digit";
  const steps = d.slice(1).map((x, i) => (x - d[i] + 10) % 10);
  if (steps.every((s) => s === 1)) return "Ascending sequence";
  if (steps.every((s) => s === 9)) return "Descending sequence";
  if (steps.every((s) => s === steps[0])) return "Evenly spaced digits";
  if (COMMON_PINS.has(pin)) return "One of the most common PINs";
  for (let p = 1; p <= pin.length / 2; p++) {
    if (pin.length % p === 0 && pin.slice(0, p).repeat(pin.length / p) === pin) return "Repeating pattern";
  }
  if (new Set(d).size <= Math.ceil(pin.length / 3)) return "Too few different digits";
  if (pin.length === 4) {
    const a = +pin.slice(0, 2);
    const b = +pin.slice(2);
    if (/^(19|20)\d\d$/.test(pin)) return "Looks like a year";
    if (a >= 1 && a <= 12 && b >= 1 && b <= 31) return "Looks like a date (MMDD)";
    if (a >= 1 && a <= 31 && b >= 1 && b <= 12) return "Looks like a date (DDMM)";
  }
  if (pin.length === 6) {
    const [a, b] = [+pin.slice(0, 2), +pin.slice(2, 4)];
    if ((a >= 1 && a <= 31 && b >= 1 && b <= 12) || (a >= 1 && a <= 12 && b >= 1 && b <= 31)) return "Looks like a date (DDMMYY)";
  }
  // Mirrored halves such as 1221 or 123321.
  if (pin.length >= 4 && pin === [...pin].reverse().join("")) return "Reads the same backwards";
  return null;
}

export function makePin(length: number, avoidWeak: boolean): string {
  if (!Number.isInteger(length) || length < 3 || length > 16) throw new Error("PIN length must be 3–16 digits.");
  // Rejection sampling keeps the result uniform over the PINs that remain allowed.
  for (let tries = 0; tries < 10000; tries++) {
    const pin = randomFrom("0123456789", length);
    if (!avoidWeak || !weakPinReason(pin)) return pin;
  }
  throw new Error("Could not find a PIN that avoids every weak pattern.");
}

const pinSpaceCache = new Map<number, number>();

/** How many PINs of this length are allowed (exact up to 5 digits, upper bound above). */
export function pinSpace(length: number, avoidWeak: boolean): number {
  const all = 10 ** length;
  if (!avoidWeak || length > 5) return all;
  const cached = pinSpaceCache.get(length);
  if (cached !== undefined) return cached;
  let ok = 0;
  for (let i = 0; i < all; i++) if (!weakPinReason(String(i).padStart(length, "0"))) ok++;
  pinSpaceCache.set(length, ok);
  return ok;
}
