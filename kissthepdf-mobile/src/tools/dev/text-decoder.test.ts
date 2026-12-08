import { describe, expect, it } from "vitest";
import { decodeUtf8 } from "./text-decoder";

const enc = (s: string) => new TextEncoder().encode(s);

describe("decodeUtf8", () => {
  it("matches the platform decoder on valid text", () => {
    for (const s of ["", "hello", "wörld", "€5 — ©", "𝐊𝐢𝐬𝐬 😀", "हिन्दी"]) expect(decodeUtf8(enc(s))).toBe(s);
  });
  it("strips a BOM unless asked not to", () => {
    const b = new Uint8Array([0xef, 0xbb, 0xbf, 0x41]);
    expect(decodeUtf8(b)).toBe("A");
    expect(decodeUtf8(b, false, true)).toBe("﻿A");
  });
  it("replaces invalid bytes like the platform decoder", () => {
    const cases = [
      [0xff, 0x41],
      [0xc3],
      [0xe2, 0x82],
      [0xed, 0xa0, 0x80],
      [0xf0, 0x9f, 0x98, 0x41],
      [0xc0, 0xaf],
    ];
    for (const c of cases) {
      const b = new Uint8Array(c);
      expect(decodeUtf8(b)).toBe(new TextDecoder().decode(b));
    }
  });
  it("throws in fatal mode", () => {
    expect(() => decodeUtf8(new Uint8Array([0xff]), true)).toThrow(TypeError);
  });
});
