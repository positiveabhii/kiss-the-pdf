import { describe, expect, it } from "vitest";
import {
  allFormats,
  detectIpv4,
  formatIpv4,
  ipClass,
  ipType,
  maskToPrefix,
  parseCidr,
  parseIpv4,
  prefixForHosts,
  prefixTable,
  rangeToCidrs,
  splitByPrefix,
  splitIntoCount,
  subnetInfo,
  vlsm,
} from "./ipv4";
import { compressIpv6, embeddedIpv4, expandIpv6, groupDigits, ipv6Network, ipv6Reverse, ipv6Subnets, ipv6Type, parseIpv6 } from "./ipv6";
import { applySymbolic, explain, parseOctal, parseSymbolic, toOctal, toSymbolic, umaskDefaults } from "./chmod";

const cidr = (list: { network: number; prefix: number }[]) => list.map((c) => `${formatIpv4(c.network)}/${c.prefix}`);

describe("ipv4 parsing", () => {
  it("parses and formats", () => {
    expect(parseIpv4("192.168.1.1")).toBe(3232235777);
    expect(formatIpv4(3232235777)).toBe("192.168.1.1");
    expect(parseIpv4("0.0.0.0")).toBe(0);
    expect(parseIpv4("255.255.255.255")).toBe(4294967295);
  });
  it("rejects bad input", () => {
    expect(() => parseIpv4("256.1.1.1")).toThrow(/0–255/);
    expect(() => parseIpv4("1.2.3")).toThrow(/four numbers/);
    expect(() => parseIpv4("a.b.c.d")).toThrow();
    expect(() => parseIpv4("")).toThrow();
  });
  it("reads CIDR, dotted masks and bare addresses", () => {
    expect(parseCidr("10.0.0.5/22")).toEqual({ ip: parseIpv4("10.0.0.5"), prefix: 22 });
    expect(parseCidr("10.0.0.5 255.255.252.0")).toEqual({ ip: parseIpv4("10.0.0.5"), prefix: 22 });
    expect(parseCidr("10.0.0.5 / 8").prefix).toBe(8);
    expect(parseCidr("10.0.0.5").prefix).toBe(32);
    expect(() => parseCidr("10.0.0.5/33")).toThrow(/out of range/);
    expect(() => parseCidr("10.0.0.5 255.0.255.0")).toThrow(/not a valid subnet mask/);
  });
  it("mask ⇄ prefix", () => {
    expect(maskToPrefix(parseIpv4("255.255.255.0"))).toBe(24);
    expect(maskToPrefix(0)).toBe(0);
    expect(maskToPrefix(4294967295)).toBe(32);
    expect(maskToPrefix(parseIpv4("255.255.255.254"))).toBe(31);
  });
});

describe("subnet details", () => {
  it("computes a /22", () => {
    const s = subnetInfo(parseIpv4("10.0.0.5"), 22);
    expect(formatIpv4(s.network)).toBe("10.0.0.0");
    expect(formatIpv4(s.broadcast)).toBe("10.0.3.255");
    expect(formatIpv4(s.firstHost)).toBe("10.0.0.1");
    expect(formatIpv4(s.lastHost)).toBe("10.0.3.254");
    expect(formatIpv4(s.mask)).toBe("255.255.252.0");
    expect(formatIpv4(s.wildcard)).toBe("0.0.3.255");
    expect(s.total).toBe(1024);
    expect(s.usable).toBe(1022);
  });
  it("handles /0, /31 and /32", () => {
    const all = subnetInfo(parseIpv4("8.8.8.8"), 0);
    expect(formatIpv4(all.network)).toBe("0.0.0.0");
    expect(formatIpv4(all.broadcast)).toBe("255.255.255.255");
    expect(all.total).toBe(4294967296);
    expect(all.usable).toBe(4294967294);
    const p2p = subnetInfo(parseIpv4("192.168.0.7"), 31);
    expect(formatIpv4(p2p.firstHost)).toBe("192.168.0.6");
    expect(formatIpv4(p2p.lastHost)).toBe("192.168.0.7");
    expect(p2p.usable).toBe(2);
    const host = subnetInfo(parseIpv4("255.255.255.255"), 32);
    expect(host.usable).toBe(1);
    expect(formatIpv4(host.network)).toBe("255.255.255.255");
  });
  it("classifies addresses", () => {
    expect(ipClass(parseIpv4("10.1.1.1"))).toBe("A");
    expect(ipClass(parseIpv4("172.16.0.1"))).toBe("B");
    expect(ipClass(parseIpv4("192.168.0.1"))).toBe("C");
    expect(ipClass(parseIpv4("224.0.0.1"))).toMatch(/^D/);
    expect(ipType(parseIpv4("172.31.255.255")).scope).toBe("private");
    expect(ipType(parseIpv4("172.32.0.0")).scope).toBe("public");
    expect(ipType(parseIpv4("100.64.0.1")).label).toMatch(/Carrier-grade/);
    expect(ipType(parseIpv4("127.0.0.1")).label).toMatch(/Loopback/);
    expect(ipType(parseIpv4("203.0.113.9")).label).toMatch(/Documentation/);
    expect(ipType(parseIpv4("255.255.255.255")).label).toMatch(/broadcast/);
    expect(ipType(parseIpv4("8.8.8.8")).scope).toBe("public");
  });
  it("has a 33-row prefix table", () => {
    const t = prefixTable();
    expect(t).toHaveLength(33);
    expect(t[24]).toMatchObject({ mask: "255.255.255.0", wildcard: "0.0.0.255", total: 256, usable: 254 });
    expect(t[31].usable).toBe(2);
  });
});

