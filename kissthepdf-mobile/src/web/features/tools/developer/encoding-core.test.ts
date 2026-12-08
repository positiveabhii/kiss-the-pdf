// Copied from kissthepdf-web/src/features/tools/developer/encoding-core.test.ts by scripts/sync-from-web.mjs (source sha256 40b160b9eb16).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import {
  base64ToBytes,
  bytesToBase64,
  dataUrlBytes,
  decodeCodes,
  encodeTextTo,
  htmlDecode,
  htmlEncode,
  parseCodes,
  parseDataUrl,
  sniffFileType,
  textToBase64,
  urlBreakdown,
  urlDecode,
  urlEncode,
  utf8Bytes,
  utf8Text,
} from "./encoding-core";

const text = (b: Uint8Array) => utf8Text(b).text;

describe("Base64 (RFC 4648 §10 test vectors)", () => {
  const vectors: [string, string][] = [
    ["", ""],
    ["f", "Zg=="],
    ["fo", "Zm8="],
    ["foo", "Zm9v"],
    ["foob", "Zm9vYg=="],
    ["fooba", "Zm9vYmE="],
    ["foobar", "Zm9vYmFy"],
  ];
  it.each(vectors)("encodes %j", (plain, b64) => expect(textToBase64(plain)).toBe(b64));
  it.each(vectors)("decodes %j", (plain, b64) => expect(text(base64ToBytes(b64))).toBe(plain));

  it("is UTF-8 correct", () => {
    expect(textToBase64("héllo ✓ 😀")).toBe("aMOpbGxvIOKckyDwn5iA");
    expect(text(base64ToBytes("aMOpbGxvIOKckyDwn5iA"))).toBe("héllo ✓ 😀");
  });

  it("supports the URL-safe alphabet and unpadded output", () => {
    const bytes = Uint8Array.from([0xfb, 0xff, 0xbf]);
    expect(bytesToBase64(bytes)).toBe("+/+/");
    expect(bytesToBase64(bytes, { urlSafe: true })).toBe("-_-_");
    expect(bytesToBase64(utf8Bytes("f"), { padding: false })).toBe("Zg");
    expect(Array.from(base64ToBytes("-_-_"))).toEqual([0xfb, 0xff, 0xbf]);
    expect(text(base64ToBytes("Zm9vYg"))).toBe("foob");
  });

  it("wraps at 76 characters for MIME and ignores whitespace when decoding", () => {
    const long = textToBase64("a".repeat(100), { wrap: 76 });
    expect(long.split("\n")[0]).toHaveLength(76);
    expect(text(base64ToBytes(long))).toBe("a".repeat(100));
    expect(text(base64ToBytes(" Zm9v\r\n YmFy "))).toBe("foobar");
  });

  it("round-trips every byte value", () => {
    const all = Uint8Array.from({ length: 256 }, (_, i) => i);
    expect(Array.from(base64ToBytes(bytesToBase64(all)))).toEqual(Array.from(all));
  });

  it("rejects invalid input with a position", () => {
    expect(() => base64ToBytes("Zm9v!mFy")).toThrow(/position 5/);
    expect(() => base64ToBytes("Zm9vY")).toThrow(/off by one/);
    expect(() => base64ToBytes("Zg===")).toThrow(/padding/);
    expect(() => base64ToBytes("Zm=9v")).toThrow(/padding in the middle/);
  });
});

