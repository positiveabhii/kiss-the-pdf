/**
 * IPv4 arithmetic for the subnet calculator and IP converter. Addresses are
 * unsigned 32-bit numbers (0 … 4294967295) held in plain JS numbers; all
 * bit operations go through `>>> 0` so results stay unsigned.
 */

import { UiError } from "../ui-error";
import { msg } from "@/i18n/msg";
export const MAX_IPV4 = 4294967295;

/** Strict dotted-decimal parse ("192.168.1.1"). Throws a helpful Error. */
export function parseIpv4(text: string): number {
  const s = text.trim();
  if (!s) throw new Error(msg("Enter an IPv4 address, e.g. 192.168.1.10."));
  const parts = s.split(".");
  if (parts.length !== 4) throw new UiError(msg("\"{s}\" is not a dotted IPv4 address: it needs exactly four numbers separated by dots."), { s });
  let n = 0;
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p)) throw new UiError(msg("\"{p}\" in \"{s}\" is not a number from 0 to 255."), { p, s });
    const v = Number(p);
    if (v > 255) throw new UiError(msg("{v} in \"{s}\" is out of range: each part must be 0–255."), { v, s });
    n = n * 256 + v;
  }
  return n;
}

export function isIpv4(text: string): boolean {
  try {
    parseIpv4(text);
    return true;
  } catch {
    return false;
  }
}