describe("splitting", () => {
  it("splits by prefix", () => {
    const r = splitByPrefix(parseIpv4("192.168.0.0"), 24, 26);
    expect(r.count).toBe(4);
    expect(r.subnets.map((s) => `${formatIpv4(s.network)}/${s.prefix}`)).toEqual(["192.168.0.0/26", "192.168.0.64/26", "192.168.0.128/26", "192.168.0.192/26"]);
    expect(() => splitByPrefix(0, 24, 20)).toThrow();
  });
  it("splits into a count, rounding up to a power of two", () => {
    const r = splitIntoCount(parseIpv4("10.0.0.0"), 16, 5);
    expect(r.bits).toBe(3);
    expect(r.count).toBe(8);
    expect(r.subnets[1].prefix).toBe(19);
    expect(formatIpv4(r.subnets[1].network)).toBe("10.0.32.0");
    expect(() => splitIntoCount(0, 31, 4)).toThrow(/bits/);
  });
  it("sizes subnets for host counts", () => {
    expect(prefixForHosts(1)).toBe(32);
    expect(prefixForHosts(2)).toBe(31);
    expect(prefixForHosts(3)).toBe(29);
    expect(prefixForHosts(254)).toBe(24);
    expect(prefixForHosts(255)).toBe(23);
  });
  it("allocates VLSM largest first", () => {
    const rows = vlsm(parseIpv4("192.168.1.0"), 24, [
      { name: "Office", hosts: 20 },
      { name: "Servers", hosts: 100 },
      { name: "Link", hosts: 2 },
    ]);
    expect(rows.map((r) => `${r.name} ${formatIpv4(r.subnet.network)}/${r.subnet.prefix}`)).toEqual([
      "Servers 192.168.1.0/25",
      "Office 192.168.1.128/27",
      "Link 192.168.1.160/31",
    ]);
    expect(rows[0].wasted).toBe(26);
    expect(() => vlsm(parseIpv4("192.168.1.0"), 24, [{ name: "Big", hosts: 300 }])).toThrow(/more than/);
    expect(() => vlsm(parseIpv4("192.168.1.0"), 25, [{ name: "A", hosts: 100 }, { name: "B", hosts: 10 }])).toThrow(/Out of space/);
  });
});

describe("range to CIDR", () => {
  it("covers a range minimally", () => {
    expect(cidr(rangeToCidrs(parseIpv4("192.168.1.10"), parseIpv4("192.168.1.20")))).toEqual([
      "192.168.1.10/31",
      "192.168.1.12/30",
      "192.168.1.16/30",
      "192.168.1.20/32",
    ]);
    expect(cidr(rangeToCidrs(parseIpv4("10.0.0.0"), parseIpv4("10.0.0.255")))).toEqual(["10.0.0.0/24"]);
    expect(cidr(rangeToCidrs(0, 4294967295))).toEqual(["0.0.0.0/0"]);
    expect(cidr(rangeToCidrs(parseIpv4("1.1.1.1"), parseIpv4("1.1.1.1")))).toEqual(["1.1.1.1/32"]);
    expect(cidr(rangeToCidrs(parseIpv4("255.255.255.254"), 4294967295))).toEqual(["255.255.255.254/31"]);
    expect(() => rangeToCidrs(5, 4)).toThrow();
  });
});