describe("data URLs and file sniffing", () => {
  it("parses data URLs", () => {
    const d = parseDataUrl("data:image/png;base64,iVBORw0KGgo=")!;
    expect(d).toMatchObject({ mime: "image/png", base64: true, data: "iVBORw0KGgo=" });
    const t = parseDataUrl("data:,Hello%2C%20World")!;
    expect(t.mime).toBe("text/plain");
    expect(text(dataUrlBytes(t))).toBe("Hello, World");
    expect(parseDataUrl("hello")).toBeNull();
  });

  it("detects formats from magic bytes", () => {
    expect(sniffFileType(base64ToBytes("iVBORw0KGgo="))?.mime).toBe("image/png");
    expect(sniffFileType(Uint8Array.from([0xff, 0xd8, 0xff, 0xe0]))?.ext).toBe("jpg");
    expect(sniffFileType(utf8Bytes("GIF89a......"))?.mime).toBe("image/gif");
    expect(sniffFileType(utf8Bytes("RIFF\0\0\0\0WEBPVP8 "))?.mime).toBe("image/webp");
    expect(sniffFileType(utf8Bytes('<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg"/>'))?.mime).toBe("image/svg+xml");
    expect(sniffFileType(utf8Bytes("%PDF-1.7"))?.ext).toBe("pdf");
    expect(sniffFileType(utf8Bytes('{"a":1}'))?.ext).toBe("json");
    expect(sniffFileType(utf8Bytes("plain words"))).toBeNull();
  });
});

describe("URL encoding", () => {
  const s = "a b&c=d/é?😀!'()~";
  it("component mode matches encodeURIComponent", () => {
    expect(urlEncode(s, "component")).toBe("a%20b%26c%3Dd%2F%C3%A9%3F%F0%9F%98%80!'()~");
  });
  it("uri mode keeps reserved characters", () => {
    expect(urlEncode("https://x.dev/a b?q=é&r=1#top", "uri")).toBe("https://x.dev/a%20b?q=%C3%A9&r=1#top");
  });
  it("form mode matches URLSearchParams", () => {
    expect(urlEncode(s, "form")).toBe(new URLSearchParams({ x: s }).toString().slice(2));
  });
  it("decodes and round-trips", () => {
    for (const m of ["component", "uri", "form"] as const) expect(urlDecode(urlEncode(s, m), m)).toBe(s);
    expect(urlDecode("a+b", "form")).toBe("a b");
    expect(urlDecode("a+b", "component")).toBe("a+b");
  });
  it("explains malformed escapes", () => {
    expect(() => urlDecode("100%", "component")).toThrow(/position 4/);
    expect(() => urlDecode("%zz", "component")).toThrow(/two hex digits/);
    expect(() => urlDecode("%C3", "component")).toThrow(/UTF-8/);
    expect(() => urlEncode("\ud800", "component")).toThrow(/surrogate/);
  });
  it("breaks down a URL", () => {
    const b = urlBreakdown("https://example.com:8080/p%20q?a=1&b=x%20y#h")!;
    expect(b.params).toEqual([["a", "1"], ["b", "x y"]]);
    expect(b.parts.find((p) => p.part === "Path")?.value).toBe("/p q");
    expect(urlBreakdown("just text")).toBeNull();
  });
});

describe("HTML entities", () => {
  it("escapes only special characters", () => {
    expect(htmlEncode(`<a href="x">Tom & Jerry's</a> é`, "special", "named")).toBe("&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&#x27;s&lt;/a&gt; é");
  });
  it("escapes non-ASCII in each format", () => {
    expect(htmlEncode("café © 😀", "nonascii", "named")).toBe("caf&eacute; &copy; &#128512;");
    expect(htmlEncode("café © 😀", "nonascii", "decimal")).toBe("caf&#233; &#169; &#128512;");
    expect(htmlEncode("café © 😀", "nonascii", "hex")).toBe("caf&#xE9; &#xA9; &#x1F600;");
  });
  it("escapes everything for obfuscation", () => {
    expect(htmlEncode("a@b", "all", "decimal")).toBe("&#97;&#64;&#98;");
  });
  it("decodes named, decimal and hex references", () => {
    expect(htmlDecode("&lt;p&gt; &amp;amp; &eacute;&#233;&#xE9; &mdash; &hearts; &apos; &nbsp;").text).toBe("<p> &amp; ééé — ♥ ' \u00A0");
    expect(htmlDecode("&Alpha;&omega;&sigmaf;&euro;").text).toBe("Αωςۅ".replace("ۅ", "€"));
    const r = htmlDecode("&bogus; &amp;");
    expect(r.text).toBe("&bogus; &");
    expect(r.unknown).toEqual(["&bogus;"]);
    expect(htmlDecode("&#0;&#xD800;").text).toBe("��");
  });
  it("round-trips", () => {
    const s = `"Ünïcödé" <b>&</b> 'x' ∑ 😀`;
    for (const f of ["named", "decimal", "hex"] as const) expect(htmlDecode(htmlEncode(s, "nonascii", f)).text).toBe(s);
  });
});