export function formatIpv4(n: number): string {
  return [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");
}

/** Mask for a prefix length (0–32) as an unsigned number. */
export function prefixToMask(prefix: number): number {
  if (prefix <= 0) return 0;
  return (MAX_IPV4 << (32 - prefix)) >>> 0;
}

/** Dotted mask → prefix length; throws if the mask is not contiguous ones then zeros. */
export function maskToPrefix(mask: number): number {
  const inv = ~mask >>> 0;
  // A valid mask's inverse is 2^k - 1, i.e. inv & (inv + 1) === 0.
  if ((inv & (inv + 1)) !== 0 && inv !== MAX_IPV4) {
    throw new UiError(msg("{mask} is not a valid subnet mask: the 1 bits must all be on the left (e.g. 255.255.252.0)."), { mask: formatIpv4(mask) });
  }
  let p = 0;
  for (let i = 31; i >= 0; i--) {
    if ((mask >>> i) & 1) p++;
    else break;
  }
  return p;
}

/** Parses "/22", "22" or a dotted mask "255.255.252.0" into a prefix length. */
export function parsePrefixOrMask(text: string): number {
  const s = text.trim().replace(/^\//, "");
  if (!s) throw new Error(msg("Enter a prefix length (0–32) or a subnet mask."));
  if (/^\d{1,2}$/.test(s)) {
    const p = Number(s);
    if (p > 32) throw new UiError(msg("/{p} is out of range: IPv4 prefixes go from /0 to /32."), { p });
    return p;
  }
  if (s.includes(".")) return maskToPrefix(parseIpv4(s));
  throw new UiError(msg("\"{text}\" is not a prefix length or subnet mask."), { text: text.trim() });
}

/** Parses "10.0.0.5/22", "10.0.0.5 255.255.252.0" or a bare address (→ /32 unless `defaultPrefix`). */
export function parseCidr(text: string, defaultPrefix = 32): { ip: number; prefix: number } {
  const s = text.trim();
  if (!s) throw new Error(msg("Enter an address with a prefix, e.g. 10.0.0.5/22."));
  const m = s.match(/^([^\s/]+)\s*(?:\/\s*|\s+)(\S+)$/);
  if (m) return { ip: parseIpv4(m[1]), prefix: parsePrefixOrMask(m[2]) };
  return { ip: parseIpv4(s), prefix: defaultPrefix };
}

export function toBinary(n: number, dotted = true): string {
  const b = (n >>> 0).toString(2).padStart(32, "0");
  return dotted ? b.match(/.{8}/g)!.join(".") : b;
}

export function toHex(n: number): string {
  return "0x" + (n >>> 0).toString(16).toUpperCase().padStart(8, "0");
}

export function ipClass(ip: number): string {
  const first = ip >>> 24;
  if (first < 128) return "A";
  if (first < 192) return "B";
  if (first < 224) return "C";
  if (first < 240) return msg("D (multicast)");
  return msg("E (reserved)");
}

type Range = { net: number; prefix: number; label: string; scope: "private" | "reserved" | "special" };
const SPECIAL: Range[] = [
  { net: 0x00000000, prefix: 8, label: msg("\"This network\" (0.0.0.0/8, RFC 1122)"), scope: "reserved" },
  { net: 0x0a000000, prefix: 8, label: msg("Private (10.0.0.0/8, RFC 1918)"), scope: "private" },
  { net: 0x64400000, prefix: 10, label: msg("Carrier-grade NAT (100.64.0.0/10, RFC 6598)"), scope: "private" },
  { net: 0x7f000000, prefix: 8, label: msg("Loopback (127.0.0.0/8)"), scope: "special" },
  { net: 0xa9fe0000, prefix: 16, label: msg("Link-local (169.254.0.0/16, RFC 3927)"), scope: "special" },
  { net: 0xac100000, prefix: 12, label: msg("Private (172.16.0.0/12, RFC 1918)"), scope: "private" },
  { net: 0xc0000000, prefix: 24, label: msg("IETF protocol assignments (192.0.0.0/24)"), scope: "reserved" },
  { net: 0xc0000200, prefix: 24, label: msg("Documentation TEST-NET-1 (192.0.2.0/24, RFC 5737)"), scope: "reserved" },
  { net: 0xc0586300, prefix: 24, label: msg("Deprecated 6to4 relay anycast (192.88.99.0/24)"), scope: "reserved" },
  { net: 0xc0a80000, prefix: 16, label: msg("Private (192.168.0.0/16, RFC 1918)"), scope: "private" },
  { net: 0xc6120000, prefix: 15, label: msg("Benchmarking (198.18.0.0/15, RFC 2544)"), scope: "reserved" },
  { net: 0xc6336400, prefix: 24, label: msg("Documentation TEST-NET-2 (198.51.100.0/24, RFC 5737)"), scope: "reserved" },
  { net: 0xcb007100, prefix: 24, label: msg("Documentation TEST-NET-3 (203.0.113.0/24, RFC 5737)"), scope: "reserved" },
  { net: 0xe0000000, prefix: 4, label: msg("Multicast (224.0.0.0/4, RFC 5771)"), scope: "special" },
  { net: 0xffffffff, prefix: 32, label: msg("Limited broadcast (255.255.255.255)"), scope: "special" },
  { net: 0xf0000000, prefix: 4, label: msg("Reserved for future use (240.0.0.0/4)"), scope: "reserved" },
];

/** What kind of address this is (private, loopback, documentation…), or public. */
export function ipType(ip: number): { label: string; scope: "public" | "private" | "reserved" | "special" } {
  for (const r of SPECIAL) {
    if (((ip & prefixToMask(r.prefix)) >>> 0) === r.net) return { label: r.label, scope: r.scope };
  }
  return { label: msg(msg("Public (globally routable)")), scope: "public" };
}

export type SubnetInfo = {
  ip: number;
  prefix: number;
  mask: number;
  wildcard: number;
  network: number;
  broadcast: number;
  firstHost: number;
  lastHost: number;
  total: number;
  usable: number;
  /** Explanation for /31 and /32, where the classic "minus two" rule doesn't apply. */
  special?: string;
};

export function subnetInfo(ip: number, prefix: number): SubnetInfo {
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) throw new Error(msg("Prefix must be between /0 and /32."));
  const mask = prefixToMask(prefix);
  const wildcard = ~mask >>> 0;
  const network = (ip & mask) >>> 0;
  const broadcast = (network | wildcard) >>> 0;
  const total = 2 ** (32 - prefix);
  if (prefix === 32) {
    return { ip, prefix, mask, wildcard, network, broadcast, firstHost: network, lastHost: network, total, usable: 1, special: msg("A /32 is a single host route: the one address is both the network and the host.") };
  }
  if (prefix === 31) {
    return { ip, prefix, mask, wildcard, network, broadcast, firstHost: network, lastHost: broadcast, total, usable: 2, special: msg("A /31 is a point-to-point link (RFC 3021): both addresses are usable and there is no broadcast address.") };
  }
  return { ip, prefix, mask, wildcard, network, broadcast, firstHost: network + 1, lastHost: broadcast - 1, total, usable: total - 2 };
}

/** Splits network/prefix into subnets of `newPrefix`. Caps the list at `limit` rows. */
export function splitByPrefix(network: number, prefix: number, newPrefix: number, limit = 4096): { subnets: SubnetInfo[]; count: number } {
  if (newPrefix < prefix) throw new UiError(msg("/{newPrefix} is larger than the /{prefix} you are splitting. Pick a longer prefix (a bigger number)."), { newPrefix, prefix });
  if (newPrefix > 32) throw new Error(msg("The new prefix can be at most /32."));
  const base = (network & prefixToMask(prefix)) >>> 0;
  const count = 2 ** (newPrefix - prefix);
  const size = 2 ** (32 - newPrefix);
  const subnets: SubnetInfo[] = [];
  for (let i = 0; i < Math.min(count, limit); i++) subnets.push(subnetInfo(base + i * size, newPrefix));
  return { subnets, count };
}

/** Splits into `n` equal parts: rounds n up to a power of two. */
export function splitIntoCount(network: number, prefix: number, n: number, limit = 4096) {
  if (!Number.isInteger(n) || n < 1) throw new Error(msg("Enter how many subnets you need (1 or more)."));
  const bits = Math.ceil(Math.log2(n));
  if (prefix + bits > 32) throw new UiError(msg("A /{prefix} can't be split into {n} subnets: that needs {bits} more bits but only {value} are left."), { prefix, n, bits, value: 32 - prefix });
  return { ...splitByPrefix(network, prefix, prefix + bits, limit), bits };
}

/** Smallest prefix whose usable host count (with the /31 and /32 rules) covers `hosts`. */
export function prefixForHosts(hosts: number): number {
  if (hosts <= 1) return 32;
  if (hosts === 2) return 31;
  for (let p = 30; p >= 0; p--) if (2 ** (32 - p) - 2 >= hosts) return p;
  throw new UiError(msg("{hosts} hosts don't fit in IPv4."), { hosts });
}

export type VlsmRow = { name: string; hosts: number; subnet: SubnetInfo; wasted: number };

/** VLSM: allocates the largest requirement first, packed from the start of the block. */
export function vlsm(network: number, prefix: number, needs: { name: string; hosts: number }[]): VlsmRow[] {
  const base = (network & prefixToMask(prefix)) >>> 0;
  const end = base + 2 ** (32 - prefix);
  const sorted = needs.map((n, i) => ({ ...n, i })).sort((a, b) => b.hosts - a.hosts || a.i - b.i);
  let cursor = base;
  const rows: VlsmRow[] = [];
  for (const need of sorted) {
    if (!Number.isInteger(need.hosts) || need.hosts < 1) throw new UiError(msg("\"{name}\" needs a whole number of hosts (1 or more)."), { name: need.name });
    const p = prefixForHosts(need.hosts);
    if (p < prefix) throw new UiError(msg("\"{name}\" needs {hosts} hosts, which is more than the whole /{prefix} holds."), { name: need.name, hosts: need.hosts, prefix });
    const size = 2 ** (32 - p);
    const start = Math.ceil((cursor - base) / size) * size + base;
    if (start + size > end) throw new UiError(msg("Out of space: \"{name}\" ({hosts} hosts, /{p}) does not fit in what is left of {base}/{prefix}."), { name: need.name, hosts: need.hosts, p, base: formatIpv4(base), prefix });
    const subnet = subnetInfo(start, p);
    rows.push({ name: need.name, hosts: need.hosts, subnet, wasted: subnet.usable - need.hosts });
    cursor = start + size;
  }
  return rows;
}

/** Minimal list of CIDR blocks that exactly covers start…end (inclusive). */
export function rangeToCidrs(start: number, end: number): { network: number; prefix: number }[] {
  if (start > end) throw new Error(msg("The start address must not be after the end address."));
  const out: { network: number; prefix: number }[] = [];
  let cur = start;
  while (cur <= end) {
    // Largest block aligned at `cur`.
    let size = cur === 0 ? 2 ** 32 : 2 ** Math.min(32, lowestSetBit(cur));
    while (cur + size - 1 > end) size /= 2;
    out.push({ network: cur, prefix: 32 - Math.log2(size) });
    cur += size;
  }
  return out;
}

function lowestSetBit(n: number): number {
  let i = 0;
  while (i < 32 && Math.floor(n / 2 ** i) % 2 === 0) i++;
  return i;
}

/** Reference row for every prefix /0–/32. */
export function prefixTable() {
  return Array.from({ length: 33 }, (_, p) => {
    const total = 2 ** (32 - p);
    return { prefix: p, mask: formatIpv4(prefixToMask(p)), wildcard: formatIpv4(~prefixToMask(p) >>> 0), total, usable: p === 32 ? 1 : p === 31 ? 2 : total - 2 };
  });
}

/** in-addr.arpa reverse DNS name. */
export function reverseName(ip: number): string {
  return formatIpv4(ip).split(".").reverse().join(".") + ".in-addr.arpa";
}

export type IpFormat = "dotted" | "integer" | "hex" | "dotted-hex" | "binary" | "dotted-binary" | "octal" | "dotted-octal" | "ipv4-mapped";

export type DetectedIp = { value: number; format: IpFormat; warning?: string };

/** Auto-detects the input format for the IP converter. */
export function detectIpv4(text: string): DetectedIp {
  const s = text.trim();
  if (!s) throw new Error(msg("Enter an IPv4 address in any format."));
  const lower = s.toLowerCase();

  const mapped = lower.match(/^(?:::|(?:0{1,4}:){5})ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return { value: parseIpv4(mapped[1]), format: "ipv4-mapped" };

  if (/^[01]{8}(\.[01]{8}){3}$/.test(s)) {
    return { value: s.split(".").reduce((a, p) => a * 256 + parseInt(p, 2), 0), format: "dotted-binary" };
  }
  if (/^0b[01]{1,32}$/i.test(s) || /^[01]{32}$/.test(s)) {
    return { value: parseInt(s.replace(/^0b/i, ""), 2), format: "binary" };
  }
  if (/^0x[0-9a-f]{1,8}$/i.test(s)) return { value: parseInt(s.slice(2), 16), format: "hex" };
  if (/^0x[0-9a-f]{1,2}(\.0x[0-9a-f]{1,2}){3}$/i.test(s)) {
    return { value: s.split(".").reduce((a, p) => a * 256 + parseInt(p.slice(2), 16), 0), format: "dotted-hex" };
  }
  if (/^0o?[0-7]+$/i.test(s) && s.length > 1 && !s.includes(".")) {
    const v = parseInt(s.replace(/^0o?/i, ""), 8);
    if (v > MAX_IPV4) throw new UiError(msg("{s} is larger than the biggest IPv4 address (037777777777 in octal)."), { s });
    return { value: v, format: "octal" };
  }
  if (/^\d+$/.test(s)) {
    const v = Number(s);
    if (v > MAX_IPV4) throw new UiError(msg("{s} is larger than the biggest IPv4 address (4294967295)."), { s });
    return { value: v, format: "integer" };
  }
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(s)) {
    const value = parseIpv4(s);
    const leading = s.split(".").some((p) => p.length > 1 && p.startsWith("0"));
    return {
      value,
      format: "dotted",
      warning: leading
        ? `"${s}" has a part with a leading zero. Read here as decimal (${formatIpv4(value)}), but some tools (inet_aton, ping on many systems) read 010 as octal 8, so avoid leading zeros.`
        : undefined,
    };
  }
  if (/^0[0-7]*(\.0[0-7]*){3}$/.test(s)) {
    return { value: s.split(".").reduce((a, p) => a * 256 + parseInt(p, 8), 0), format: "dotted-octal" };
  }
  throw new UiError(msg("Couldn't read \"{s}\" as an IPv4 address. Try dotted (192.168.0.1), an integer (3232235521), hex (0xC0A80001) or binary."), { s });
}

export function allFormats(n: number) {
  const bytes = [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
  return {
    dotted: formatIpv4(n),
    integer: String(n >>> 0),
    hex: toHex(n),
    dottedHex: bytes.map((b) => "0x" + b.toString(16).toUpperCase().padStart(2, "0")).join("."),
    binary: toBinary(n, false),
    dottedBinary: toBinary(n, true),
    octal: "0" + (n >>> 0).toString(8),
    dottedOctal: bytes.map((b) => "0" + b.toString(8).padStart(3, "0")).join("."),
    ipv4Mapped: `::ffff:${formatIpv4(n)}`,
    ipv4MappedHex: `::ffff:${((n >>> 16) & 0xffff).toString(16)}:${(n & 0xffff).toString(16)}`,
    reverse: reverseName(n),
  };
}