describe("ip converter", () => {
  it("detects formats", () => {
    expect(detectIpv4("192.168.0.1")).toMatchObject({ value: 3232235521, format: "dotted" });
    expect(detectIpv4("3232235521")).toMatchObject({ value: 3232235521, format: "integer" });
    expect(detectIpv4("0xC0A80001")).toMatchObject({ value: 3232235521, format: "hex" });
    expect(detectIpv4("0xC0.0xA8.0x00.0x01")).toMatchObject({ value: 3232235521, format: "dotted-hex" });
    expect(detectIpv4("11000000.10101000.00000000.00000001")).toMatchObject({ value: 3232235521, format: "dotted-binary" });
    expect(detectIpv4("11000000101010000000000000000001")).toMatchObject({ value: 3232235521, format: "binary" });
    expect(detectIpv4("030052000001")).toMatchObject({ value: 3232235521, format: "octal" });
    expect(detectIpv4("::ffff:192.168.0.1")).toMatchObject({ value: 3232235521, format: "ipv4-mapped" });
    expect(detectIpv4("010.0.0.1").warning).toMatch(/octal/);
    expect(() => detectIpv4("4294967296")).toThrow(/larger/);
    expect(() => detectIpv4("hello")).toThrow();
  });
  it("prints every format", () => {
    const f = allFormats(3232235521);
    expect(f.hex).toBe("0xC0A80001");
    expect(f.dottedHex).toBe("0xC0.0xA8.0x00.0x01");
    expect(f.octal).toBe("030052000001");
    expect(f.dottedOctal).toBe("0300.0250.0000.0001");
    expect(f.dottedBinary).toBe("11000000.10101000.00000000.00000001");
    expect(f.ipv4MappedHex).toBe("::ffff:c0a8:1");
    expect(f.reverse).toBe("1.0.168.192.in-addr.arpa");
    expect(allFormats(0).integer).toBe("0");
    expect(allFormats(4294967295).hex).toBe("0xFFFFFFFF");
  });
});

describe("ipv6", () => {
  const c = (s: string) => compressIpv6(parseIpv6(s).value);
  it("compresses per RFC 5952", () => {
    expect(c("2001:0db8:0000:0000:0000:0000:0002:0001")).toBe("2001:db8::2:1");
    expect(c("2001:db8:0:1:1:1:1:1")).toBe("2001:db8:0:1:1:1:1:1"); // single zero group stays
    expect(c("2001:0:0:1:0:0:0:1")).toBe("2001:0:0:1::1"); // longest run wins
    expect(c("2001:db8:0:0:1:0:0:1")).toBe("2001:db8::1:0:0:1"); // tie → first
    expect(c("2001:DB8::ABCD")).toBe("2001:db8::abcd");
    expect(c("0:0:0:0:0:0:0:0")).toBe("::");
    expect(c("0:0:0:0:0:0:0:1")).toBe("::1");
    expect(c("fe80:0:0:0:0:0:0:0")).toBe("fe80::");
  });
  it("expands", () => {
    expect(expandIpv6(parseIpv6("::1").value)).toBe("0000:0000:0000:0000:0000:0000:0000:0001");
    expect(expandIpv6(parseIpv6("2001:db8::").value)).toBe("2001:0db8:0000:0000:0000:0000:0000:0000");
  });
  it("handles embedded IPv4, zones and brackets", () => {
    const p = parseIpv6("::ffff:192.0.2.128");
    expect(p.hadIpv4).toBe(true);
    expect(expandIpv6(p.value)).toBe("0000:0000:0000:0000:0000:ffff:c000:0280");
    expect(compressIpv6(p.value, true)).toBe("::ffff:192.0.2.128");
    expect(embeddedIpv4(p.value)).toBe("192.0.2.128");
    expect(parseIpv6("fe80::1%eth0").zone).toBe("eth0");
    expect(c("[2001:db8::1]")).toBe("2001:db8::1");
  });
  it("rejects invalid addresses", () => {
    expect(() => parseIpv6("2001:db8::1::2")).toThrow(/once/);
    expect(() => parseIpv6("1:2:3:4:5:6:7")).toThrow(/8 groups/);
    expect(() => parseIpv6("12345::")).toThrow(/1–4 hex/);
    expect(() => parseIpv6("1:2:3:4:5:6:7::8")).toThrow(/Too many/);
    expect(() => parseIpv6("192.168.0.1")).toThrow(/colons/);
    expect(() => parseIpv6("::ffff:300.1.1.1")).toThrow();
  });
  it("computes networks", () => {
    const n = ipv6Network(parseIpv6("2001:db8:abcd:12::1").value, 48);
    expect(compressIpv6(n.network)).toBe("2001:db8:abcd::");
    expect(compressIpv6(n.last)).toBe("2001:db8:abcd:ffff:ffff:ffff:ffff:ffff");
    expect(n.slash64s.toString()).toBe("65536");
    expect(groupDigits(n.count)).toBe("1,208,925,819,614,629,174,706,176");
    const all = ipv6Network(parseIpv6("::").value, 0);
    expect(all.count.toString()).toBe("340282366920938463463374607431768211456");
    const one = ipv6Network(parseIpv6("::1").value, 128);
    expect(one.count.toString()).toBe("1");
    expect(one.slash64s.toString()).toBe("0");
  });
  it("lists subnets", () => {
    const r = ipv6Subnets(parseIpv6("2001:db8::").value, 32, 48, BigInt(0), 3);
    expect(r.total.toString()).toBe("65536");
    expect(r.subnets.map((s) => compressIpv6(s.network))).toEqual(["2001:db8::", "2001:db8:1::", "2001:db8:2::"]);
    const later = ipv6Subnets(parseIpv6("2001:db8::").value, 32, 48, BigInt(65535), 10);
    expect(later.subnets).toHaveLength(1);
    expect(compressIpv6(later.subnets[0].network)).toBe("2001:db8:ffff::");
  });
  it("types and reverse names", () => {
    const t = (s: string) => ipv6Type(parseIpv6(s).value);
    expect(t("::")).toMatch(/Unspecified/);
    expect(t("::1")).toMatch(/Loopback/);
    expect(t("fe80::1")).toMatch(/Link-local/);
    expect(t("fd12:3456::1")).toMatch(/Unique local/);
    expect(t("ff02::1")).toMatch(/Multicast/);
    expect(t("2001:db8::1")).toMatch(/Documentation/);
    expect(t("2001:0:4136:e378::")).toMatch(/Teredo/);
    expect(t("2002:c000:204::1")).toMatch(/6to4/);
    expect(t("2606:4700::1111")).toMatch(/Global unicast/);
    expect(t("::ffff:1.2.3.4")).toMatch(/IPv4-mapped/);
    expect(embeddedIpv4(parseIpv6("2002:c000:0204::1").value)).toBe("192.0.2.4");
    expect(ipv6Reverse(parseIpv6("2001:db8::567:89ab").value)).toBe(
      "b.a.9.8.7.6.5.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.8.b.d.0.1.0.0.2.ip6.arpa"
    );
  });
});

