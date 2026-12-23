/**
 * IPv6 parsing, RFC 5952 compression, prefix maths and address types. Values
 * are 128-bit BigInts. The tsconfig targets ES2017, so BigInt literals (1n)
 * are not allowed: constants are built with BigInt().
 */

import { UiError } from "../ui-error";
import { msg } from "@/i18n/msg";
const ZERO = BigInt(0);
const ONE = BigInt(1);
const B16 = BigInt(16);
const FFFF = BigInt(0xffff);
export const MAX_IPV6 = (ONE << BigInt(128)) - ONE;

export type ParsedIpv6 = { value: bigint; zone?: string; hadIpv4: boolean };

/** Parses any valid IPv6 text form (compressed, full, embedded IPv4, zone id). */
export function parseIpv6(text: string): ParsedIpv6 {
  let s = text.trim();
  if (!s) throw new Error(msg("Enter an IPv6 address, e.g. 2001:db8::1."));
  if (s.startsWith("[") && s.endsWith("]")) s = s.slice(1, -1);
  let zone: string | undefined;
  const pct = s.indexOf("%");
  if (pct >= 0) {
    zone = s.slice(pct + 1);
    s = s.slice(0, pct);
    if (!zone) throw new Error(msg("The zone id after % is empty (e.g. fe80::1%eth0)."));
  }
  if (!s.includes(":")) throw new UiError(msg("\"{s}\" has no colons, so it is not an IPv6 address."), { s });

  let hadIpv4 = false;
  // Embedded IPv4 in the last 32 bits.
  const v4 = s.match(/^(.*:)(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})$/);
  if (v4) {
    const parts = v4[2].split(".").map(Number);
    if (parts.some((p, i) => p > 255 || (v4[2].split(".")[i].length > 1 && v4[2].split(".")[i].startsWith("0")))) {
      throw new UiError(msg("The embedded IPv4 part \"{v4}\" is not valid."), { v4: v4[2] });
    }
    s = v4[1] + ((parts[0] << 8) | parts[1]).toString(16) + ":" + ((parts[2] << 8) | parts[3]).toString(16);
    hadIpv4 = true;
  }

  const dbl = s.split("::");
  if (dbl.length > 2) throw new Error(msg("An IPv6 address can contain \"::\" only once."));
  const head = dbl[0] ? dbl[0].split(":") : [];
  const tail = dbl.length === 2 && dbl[1] ? dbl[1].split(":") : [];
  for (const g of [...head, ...tail]) {
    if (!/^[0-9a-fA-F]{1,4}$/.test(g)) {
      throw new Error(g === "" ? "There is an empty group (a single colon where two are needed, or a stray colon at an end)." : `"${g}" is not a valid group: each group is 1–4 hex digits (0–9, a–f).`);
    }
  }
  let groups: string[];
  if (dbl.length === 2) {
    const missing = 8 - head.length - tail.length;
    if (missing < 1) throw new Error(msg("Too many groups: with \"::\" there can be at most 7 written groups."));
    groups = [...head, ...Array(missing).fill("0"), ...tail];
  } else {
    if (head.length !== 8) throw new UiError(msg("An IPv6 address without \"::\" needs exactly 8 groups; this has {length}."), { length: head.length });
    groups = head;
  }
  let value = ZERO;
  for (const g of groups) value = (value << B16) | BigInt(parseInt(g, 16));
  return { value, zone, hadIpv4 };
}

export function isIpv6(text: string): boolean {
  try {
    parseIpv6(text);
    return true;
  } catch {
    return false;
  }
}

export function groupsOf(value: bigint): number[] {
  const out: number[] = [];
  for (let i = 7; i >= 0; i--) out.push(Number((value >> BigInt(i * 16)) & FFFF));
  return out;
}

/** Full form: 8 groups of 4 hex digits. */
export function expandIpv6(value: bigint): string {
  return groupsOf(value)
    .map((g) => g.toString(16).padStart(4, "0"))
    .join(":");
}

/** RFC 5952 canonical text: lowercase, no leading zeros, longest ≥2 zero run → "::" (first on tie). */
export function compressIpv6(value: bigint, ipv4Tail = false): string {
  const g = groupsOf(value);
  let bestStart = -1;
  let bestLen = 0;
  for (let i = 0; i < 8; ) {
    if (g[i] !== 0) {
      i++;
      continue;
    }
    let j = i;
    while (j < 8 && g[j] === 0) j++;
    if (j - i > bestLen) {
      bestStart = i;
      bestLen = j - i;
    }
    i = j;
  }
  const hex = g.map((x) => x.toString(16));
  let words = hex;
  if (ipv4Tail) {
    const v4 = `${g[6] >> 8}.${g[6] & 255}.${g[7] >> 8}.${g[7] & 255}`;
    words = [...hex.slice(0, 6), v4];
    if (bestStart >= 0 && bestStart + bestLen > 6) bestLen = 6 - bestStart;
  }
  if (bestLen < 2) return words.join(":");
  const before = words.slice(0, bestStart).join(":");
  const after = words.slice(bestStart + bestLen).join(":");
  return `${before}::${after}`;
}

