import { describe, expect, it } from "vitest";
import { validateBarcode } from "@web/features/tools/everyday/barcode-core";
import { barcodeSvg, barRuns, CODE128_WIDTHS, code128Checksum, code128Values, code39Pattern, encodeBarcode, encodeCode128, encodeEan13, type EncodableFormat } from "./barcode-encode";

/**
 * Reference module strings produced by jsbarcode 3.12 (the website's encoder)
 * for the same inputs, so a code made in the app matches one made on the site.
 */
const JSBARCODE: [EncodableFormat, string, string][] = [
  ["EAN13", "4006381333931", "10100011010100111010111101111010001001011001101010100001010000101000010111010010000101100110101"],
  ["EAN13", "8901234567893", "10100010110100111001100100110110100001010001101010100111010100001000100100100011101001000010101"],
  ["EAN8", "96385074", "1010001011010111101111010110111010101001110111001010001001011100101"],
  ["UPC", "036000291452", "10100011010111101010111100011010001101000110101010110110011101001100110101110010011101101100101"],
  ["ITF14", "15400141288763", "101011100010100010111010101110001000111010001011101110100010001011101011100010001110101000111011101010111000100010001110001110101011101"],
  ["CODE39", "PART-0420", "10001011101110101011101110100010111010100010111011101010111000101010111011100010100010101110111010100011101110101010001110101110101110001010111010100011101110101000101110111010"],
  ["CODE128", "123456", "11010011100101100111001000101100011100010110100011011101100011101011"],
  ["CODE128", "Wikipedia", "11010010000111010001101000011010011000010010100001101001010011110010110010000100001001101000011010010010110000111100100101100011101011"],
];

/** Independent Code 128 decoder (modules → text) used to check any encoding the app picks. */
function decode128(modules: string): string {
  const widths: number[] = [];
  let i = 0;
  while (i < modules.length) {
    let j = i;
    while (j < modules.length && modules[j] === modules[i]) j++;
    widths.push(j - i);
    i = j;
  }
  const syms: number[] = [];
  let k = 0;
  while (k < widths.length) {
    const take = widths.length - k === 7 ? 7 : 6;
    const w = widths.slice(k, k + take).join("");
    const v = CODE128_WIDTHS.indexOf(w);
    if (v < 0) throw new Error(`bad symbol ${w}`);
    syms.push(v);
    k += take;
  }
  expect(syms.at(-1)).toBe(106);
  const data = syms.slice(0, -2);
  expect(code128Checksum(data)).toBe(syms.at(-2));
  let set = data[0] === 103 ? "A" : data[0] === 104 ? "B" : "C";
  let out = "";
  for (const v of data.slice(1)) {
    if (set === "C" && v < 100) out += String(v).padStart(2, "0");
    else if (v === 99) set = "C";
    else if (v === 100 && set !== "B") set = "B";
    else if (v === 101 && set !== "A") set = "A";
    else if (set === "A") out += String.fromCharCode(v < 64 ? v + 32 : v - 64);
    else out += String.fromCharCode(v + 32);
  }
  return out;
}

describe("barcode encoders", () => {
  it.each(JSBARCODE)("%s %s matches jsbarcode", (format, value, modules) => {
    // jsbarcode ends Code 39 with one extra space module (part of the quiet zone).
    expect(encodeBarcode(format, value).modules).toBe(format === "CODE39" ? modules.replace(/0$/, "") : modules);
  });

  it("Code 128 patterns are all 11 modules (stop 13) and unique", () => {
    CODE128_WIDTHS.slice(0, 106).forEach((w) => expect([...w].reduce((s, x) => s + Number(x), 0)).toBe(11));
    expect([...CODE128_WIDTHS[106]].reduce((s, x) => s + Number(x), 0)).toBe(13);
    expect(new Set(CODE128_WIDTHS).size).toBe(107);
  });

  it("Code 128 checksum (start B + Σ position × value, mod 103)", () => {
    // "PJJ123C" in set B: 104 + 48 + 2·42 + 3·42 + 4·17 + 5·18 + 6·19 + 7·35 = 879 → 879 mod 103 = 55.
    expect(code128Values("PJJ123C")).toEqual([104, 48, 42, 42, 17, 18, 19, 35, 55]);
  });

  it("Code 128 round-trips mixed text, long digit runs and control characters", () => {
    for (const s of ["KTP-2026-0042", "ABC1234567890", "12345", "1", "a1b2c3", "Order 0001234567 ok", "TAB\there", "x\nY\nz", "99", "~!@#$%^&*()_+{}|:\"<>?`"]) {
      expect(decode128(encodeCode128(s).modules)).toBe(s);
    }
  });

  it("Code 128 uses set C for long digit runs (shorter than set B)", () => {
    expect(code128Values("12345678")[0]).toBe(105);
    expect(encodeCode128("12345678").modules.length).toBeLessThan(11 * 10 + 13);
  });

  it("Code 39 characters have 9 elements, 3 of them wide", () => {
    for (const ch of "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-. $/+%*") {
      const p = code39Pattern(ch);
      expect(p).toHaveLength(15);
      expect(p.match(/1+|0+/g)).toHaveLength(9);
      expect(p.match(/111|000/g)).toHaveLength(3);
    }
    // Start/stop "*": narrow bar, wide space, narrow bar, narrow space, wide bar, narrow space, wide bar, narrow space, narrow bar.
    expect(code39Pattern("*")).toBe("100010111011101");
  });

  it("EAN-13 has 95 modules with guards and validates with the web's check digits", () => {
    const v = validateBarcode("EAN13", "400638133393");
    expect(v).toEqual({ ok: true, value: "4006381333931", note: "Check digit 1 added." });
    const e = encodeEan13("4006381333931");
    expect(e.modules).toHaveLength(95);
    expect(e.modules.slice(0, 3)).toBe("101");
    expect(e.modules.slice(45, 50)).toBe("01010");
  });

  it("rejects wrong lengths and characters", () => {
    expect(() => encodeBarcode("EAN13", "123")).toThrow(/13 digits/);
    expect(() => encodeBarcode("CODE39", "a*b")).toThrow();
    expect(() => encodeBarcode("CODE128", "café")).toThrow(/ASCII/);
  });

  it("draws an SVG with one rect per bar", () => {
    const e = encodeBarcode("EAN8", "96385074");
    const svg = barcodeSvg(e);
    expect(svg.startsWith("<svg")).toBe(true);
    expect((svg.match(/<rect /g) ?? []).length).toBe(barRuns(e.modules).length + 1);
    expect(svg).toContain(">96385074</text>");
  });
});
