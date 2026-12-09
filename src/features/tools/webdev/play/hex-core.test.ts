import { describe, expect, it } from "vitest";
import { detectType, findAll, formatOffset, formatRow, hexDump, parseHexPattern, parseOffset, readNumbers, textPattern } from "./hex-core";

const bytes = (...b: number[]) => new Uint8Array(b);
const ascii = (s: string) => new TextEncoder().encode(s);

describe("formatting", () => {
  it("formats a full row like hexdump -C", () => {
    expect(formatRow(ascii("Hello, World!\n\0\x7f"), 0)).toBe("00000000  48 65 6C 6C 6F 2C 20 57  6F 72 6C 64 21 0A 00 7F  |Hello, World!...|");
  });
  it("pads a short last row", () => {
    const row = formatRow(ascii("ABC"), 0);
    expect(row.startsWith("00000000  41 42 43 ")).toBe(true);
    expect(row.endsWith("  |ABC|")).toBe(true);
    // Hex column keeps its full width (16 bytes × 3 chars incl. the mid gap) so the ASCII column lines up.
    expect(row.indexOf("|")).toBe(formatRow(new Uint8Array(16), 0).indexOf("|"));
  });
  it("widens offsets for files over 4 GB", () => {
    expect(formatOffset(16, 0x1_0000_0001)).toBe("000000010");
    expect(formatOffset(255)).toBe("000000FF");
  });
  it("dumps several rows", () => {
    expect(hexDump(new Uint8Array(20)).split("\n")).toHaveLength(2);
  });
});

describe("parseOffset", () => {
  it("accepts hex and decimal notations", () => {
    expect(parseOffset("0x1F")).toBe(31);
    expect(parseOffset("1fh")).toBe(31);
    expect(parseOffset("$ff")).toBe(255);
    expect(parseOffset("1_024")).toBe(1024);
    expect(parseOffset("31")).toBe(31);
  });
  it("rejects junk and negatives", () => {
    expect(parseOffset("")).toBeNull();
    expect(parseOffset("-4")).toBeNull();
    expect(parseOffset("0xZZ")).toBeNull();
  });
});

describe("search", () => {
  it("parses hex patterns with wildcards", () => {
    expect(parseHexPattern("89 50 4e 47")).toEqual([0x89, 0x50, 0x4e, 0x47]);
    expect(parseHexPattern("0x89,0x50 ?? 47")).toEqual([0x89, 0x50, null, 0x47]);
    expect(() => parseHexPattern("123")).toThrow(/odd/);
    expect(() => parseHexPattern("GG")).toThrow(/not a hex byte/);
  });
  it("finds overlapping matches", () => {
    expect(findAll(ascii("aaaa"), textPattern("aa"))).toEqual([0, 1, 2]);
  });
  it("supports wildcards and case-insensitive text", () => {
    expect(findAll(bytes(1, 2, 3, 1, 9, 3), [1, null, 3])).toEqual([0, 3]);
    expect(findAll(ascii("PDF pdf Pdf"), textPattern("PDF", true), 10, true)).toEqual([0, 4, 8]);
  });
  it("finds UTF-8 text", () => {
    expect(findAll(ascii("naïve café"), textPattern("café"))).toEqual([7]);
  });
  it("respects the limit and empty patterns", () => {
    expect(findAll(new Uint8Array(100), [0], 5)).toHaveLength(5);
    expect(findAll(new Uint8Array(3), [])).toEqual([]);
  });
});

describe("readNumbers", () => {
  it("reads little- and big-endian integers", () => {
    const n = readNumbers(bytes(0x01, 0x02, 0x03, 0x04, 0xff), 0);
    expect(n.uint16le).toBe(0x0201);
    expect(n.uint16be).toBe(0x0102);
    expect(n.uint32le).toBe(0x04030201);
    expect(n.uint32be).toBe(0x01020304);
    expect(readNumbers(bytes(0xff), 0).int8).toBe(-1);
    expect(readNumbers(bytes(0xff), 0).uint16le).toBeNull();
  });
});

describe("detectType", () => {
  it("recognises common signatures", () => {
    expect(detectType(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0))?.ext).toBe("png");
    expect(detectType(ascii("%PDF-1.7\n"))?.ext).toBe("pdf");
    expect(detectType(bytes(0x50, 0x4b, 0x03, 0x04))?.ext).toBe("zip");
    expect(detectType(bytes(0x7f, 0x45, 0x4c, 0x46, 2))?.ext).toBe("elf");
    expect(detectType(ascii("RIFF\x10\0\0\0WEBPVP8 "))?.ext).toBe("webp");
    expect(detectType(ascii("\0\0\0\x20ftypisom"))?.ext).toBe("mp4");
  });
  it("falls back to text detection", () => {
    expect(detectType(ascii("<!DOCTYPE html><html>"))?.ext).toBe("html");
    expect(detectType(ascii('{"a":1}'))?.ext).toBe("json");
    expect(detectType(ascii("hello\nworld"))?.ext).toBe("txt");
    expect(detectType(bytes(0, 1, 2, 3, 250))).toBeNull();
    expect(detectType(new Uint8Array(0))).toBeNull();
  });
});