export function prefixMask(prefix: number): bigint {
  if (prefix <= 0) return ZERO;
  return (MAX_IPV6 >> BigInt(128 - prefix)) << BigInt(128 - prefix);
}

export type Ipv6Network = {
  network: bigint;
  last: bigint;
  prefix: number;
  count: bigint;
  /** Number of /64 subnets (0 if the prefix is longer than /64). */
  slash64s: bigint;
};

export function ipv6Network(value: bigint, prefix: number): Ipv6Network {
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 128) throw new Error(msg("The prefix length must be between /0 and /128."));
  const mask = prefixMask(prefix);
  const network = value & mask;
  const last = network | (MAX_IPV6 ^ mask);
  return { network, last, prefix, count: ONE << BigInt(128 - prefix), slash64s: prefix <= 64 ? ONE << BigInt(64 - prefix) : ZERO };
}

/** Subnets of `newPrefix` inside network/prefix, starting at `offset`. */
export function ipv6Subnets(network: bigint, prefix: number, newPrefix: number, offset: bigint, limit: number) {
  if (newPrefix < prefix) throw new UiError(msg("/{newPrefix} is shorter than /{prefix}: pick a longer prefix to split into."), { newPrefix, prefix });
  if (newPrefix > 128) throw new Error(msg("The new prefix can be at most /128."));
  const total = ONE << BigInt(newPrefix - prefix);
  const size = ONE << BigInt(128 - newPrefix);
  const base = network & prefixMask(prefix);
  const out: { index: bigint; network: bigint; last: bigint }[] = [];
  for (let i = offset; i < total && out.length < limit; i += ONE) {
    const n = base + i * size;
    out.push({ index: i, network: n, last: n + size - ONE });
  }
  return { total, subnets: out };
}

type Kind = { prefix: number; net: string; label: string };
const KINDS: Kind[] = [
  { prefix: 128, net: "::", label: msg("Unspecified address (::/128)") },
  { prefix: 128, net: "::1", label: msg("Loopback (::1/128)") },
  { prefix: 96, net: "::ffff:0:0", label: msg("IPv4-mapped IPv6 (::ffff:0:0/96)") },
  { prefix: 96, net: "64:ff9b::", label: msg("IPv4/IPv6 translation, NAT64 (64:ff9b::/96)") },
  { prefix: 32, net: "2001::", label: msg("Teredo tunnelling (2001::/32)") },
  { prefix: 32, net: "2001:db8::", label: msg("Documentation (2001:db8::/32, RFC 3849)") },
  { prefix: 28, net: "2001:10::", label: msg("Deprecated ORCHID (2001:10::/28)") },
  { prefix: 16, net: "2002::", label: msg("6to4 (2002::/16)") },
  { prefix: 7, net: "fc00::", label: msg("Unique local address, ULA (fc00::/7)") },
  { prefix: 10, net: "fe80::", label: msg("Link-local unicast (fe80::/10)") },
  { prefix: 10, net: "fec0::", label: msg("Deprecated site-local (fec0::/10)") },
  { prefix: 8, net: "ff00::", label: msg("Multicast (ff00::/8)") },
  { prefix: 3, net: "2000::", label: msg("Global unicast (2000::/3)") },
];

export function ipv6Type(value: bigint): string {
  for (const k of KINDS) {
    const net = parseIpv6(k.net).value;
    if ((value & prefixMask(k.prefix)) === net) return k.label;
  }
  return msg("Reserved by IETF (not currently allocated)");
}

/** ip6.arpa reverse DNS name (nibble format). */
export function ipv6Reverse(value: bigint): string {
  return expandIpv6(value).replace(/:/g, "").split("").reverse().join(".") + ".ip6.arpa";
}

/** "4294967296" → "4,294,967,296" with plain grouping (BigInt is too big for Intl in some engines). */
export function groupDigits(n: bigint): string {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** The embedded IPv4 address for mapped / 6to4 / NAT64 addresses, if any. */
export function embeddedIpv4(value: bigint): string | undefined {
  const g = groupsOf(value);
  const dotted = (hi: number, lo: number) => `${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`;
  if (g.slice(0, 5).every((x) => x === 0) && g[5] === 0xffff) return dotted(g[6], g[7]);
  if (g[0] === 0x64 && g[1] === 0xff9b && g.slice(2, 6).every((x) => x === 0)) return dotted(g[6], g[7]);
  if (g[0] === 0x2002) return dotted(g[1], g[2]);
  return undefined;
}
