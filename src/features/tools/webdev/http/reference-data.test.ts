import { describe, expect, it } from "vitest";
import { extensionsForType, MIME_PAIR_COUNT, MIME_TYPES, searchMime, sniffBytes, typesForExtension } from "./mime-data";
import { searchStatus, STATUS_CODES, classOf } from "./http-status-data";
import { HEADERS, searchHeaders } from "./http-headers-data";

describe("mime-data", () => {
  it("has a large table without duplicate type lines", () => {
    expect(MIME_PAIR_COUNT).toBeGreaterThan(400);
    const types = MIME_TYPES.map((m) => m.type);
    expect(new Set(types).size).toBe(types.length);
  });
  it("maps extensions to types, preferred first", () => {
    expect(typesForExtension(".PDF")).toEqual(["application/pdf"]);
    expect(typesForExtension("photo.final.jpeg")).toEqual(["image/jpeg"]);
    expect(typesForExtension("js")[0]).toBe("text/javascript");
    expect(typesForExtension("docx")).toEqual(["application/vnd.openxmlformats-officedocument.wordprocessingml.document"]);
    expect(typesForExtension("woff2")).toEqual(["font/woff2"]);
    expect(typesForExtension("nope")).toEqual([]);
  });
  it("maps types to extensions", () => {
    expect(extensionsForType("image/jpeg; charset=binary")).toContain("jpg");
    expect(extensionsForType("TEXT/HTML")).toEqual(["html", "htm", "shtml", "xhtml"]);
  });
  it("searches by extension or type", () => {
    expect(searchMime("webp")[0].type).toBe("image/webp");
    expect(searchMime("spreadsheet").length).toBeGreaterThan(3);
  });
  it("sniffs magic bytes", () => {
    const enc = (s: string) => new TextEncoder().encode(s);
    expect(sniffBytes(enc("%PDF-1.7\n"))?.type).toBe("application/pdf");
    expect(sniffBytes(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0]))?.type).toBe("image/png");
    expect(sniffBytes(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))?.type).toBe("image/jpeg");
    expect(sniffBytes(enc("\0\0\0\x20ftypavif"))?.type).toBe("image/avif");
    expect(sniffBytes(enc("\0\0\0\x18ftypisom"))?.type).toBe("video/mp4");
    expect(sniffBytes(new Uint8Array([0x50, 0x4b, 0x03, 0x04]))?.type).toBe("application/zip");
    expect(sniffBytes(enc("hello world"))).toBeNull();
  });
});

describe("status codes", () => {
  it("covers the codes people look for", () => {
    for (const c of [100, 103, 200, 204, 207, 208, 226, 301, 304, 308, 400, 401, 403, 404, 418, 421, 422, 425, 426, 428, 429, 431, 451, 500, 502, 503, 504, 506, 507, 508, 510, 511, 499, 520, 524]) {
      expect(STATUS_CODES.some((s) => s.code === c), String(c)).toBe(true);
    }
    const codes = STATUS_CODES.map((s) => s.code);
    expect(new Set(codes).size).toBe(codes.length);
  });
  it("searches by code, class and words", () => {
    expect(searchStatus("404").map((s) => s.code)).toEqual([404]);
    expect(searchStatus("5xx").every((s) => s.code >= 500 && !s.vendor)).toBe(true);
    expect(searchStatus("rate limit").map((s) => s.code)).toContain(429);
    expect(searchStatus("", "x").every((s) => classOf(s) === "x")).toBe(true);
  });
});

describe("headers", () => {
  it("has at least 80 unique headers", () => {
    expect(HEADERS.length).toBeGreaterThanOrEqual(80);
    const names = HEADERS.map((h) => h.name.toLowerCase());
    expect(new Set(names).size).toBe(names.length);
    for (const h of HEADERS) expect(h.example.toLowerCase().startsWith(h.name.toLowerCase() + ":"), h.name).toBe(true);
  });
  it("searches by task words and filters by direction", () => {
    expect(searchHeaders("clickjacking").map((h) => h.name)).toContain("X-Frame-Options");
    expect(searchHeaders("preflight").map((h) => h.name)).toContain("Access-Control-Request-Method");
    expect(searchHeaders("", "all", "request").some((h) => h.kind === "response")).toBe(false);
  });
});