describe("chmod", () => {
  it("octal ⇄ symbolic", () => {
    expect(toSymbolic(0o755)).toBe("rwxr-xr-x");
    expect(toSymbolic(0o644)).toBe("rw-r--r--");
    expect(toSymbolic(0o4755)).toBe("rwsr-xr-x");
    expect(toSymbolic(0o4644)).toBe("rwSr--r--");
    expect(toSymbolic(0o1777)).toBe("rwxrwxrwt");
    expect(toSymbolic(0o1776)).toBe("rwxrwxrwT");
    expect(toSymbolic(0o2775)).toBe("rwxrwsr-x");
    expect(toSymbolic(0)).toBe("---------");
    expect(parseSymbolic("rwxr-xr-x")).toBe(0o755);
    expect(parseSymbolic("drwxrwxrwt")).toBe(0o1777);
    expect(parseSymbolic("rwSr--r--")).toBe(0o4644);
    expect(() => parseSymbolic("rwxrwx")).toThrow();
    expect(parseOctal("0755")).toBe(0o755);
    expect(parseOctal("4755")).toBe(0o4755);
    expect(() => parseOctal("789")).toThrow();
    expect(toOctal(0o644)).toBe("644");
    expect(toOctal(0o4755)).toBe("4755");
    expect(toOctal(0o7)).toBe("007");
  });
  it("applies symbolic expressions", () => {
    expect(applySymbolic(0o644, "u+x")).toBe(0o744);
    expect(applySymbolic(0o777, "go-w")).toBe(0o755);
    expect(applySymbolic(0o755, "a=r")).toBe(0o444);
    expect(applySymbolic(0o644, "+x")).toBe(0o755);
    expect(applySymbolic(0o640, "o=u")).toBe(0o646);
    expect(applySymbolic(0o644, "u+x,g+w,o-r")).toBe(0o760);
    expect(applySymbolic(0o755, "u+s")).toBe(0o4755);
    expect(applySymbolic(0o777, "+t")).toBe(0o1777);
    expect(applySymbolic(0o644, "a+X")).toBe(0o644);
    expect(applySymbolic(0o644, "a+X", true)).toBe(0o755);
    expect(applySymbolic(0o4755, "u=rwx")).toBe(0o755);
    expect(applySymbolic(0o600, "g+r-w,o+rw")).toBe(0o646);
    expect(() => applySymbolic(0o644, "z+x")).toThrow();
  });
  it("umask defaults", () => {
    expect(umaskDefaults(0o022)).toEqual({ file: 0o644, dir: 0o755 });
    expect(umaskDefaults(0o077)).toEqual({ file: 0o600, dir: 0o700 });
    expect(umaskDefaults(0o002)).toEqual({ file: 0o664, dir: 0o775 });
  });
  it("explains", () => {
    expect(explain(0o750)[0]).toBe("Owner: read, write, execute.");
    expect(explain(0o750)[2]).toBe("Others: no access.");
    expect(explain(0o777).some((l) => l.startsWith("Warning"))).toBe(true);
  });
});
