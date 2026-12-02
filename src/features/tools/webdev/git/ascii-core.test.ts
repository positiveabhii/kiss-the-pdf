import { describe, expect, it } from "vitest";
import { bin, codesToText, hex, matchRow, oct, row, table, textToCodes } from "./ascii-core";

describe("rows", () => {
  it("describes control characters", () => {
    expect(row(0)).toMatchObject({ abbr: "NUL", name: "Null", caret: "^@", escape: "\\0", display: "^@", kind: "control" });
    expect(row(10)).toMatchObject({ abbr: "LF", escape: "\\n", entities: ["&NewLine;", "&#10;", "&#xA;"] });
    expect(row(27)).toMatchObject({ abbr: "ESC", caret: "^[" });
    expect(row(127)).toMatchObject({ abbr: "DEL", caret: "^?" });
  });
  it("gives printable characters their entities", () => {
    expect(row(65)).toMatchObject({ char: "A", kind: "upper", entities: ["&#65;", "&#x41;"] });
    expect(row(38).entities).toEqual(["&amp;", "&#38;", "&#x26;"]);
    expect(row(60).entities[0]).toBe("&lt;");
  });
  it("distinguishes Latin-1 and Windows-1252 in 128–159", () => {
    expect(row(128, "latin1")).toMatchObject({ abbr: "PAD", kind: "control" });
    expect(row(128, "cp1252")).toMatchObject({ char: "€", codePoint: 0x20ac, entities: ["&euro;", "&#8364;", "&#x20AC;"] });
    expect(row(129, "cp1252").kind).toBe("undefined");
    expect(row(150, "cp1252").char).toBe("–");
  });
  it("names Latin-1 letters", () => {
    expect(row(233, "latin1")).toMatchObject({ char: "é", entities: ["&eacute;", "&#233;", "&#xE9;"] });
    expect(row(255, "cp1252").entities[0]).toBe("&yuml;");
    expect(row(160).abbr).toBe("NBSP");
  });
  it("builds 128 or 256 rows", () => {
    expect(table(false, "ascii")).toHaveLength(128);
    expect(table(true, "cp1252")).toHaveLength(256);
  });
});

describe("number formats", () => {
  it("pads", () => {
    expect([hex(10), oct(8), bin(5)]).toEqual(["0A", "010", "00000101"]);
  });
});

describe("matchRow", () => {
  it("finds by char, number, hex, name and entity", () => {
    const rows = table(true, "cp1252");
    const find = (q: string) => rows.filter((r) => matchRow(r, q)).map((r) => r.code);
    expect(find("A")).toEqual([65]);
    expect(find("65")).toEqual([65]);
    expect(find("0x41")).toEqual([65]);
    expect(find("41h")).toEqual([65]);
    expect(find("line feed")).toEqual([10]);
    expect(find("&amp;")).toEqual([38]);
    expect(find("u+20ac")).toEqual([128]);
    expect(find("euro")).toEqual([128]);
    expect(find("eacute")).toEqual([201, 233]);
  });
});

describe("text ⇄ codes", () => {
  it("converts both ways", () => {
    expect(textToCodes("Hi!", 10).output).toBe("72 105 33");
    expect(textToCodes("Hi!", 16).output).toBe("48 69 21");
    expect(textToCodes("A", 2).output).toBe("01000001");
    expect(textToCodes("é😀", 10)).toEqual({ output: "233 128512", nonAscii: 2 });
    expect(codesToText("72, 105 33", 10)).toBe("Hi!");
    expect(codesToText("0x48 0x69", 16)).toBe("Hi");
    expect(codesToText("01000001", 2)).toBe("A");
    expect(() => codesToText("zz", 10)).toThrow(/not a valid decimal/);
  });
});
