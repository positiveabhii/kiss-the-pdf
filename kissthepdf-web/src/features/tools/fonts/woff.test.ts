import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fontNames, parseSfnt, sfntToWoff, sniffFont, woffToSfnt } from "./woff";

const lib = (p: string) => new Uint8Array(readFileSync(join(process.cwd(), "public/fonts/library", p)));

describe("WOFF 1.0 encoder", () => {
  for (const file of ["inter/Inter-Regular.ttf", "lora/Lora-Italic.ttf", "pacifico/Pacifico-Regular.ttf"]) {
    it(`round-trips ${file} table by table`, async () => {
      const ttf = lib(file);
      const src = parseSfnt(ttf);
      const woff = await sfntToWoff(ttf);
      const v = new DataView(woff.buffer);
      expect(sniffFont(woff)).toBe("woff");
      expect(v.getUint32(4)).toBe(0x00010000);
      expect(v.getUint32(8)).toBe(woff.length);
      expect(v.getUint16(12)).toBe(src.tables.length);
      expect(woff.length).toBeLessThan(ttf.length);

      const back = await woffToSfnt(woff);
      expect(back.flavor).toBe(src.flavor);
      expect(back.totalSfntSize).toBe(12 + 16 * src.tables.length + src.tables.reduce((s, t) => s + ((t.data.length + 3) & ~3), 0));
      const tags = back.tables.map((t) => t.tag);
      expect(tags).toEqual([...tags].sort());
      for (const t of src.tables) {
        const b = back.tables.find((x) => x.tag === t.tag)!;
        expect(b, t.tag).toBeDefined();
        expect(b.checksum).toBe(t.checksum);
        expect(Buffer.from(b.data).equals(Buffer.from(t.data)), t.tag).toBe(true);
      }
      for (let i = 0; i < back.tables.length; i++) expect(v.getUint32(44 + i * 20 + 4) % 4).toBe(0);
    });
  }

  it("reads font names", () => {
    expect(fontNames(lib("inter/Inter-Regular.ttf")).family).toBe("Inter");
    expect(fontNames(lib("lora/Lora-Italic.ttf")).style).toBe("Italic");
  });

  it("rejects files it can't convert with a clear message", async () => {
    await expect(sfntToWoff(new TextEncoder().encode("hello world"))).rejects.toThrow(/TrueType or OpenType/);
    await expect(sfntToWoff(lib("inter/preview/inter-latin-normal-100-900.woff2"))).rejects.toThrow(/already a web font/);
    await expect(sfntToWoff(lib("inter/Inter-Regular.ttf").subarray(0, 2000))).rejects.toThrow(/truncated/);
  });
});