describe("text ⇄ hex / binary / decimal / octal", () => {
  it("encodes UTF-8 bytes", () => {
    expect(encodeTextTo("Hi", { radix: 16, unit: "utf8", separator: " ", pad: true })).toBe("48 69");
    expect(encodeTextTo("é", { radix: 16, unit: "utf8", separator: " ", pad: true, upper: true, prefix: true })).toBe("0xC3 0xA9");
    expect(encodeTextTo("A", { radix: 2, unit: "utf8", separator: " ", pad: true })).toBe("01000001");
    expect(encodeTextTo("Hi", { radix: 8, unit: "utf8", separator: " ", pad: true })).toBe("110 151");
    expect(encodeTextTo("Hi!", { radix: 10, unit: "utf8", separator: ",", pad: false })).toBe("72,105,33");
  });
  it("encodes code points", () => {
    expect(encodeTextTo("é😀", { radix: 10, unit: "codepoint", separator: " " })).toBe("233 128512");
    expect(encodeTextTo("é😀", { radix: 16, unit: "codepoint", separator: " ", pad: true, upper: true })).toBe("00E9 1F600");
  });
  it("decodes with auto-detected separators and prefixes", () => {
    expect(decodeCodes("48 65 6c 6c 6f", 16, "utf8").text).toBe("Hello");
    expect(decodeCodes("48656C6C6F", 16, "utf8").text).toBe("Hello");
    expect(decodeCodes("0x48,0x69", 16, "utf8").text).toBe("Hi");
    expect(decodeCodes("\\x48\\x69", 16, "utf8").text).toBe("Hi");
    expect(decodeCodes("%C3%A9", 16, "utf8").text).toBe("é");
    expect(decodeCodes("48:69", 16, "utf8").text).toBe("Hi");
    expect(decodeCodes("0100100001101001", 2, "utf8").text).toBe("Hi");
    expect(decodeCodes("01001000 01101001", 2, "utf8").text).toBe("Hi");
    expect(decodeCodes("110 151", 8, "utf8").text).toBe("Hi");
    expect(decodeCodes("72 101 108 108 111", 10, "utf8").text).toBe("Hello");
    expect(decodeCodes("&#72;&#105;", 10, "codepoint").text).toBe("Hi");
    expect(decodeCodes("U+00E9 U+1F600", 16, "codepoint").text).toBe("é😀");
    expect(decodeCodes("240 159 152 128", 10, "utf8").text).toBe("😀");
  });
  it("round-trips emoji in every base", () => {
    const s = "Grüße, 世界 😀";
    for (const radix of [2, 8, 10, 16] as const)
      for (const unit of ["utf8", "codepoint"] as const)
        expect(decodeCodes(encodeTextTo(s, { radix, unit, separator: " ", pad: true }), radix, unit).text).toBe(s);
  });
  it("explains bad input", () => {
    expect(() => parseCodes("48 6G", 16, "utf8")).toThrow(/"G" is not a hex digit/);
    expect(() => parseCodes("0100100", 2, "utf8")).not.toThrow(); // 7 bits fit in one byte
    expect(() => parseCodes("010010000110100", 2, "utf8")).toThrow(/whole bytes/);
    expect(() => parseCodes("300", 10, "utf8")).toThrow(/255/);
    expect(decodeCodes("C3", 16, "utf8").valid).toBe(false);
  });
});
