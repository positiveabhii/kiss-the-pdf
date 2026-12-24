/** UUID (RFC 9562) v4 / v7 generation and decoding, and Nano ID generation with collision maths. */
import { msg } from "@/i18n/msg";
import { makeTranslate, type Translate } from "@/i18n/format";

const hex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");

function format(b: Uint8Array): string {
  const h = hex(b);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export function uuidV4(rand: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n))): string {
  const b = rand(16);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  return format(b);
}

/**
 * Generates `count` v7 UUIDs that sort in creation order. Within the same
 * millisecond the 12-bit rand_a field is used as a counter (RFC 9562 §6.2,
 * method 1); on overflow the timestamp is advanced by 1 ms.
 */
export function uuidV7Batch(count: number, now: () => number = Date.now, rand: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n))): string[] {
  const out: string[] = [];
  let lastMs = -1;
  let counter = 0;
  for (let i = 0; i < count; i++) {
    let ms = Math.max(now(), lastMs);
    const b = rand(16);
    if (ms === lastMs) {
      counter++;
      if (counter > 0xfff) {
        ms++;
        counter = ((b[6] << 8) | b[7]) & 0x7ff; // restart in the lower half so there is room to count
      }
    } else counter = ((b[6] << 8) | b[7]) & 0x7ff;
    lastMs = ms;
    let t = ms;
    for (let j = 5; j >= 0; j--) {
      b[j] = t % 256;
      t = Math.floor(t / 256);
    }
    b[6] = 0x70 | ((counter >> 8) & 0x0f);
    b[7] = counter & 0xff;
    b[8] = (b[8] & 0x3f) | 0x80;
    out.push(format(b));
  }
  return out;
}

export type UuidStyle = { upper: boolean; braces: boolean; hyphens: boolean; urn: boolean };

export function styleUuid(u: string, s: UuidStyle): string {
  let v = s.hyphens ? u : u.replace(/-/g, "");
  if (s.upper) v = v.toUpperCase();
  if (s.urn) return `urn:uuid:${v}`;
  return s.braces ? `{${v}}` : v;
}

export type UuidInfo = {
  canonical: string;
  version: number;
  versionName: string;
  variant: string;
  timestampMs?: number;
  clockSeq?: number;
  node?: string;
  notes: string[];
};

const VERSION_NAMES: Record<number, string> = {
  1: msg("Version 1 (time + node)"),
  2: msg("Version 2 (DCE security)"),
  3: msg("Version 3 (name-based, MD5)"),
  4: msg("Version 4 (random)"),
  5: msg("Version 5 (name-based, SHA-1)"),
  6: msg("Version 6 (reordered time)"),
  7: msg("Version 7 (Unix time + random)"),
  8: msg("Version 8 (custom)"),
};

/** 100-ns intervals between the Gregorian epoch (1582-10-15) and the Unix epoch. */
const GREGORIAN_OFFSET = BigInt("122192928000000000");

