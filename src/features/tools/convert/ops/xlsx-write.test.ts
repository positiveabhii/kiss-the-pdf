import JSZip from "jszip";
import { describe, expect, it } from "vitest";

import { columnName, sheetNames, writeXlsx, xmlText } from "./xlsx-write";

/** Read a sheet back: cell reference → { type, value }. */
async function readSheet(bytes: Uint8Array, n = 1) {
  const zip = await JSZip.loadAsync(bytes);
  const xml = await zip.file(`xl/worksheets/sheet${n}.xml`)!.async("string");
  const cells = new Map<string, { t: string; v: string; s?: string }>();
  for (const m of xml.matchAll(/<c r="([A-Z]+\d+)"([^>]*)>(.*?)<\/c>/g)) {
    const attrs = m[2];
    const t = /t="(\w+)"/.exec(attrs)?.[1] ?? "n";
    const s = /s="(\d+)"/.exec(attrs)?.[1];
    const v = t === "inlineStr" ? /<t[^>]*>(.*?)<\/t>/.exec(m[3])![1] : /<v>(.*?)<\/v>/.exec(m[3])![1];
    cells.set(m[1], { t, v, s });
  }
  return { zip, xml, cells };
}

describe("xlsx helpers", () => {
  it("names columns like Excel", () => {
    expect([0, 25, 26, 27, 51, 52, 701, 702].map(columnName)).toEqual(["A", "Z", "AA", "AB", "AZ", "BA", "ZZ", "AAA"]);
  });

  it("makes sheet names valid and unique", () => {
    expect(sheetNames(["Page 1", "a/b:c", "", "Page 1", "x".repeat(40)])).toEqual(["Page 1", "a b c", "Sheet3", "Page 1 (2)", "x".repeat(31)]);
  });

  it("escapes XML and drops forbidden control characters", () => {
    expect(xmlText('a<b & "c"\u0001')).toBe("a&lt;b &amp; &quot;c&quot;");
  });
});

describe("writeXlsx", () => {
  const rows = [
    ["Item", "Qty", "Price", "Share"],
    ["Paper <A4>", "4", "1,250.50", "12.5%"],
    ["ID", "00123", "(45)", "N/A"],
  ];

  it("writes a valid package with workbook, styles and sheet parts", async () => {
    const bytes = await writeXlsx([{ name: "Page 1", rows }], { boldFirstRow: true });
    const zip = await JSZip.loadAsync(bytes);
    for (const part of ["[Content_Types].xml", "_rels/.rels", "xl/workbook.xml", "xl/_rels/workbook.xml.rels", "xl/styles.xml", "xl/worksheets/sheet1.xml"]) {
      expect(zip.file(part), part).not.toBeNull();
    }
    expect(await zip.file("xl/workbook.xml")!.async("string")).toContain('<sheet name="Page 1" sheetId="1" r:id="rId1"/>');
  });

  it("stores numbers as numbers and everything else as text", async () => {
    const { cells, xml } = await readSheet(await writeXlsx([{ name: "S", rows }], { boldFirstRow: true }));
    expect(cells.get("A1")).toEqual({ t: "inlineStr", v: "Item", s: "1" });
    expect(cells.get("A2")?.v).toBe("Paper &lt;A4&gt;");
    expect(cells.get("B2")).toEqual({ t: "n", v: "4", s: undefined });
    expect(cells.get("C2")?.v).toBe("1250.5");
    expect(cells.get("D2")).toEqual({ t: "n", v: "0.125", s: "2" });
    // Leading zeros stay text; bracketed negatives become negative numbers.
    expect(cells.get("B3")).toMatchObject({ t: "inlineStr", v: "00123" });
    expect(cells.get("C3")?.v).toBe("-45");
    expect(xml).toContain('<dimension ref="A1:D3"/>');
  });

  it("can keep every cell as text", async () => {
    const { cells } = await readSheet(await writeXlsx([{ name: "S", rows }], { numbers: false }));
    expect(cells.get("B2")).toMatchObject({ t: "inlineStr", v: "4" });
  });

  it("writes one sheet per input", async () => {
    const bytes = await writeXlsx([
      { name: "Page 1", rows: [["a"]] },
      { name: "Page 2", rows: [["b"]] },
    ]);
    expect((await readSheet(bytes, 2)).cells.get("A1")?.v).toBe("b");
  });

  it("refuses an empty workbook", async () => {
    await expect(writeXlsx([])).rejects.toThrow();
  });
});
