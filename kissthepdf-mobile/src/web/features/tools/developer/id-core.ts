// Copied from kissthepdf-web/src/features/tools/developer/id-core.ts by scripts/sync-from-web.mjs (source sha256 279e8fba471f).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/** UUID (RFC 9562) v4 / v7 generation and decoding, and Nano ID generation with collision maths. */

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
  1: "Version 1 (time + node)",
  2: "Version 2 (DCE security)",
  3: "Version 3 (name-based, MD5)",
  4: "Version 4 (random)",
  5: "Version 5 (name-based, SHA-1)",
  6: "Version 6 (reordered time)",
  7: "Version 7 (Unix time + random)",
  8: "Version 8 (custom)",
};

/** 100-ns intervals between the Gregorian epoch (1582-10-15) and the Unix epoch. */
const GREGORIAN_OFFSET = BigInt("122192928000000000");

/** Validates and decodes a UUID in any common notation. */
export function parseUuid(input: string): UuidInfo {
  const s = input.trim().replace(/^urn:uuid:/i, "").replace(/^\{(.*)\}$/, "$1");
  const h = s.replace(/-/g, "").toLowerCase();
  if (!/^[0-9a-f]{32}$/.test(h) || (s.includes("-") && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s))) {
    throw new Error("Not a UUID. Expected 32 hex digits, usually grouped 8-4-4-4-12, e.g. 550e8400-e29b-41d4-a716-446655440000.");
  }
  const canonical = `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  const notes: string[] = [];
  if (h === "0".repeat(32)) return { canonical, version: 0, versionName: "Nil UUID", variant: "None (all zeros)", notes: ["The special Nil UUID, often used as 'no value'."] };
  if (h === "f".repeat(32)) return { canonical, version: 15, versionName: "Max UUID", variant: "None (all ones)", notes: ["The special Max UUID defined in RFC 9562."] };
  const version = parseInt(h[12], 16);
  const v8 = parseInt(h[16], 16);
  const variant = v8 < 8 ? "NCS (reserved, legacy)" : v8 < 12 ? "RFC 9562 / RFC 4122" : v8 < 14 ? "Microsoft (reserved, legacy GUID)" : "Reserved for future use";
  const info: UuidInfo = { canonical, version, versionName: VERSION_NAMES[version] ?? `Unknown version ${version}`, variant, notes };
  if (v8 < 8 || v8 >= 12) notes.push("The variant bits are not the standard 10xx, so the version field may not mean anything.");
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
      notes.push(parseInt(h.slice(20, 22), 16) & 1 ? "The node is random (multicast bit set), not a real MAC address." : "The node field may be the MAC address of the machine that made it.");
    } else if (version === 4) notes.push("122 random bits: it carries no time or machine information.");
    else if (version === 3 || version === 5) notes.push("Derived from a namespace and a name by hashing; the input cannot be recovered.");
  }
  return info;
}

// ---------------------------------------------------------------- Nano ID

/** Nano ID's default URL-safe alphabet (64 symbols). */
export const NANOID_ALPHABET = "useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict";

/** Uniform random string from `alphabet` using rejection sampling (no modulo bias). */
export function nanoid(size: number, alphabet = NANOID_ALPHABET, rand: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n))): string {
  const chars = Array.from(new Set(Array.from(alphabet)));
  if (chars.length < 2) throw new Error("The alphabet needs at least 2 different characters.");
  if (chars.length > 256) throw new Error("The alphabet can have at most 256 characters.");
  if (size < 1) throw new Error("Size must be at least 1.");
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

/** Human span for `seconds`, e.g. "41 million years" or "3 days". */
export function humanSpan(seconds: number): string {
  if (!Number.isFinite(seconds)) return "longer than the age of the universe";
  const units: [number, string][] = [
    [31557600, "year"],
    [86400, "day"],
    [3600, "hour"],
    [60, "minute"],
    [1, "second"],
  ];
  if (seconds < 1) return "less than a second";
  for (const [s, name] of units) {
    if (seconds >= s) {
      const v = seconds / s;
      if (name === "year" && v >= 1e3) return `${bigWords(v)} years`;
      const r = Math.round(v);
      return `${r.toLocaleString("en-US")} ${name}${r === 1 ? "" : "s"}`;
    }
  }
  return "";
}

/** 41_400_000 → "41 million"; works up to decillions, then scientific notation. */
export function bigWords(n: number): string {
  const names = ["", "thousand", "million", "billion", "trillion", "quadrillion", "quintillion", "sextillion", "septillion", "octillion", "nonillion", "decillion"];
  let i = 0;
  while (n >= 1000 && i < names.length - 1) {
    n /= 1000;
    i++;
  }
  if (n >= 1000) return `${n.toExponential(1)} ${names[i]}`;
  const r = n >= 100 ? Math.round(n) : Math.round(n * 10) / 10;
  return `${r}${names[i] ? " " + names[i] : ""}`;
}