/** Validates and decodes a UUID in any common notation. */
export function parseUuid(input: string): UuidInfo {
  const s = input.trim().replace(/^urn:uuid:/i, "").replace(/^\{(.*)\}$/, "$1");
  const h = s.replace(/-/g, "").toLowerCase();
  if (!/^[0-9a-f]{32}$/.test(h) || (s.includes("-") && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s))) {
    throw new Error(msg("Not a UUID. Expected 32 hex digits, usually grouped 8-4-4-4-12, e.g. 550e8400-e29b-41d4-a716-446655440000."));
  }
  const canonical = `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  const notes: string[] = [];
  if (h === "0".repeat(32)) return { canonical, version: 0, versionName: msg("Nil UUID"), variant: msg("None (all zeros)"), notes: [msg("The special Nil UUID, often used as 'no value'.")] };
  if (h === "f".repeat(32)) return { canonical, version: 15, versionName: msg("Max UUID"), variant: msg("None (all ones)"), notes: [msg("The special Max UUID defined in RFC 9562.")] };
  const version = parseInt(h[12], 16);
  const v8 = parseInt(h[16], 16);
  const variant = v8 < 8 ? msg("NCS (reserved, legacy)") : v8 < 12 ? "RFC 9562 / RFC 4122" : v8 < 14 ? msg("Microsoft (reserved, legacy GUID)") : msg("Reserved for future use");
  const info: UuidInfo = { canonical, version, versionName: VERSION_NAMES[version] ?? `Unknown version ${version}`, variant, notes };
  if (v8 < 8 || v8 >= 12) notes.push(msg("The variant bits are not the standard 10xx, so the version field may not mean anything."));
  if (v8 >= 8 && v8 < 12) {
    if (version === 7) {
      info.timestampMs = parseInt(h.slice(0, 12), 16);
    } else if (version === 1 || version === 6) {
      const ts =
        version === 1
          ? BigInt(`0x${h.slice(13, 16)}${h.slice(8, 12)}${h.slice(0, 8)}`)
          : BigInt(`0x${h.slice(0, 12)}${h.slice(13, 16)}`);
      info.timestampMs = Number((ts - GREGORIAN_OFFSET) / BigInt(10000));
      info.clockSeq = parseInt(h.slice(16, 20), 16) & 0x3fff;
      info.node = h.slice(20).match(/../g)!.join(":");
      notes.push(parseInt(h.slice(20, 22), 16) & 1 ? msg("The node is random (multicast bit set), not a real MAC address.") : msg("The node field may be the MAC address of the machine that made it."));
    } else if (version === 4) notes.push(msg("122 random bits: it carries no time or machine information."));
    else if (version === 3 || version === 5) notes.push(msg("Derived from a namespace and a name by hashing; the input cannot be recovered."));
  }
  return info;
}

// ---------------------------------------------------------------- Nano ID

/** Nano ID's default URL-safe alphabet (64 symbols). */
export const NANOID_ALPHABET = "useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict";

/** Uniform random string from `alphabet` using rejection sampling (no modulo bias). */
export function nanoid(size: number, alphabet = NANOID_ALPHABET, rand: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n))): string {
  const chars = Array.from(new Set(Array.from(alphabet)));
  if (chars.length < 2) throw new Error(msg("The alphabet needs at least 2 different characters."));
  if (chars.length > 256) throw new Error(msg("The alphabet can have at most 256 characters."));
  if (size < 1) throw new Error(msg("Size must be at least 1."));
  const mask = (2 << Math.floor(Math.log2(chars.length - 1))) - 1;
  const step = Math.ceil((1.6 * mask * size) / chars.length);
  let id = "";
  let count = 0;
  while (count < size) {
    const bytes = rand(step);
    for (let i = 0; i < step && count < size; i++) {
      const k = bytes[i] & mask;
      if (k < chars.length) {
        id += chars[k];
        count++;
      }
    }
  }
  return id;
}

/** Entropy of one ID in bits. */
export const idBits = (alphabetSize: number, size: number) => size * Math.log2(alphabetSize);

/**
 * Number of IDs after which the chance of at least one collision reaches `p`
 * (birthday bound: n ≈ sqrt(2·N·ln(1/(1−p))), with N = alphabet^size).
 */
export function idsForCollision(bits: number, p = 0.01): number {
  return Math.sqrt(2 * Math.log(1 / (1 - p))) * Math.pow(2, bits / 2);
}

const UNITS: { seconds: number; one: string; many: string }[] = [
  { seconds: 31557600, one: msg("{count} year"), many: msg("{count} years") },
  { seconds: 86400, one: msg("{count} day"), many: msg("{count} days") },
  { seconds: 3600, one: msg("{count} hour"), many: msg("{count} hours") },
  { seconds: 60, one: msg("{count} minute"), many: msg("{count} minutes") },
  { seconds: 1, one: msg("{count} second"), many: msg("{count} seconds") },
];

const english: Translate = makeTranslate(undefined);

/** Human span for `seconds`, e.g. "41 million years" or "3 days". */
export function humanSpan(seconds: number, t: Translate = english, tag = "en-US"): string {
  if (!Number.isFinite(seconds)) return t("longer than the age of the universe");
  if (seconds < 1) return t("less than a second");
  for (const u of UNITS) {
    if (seconds >= u.seconds) {
      const v = seconds / u.seconds;
      if (u.seconds === 31557600 && v >= 1e3) return t("{count} years", { count: bigWords(v, t) });
      const r = Math.round(v);
      return t(r === 1 ? u.one : u.many, { count: r.toLocaleString(tag) });
    }
  }
  return "";
}

const MAGNITUDES = [
  "",
  msg("{count} thousand"),
  msg("{count} million"),
  msg("{count} billion"),
  msg("{count} trillion"),
  msg("{count} quadrillion"),
  msg("{count} quintillion"),
  msg("{count} sextillion"),
  msg("{count} septillion"),
  msg("{count} octillion"),
  msg("{count} nonillion"),
  msg("{count} decillion"),
];

/** 41_400_000 → "41 million"; works up to decillions, then scientific notation. */
export function bigWords(n: number, t: Translate = english): string {
  let i = 0;
  while (n >= 1000 && i < MAGNITUDES.length - 1) {
    n /= 1000;
    i++;
  }
  const count = n >= 1000 ? n.toExponential(1) : String(n >= 100 ? Math.round(n) : Math.round(n * 10) / 10);
  return MAGNITUDES[i] ? t(MAGNITUDES[i], { count }) : count;
}
