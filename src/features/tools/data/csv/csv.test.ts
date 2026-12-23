import { describe, expect, it } from "vitest";
import {
  decodeBytes,
  detectDelimiter,
  inferColumnType,
  parseCsv,
  quoteCell,
  serializeCsv,
  toNumber,
  typedValue,
  uniqueHeaders,
  valueType,
} from "./csv-core";
import { computeView, nextSort } from "./view";
import {
  changeCase,
  dropEmptyColumns,
  dropEmptyRows,
  fillMissing,
  findReplace,
  mergeColumns,
  missingSummary,
  removeDuplicates,
  renameColumn,
  splitColumn,
  splitValue,
  toCase,
  trimCells,
} from "./ops";
import { exportTable } from "./export";
import { correlation, profileColumn } from "./profile";

const T = (csv: string) => {
  const { headers, rows } = parseCsv(csv);
  return { headers, rows };
};

describe("decodeBytes", () => {
  it("strips a UTF-8 BOM", () => {
    const r = decodeBytes(new Uint8Array([0xef, 0xbb, 0xbf, 0x61, 0x2c, 0x62]));
    expect(r).toEqual({ text: "a,b", encoding: "utf-8", hadBom: true });
  });
  it("decodes UTF-16LE with BOM", () => {
    const r = decodeBytes(new Uint8Array([0xff, 0xfe, 0x61, 0x00, 0xe9, 0x00]));
    expect(r.text).toBe("aé");
    expect(r.encoding).toBe("utf-16le");
  });
  it("falls back to Windows-1252 for invalid UTF-8", () => {
    // "café" in Windows-1252: 0xE9 alone is invalid UTF-8.
    const r = decodeBytes(new Uint8Array([0x63, 0x61, 0x66, 0xe9]));
    expect(r.encoding).toBe("windows-1252");
    expect(r.text).toBe("café");
  });
});

describe("detectDelimiter", () => {
  it("finds comma, semicolon, tab and pipe", () => {
    expect(detectDelimiter("a,b,c\n1,2,3")).toBe(",");
    expect(detectDelimiter("a;b;c\n1,5;2,5;3")).toBe(";");
    expect(detectDelimiter("a\tb\n1\t2")).toBe("\t");
    expect(detectDelimiter("a|b|c\n1|2|3")).toBe("|");
  });
  it("ignores delimiters inside quotes", () => {
    expect(detectDelimiter('name;note\n"Smith, J";"a, b, c"\n"Lee";"x"')).toBe(";");
  });
  it("defaults to comma for a single column", () => {
    expect(detectDelimiter("name\nAda\nGrace")).toBe(",");
  });
});

describe("parseCsv", () => {
  it("parses quotes, embedded newlines and escaped quotes", () => {
    const p = parseCsv('id,text\r\n1,"Hello, ""world""\nline 2"\r\n2,plain');
    expect(p.headers).toEqual(["id", "text"]);
    expect(p.rows).toEqual([
      ["1", 'Hello, "world"\nline 2'],
      ["2", "plain"],
    ]);
    expect(p.newline).toBe("\r\n");
  });
  it("pads ragged rows and counts them", () => {
    const p = parseCsv("a,b,c\n1,2\n3,4,5,6");
    expect(p.headers).toEqual(["a", "b", "c", "Column 4"]);
    expect(p.rows).toEqual([
      ["1", "2", "", ""],
      ["3", "4", "5", "6"],
    ]);
    expect(p.ragged).toBe(2);
  });
  it("names blank and duplicate headers", () => {
    expect(uniqueHeaders(["id", "", "id", "ID", "id (2)"])).toEqual(["id", "Column 2", "id (2)", "ID (3)", "id (2) (2)"]);
  });
  it("supports no header row and emoji", () => {
    const p = parseCsv("😀,é\n1,2", { header: false });
    expect(p.headers).toEqual(["Column 1", "Column 2"]);
    expect(p.rows[0]).toEqual(["😀", "é"]);
  });
  it("reports an unclosed quote", () => {
    const p = parseCsv('a,b\n1,"oops\n2,3');
    expect(p.issues.length).toBeGreaterThan(0);
    expect(p.issues[0].code).toBe("MissingQuotes");
  });
  it("handles empty input", () => {
    expect(parseCsv("")).toMatchObject({ headers: [], rows: [] });
  });
});

describe("serialize", () => {
  it("quotes only when needed by default", () => {
    expect(quoteCell('say "hi"', ",")).toBe('"say ""hi"""');
    expect(quoteCell("a,b", ",")).toBe('"a,b"');
    expect(quoteCell("a,b", "\t")).toBe("a,b");
    expect(quoteCell("plain", ",", "all")).toBe('"plain"');
    expect(quoteCell("12.5", ",", "nonnumeric")).toBe("12.5");
    expect(quoteCell("=SUM(A1)", ",", "minimal", true)).toBe("'=SUM(A1)");
    expect(quoteCell("-5", ",", "minimal", true)).toBe("-5");
  });
  it("round-trips through parse", () => {
    const t = { headers: ["a", "b"], rows: [["1", "x,y"], ["2", 'q"\nr']] };
    const csv = serializeCsv(t);
    expect(csv).toBe('a,b\r\n1,"x,y"\r\n2,"q""\nr"');
    expect(T(csv)).toEqual(t);
  });
});

describe("types", () => {
  it("classifies values", () => {
    expect(valueType("42")).toBe("integer");
    expect(valueType("-3.5e2")).toBe("number");
    expect(valueType("1,234.50")).toBe("number");
    expect(valueType("007")).toBe("string");
    expect(valueType("Yes")).toBe("boolean");
    expect(valueType("2026-12-02")).toBe("date");
    expect(valueType("02/12/2026")).toBe("date");
    expect(valueType("hello")).toBe("string");
  });
  it("infers a column type, ignoring missing markers", () => {
    expect(inferColumnType(["1", "2", "", "N/A"])).toBe("integer");
    expect(inferColumnType(["1", "2.5"])).toBe("number");
    expect(inferColumnType(["1", "x"])).toBe("string");
    expect(inferColumnType(["", "null"])).toBe("empty");
  });
  it("parses numbers", () => {
    expect(toNumber(" 1,234,567.8 ")).toBe(1234567.8);
    expect(toNumber("1,23")).toBeNaN();
    expect(toNumber("")).toBeNaN();
  });
  it("types values for JSON", () => {
    expect(typedValue("3")).toBe(3);
    expect(typedValue("TRUE")).toBe(true);
    expect(typedValue("")).toBeNull();
    expect(typedValue("0042")).toBe("0042");
    expect(typedValue("12345678901234567890")).toBe("12345678901234567890");
  });
});

const people = () =>
  T(`name,age,city
Ada,36,London
grace,85,New York
Linus,,Helsinki
Ada,36,London
Bob,9,london`);

describe("computeView", () => {
  it("filters, searches and sorts numerically with blanks last", () => {
    const t = people();
    expect(computeView(t, { filters: [{ col: 2, op: "equals", value: "london" }] })).toEqual([0, 3, 4]);
    expect(computeView(t, { filters: [{ col: 1, op: "gt", value: "30" }] })).toEqual([0, 1, 3]);
    expect(computeView(t, { search: "york" })).toEqual([1]);
    expect(computeView(t, { sort: [{ col: 1, dir: "asc" }] })).toEqual([4, 0, 3, 1, 2]);
    expect(computeView(t, { sort: [{ col: 1, dir: "desc" }] })).toEqual([1, 0, 3, 4, 2]);
    expect(computeView(t, { filters: [{ col: 1, op: "empty", value: "" }, { col: 0, op: "starts", value: "b" }], match: "any" })).toEqual([2, 4]);
  });
  it("sorts text naturally", () => {
    const t = T("f\nfile10\nfile2\nFile1");
    expect(computeView(t, { sort: [{ col: 0, dir: "asc" }] })).toEqual([2, 1, 0]);
  });
  it("rejects an invalid regex with a clear message", () => {
    expect(() => computeView(people(), { filters: [{ col: 0, op: "regex", value: "(" }] })).toThrow(/not a valid regular expression/);
  });
  it("cycles sort keys", () => {
    expect(nextSort([], 1, false)).toEqual([{ col: 1, dir: "asc" }]);
    expect(nextSort([{ col: 1, dir: "asc" }], 1, false)).toEqual([{ col: 1, dir: "desc" }]);
    expect(nextSort([{ col: 1, dir: "desc" }], 1, false)).toEqual([]);
    expect(nextSort([{ col: 1, dir: "asc" }], 2, true)).toEqual([{ col: 1, dir: "asc" }, { col: 2, dir: "asc" }]);
  });
});

describe("cleaning ops", () => {
  it("removes duplicates with options", () => {
    const t = people();
    expect(removeDuplicates(t).table.rows.length).toBe(4);
    const byCity = removeDuplicates(t, { cols: [2], ignoreCase: true });
    expect(byCity.table.rows.map((r) => r[0])).toEqual(["Ada", "grace", "Linus"]);
    const keepLast = removeDuplicates(t, { cols: [2], ignoreCase: true, keep: "last" });
    expect(keepLast.table.rows.map((r) => r[0])).toEqual(["grace", "Linus", "Bob"]);
    expect(byCity.message).toBe("Removed 2 duplicate rows.");
  });
  it("trims and changes case, sharing untouched rows", () => {
    const t = T("a,b\n  x ,y\nz,w");
    const r = trimCells(t);
    expect(r.table.rows).toEqual([["x", "y"], ["z", "w"]]);
    expect(r.table.rows[1]).toBe(t.rows[1]);
    expect(toCase("hello wORLD-wide o'neil", "title")).toBe("Hello World-Wide O'Neil");
    expect(toCase("HELLO. how are you? fine", "sentence")).toBe("Hello. How are you? Fine");
    expect(changeCase(t, [1], "upper").table.rows[0][1]).toBe("Y");
  });
  it("finds and replaces (literal, regex, whole cell)", () => {
    const t = T("a\nfoo.bar\nfoo\nFOO");
    expect(findReplace(t, undefined, ".", "$").table.rows.map((r) => r[0])).toEqual(["foo$bar", "foo", "FOO"]);
    expect(findReplace(t, undefined, "^f(o+)", "x$1", { regex: true, matchCase: true }).table.rows.map((r) => r[0])).toEqual(["xoo.bar", "xoo", "FOO"]);
    expect(findReplace(t, undefined, "foo", "baz", { wholeCell: true }).table.rows.map((r) => r[0])).toEqual(["foo.bar", "baz", "baz"]);
  });
  it("drops empty rows and columns", () => {
    const t = T("a,b,c\n1,,\n,,\n2,,N/A");
    expect(dropEmptyRows(t).table.rows.length).toBe(2);
    const dc = dropEmptyColumns(t, false);
    expect(dc.table.headers).toEqual(["a"]);
    expect(dc.message).toBe("Removed 2 empty columns: b, c.");
  });
  it("renames columns safely", () => {
    const t = people();
    expect(renameColumn(t, 0, "Full name").table.headers[0]).toBe("Full name");
    expect(() => renameColumn(t, 0, "AGE")).toThrow(/already a column/);
  });
  it("splits with a limit and merges back", () => {
    expect(splitValue("a, b, c", { separator: ",", limit: 2 })).toEqual(["a", "b, c"]);
    expect(splitValue("a1b22c", { separator: "\\d+", regex: true })).toEqual(["a", "b", "c"]);
    const t = T('name,id\n"Lovelace, Ada",1\nTuring,2');
    const s = splitColumn(t, 0, { separator: ",", names: ["last", "first"] });
    expect(s.table.headers).toEqual(["last", "first", "id"]);
    expect(s.table.rows).toEqual([["Lovelace", "Ada", "1"], ["Turing", "", "2"]]);
    const m = mergeColumns(s.table, [1, 0], { separator: " ", name: "full", skipEmpty: true });
    expect(m.table.headers).toEqual(["full", "id"]);
    expect(m.table.rows).toEqual([["Ada Lovelace", "1"], ["Turing", "2"]]);
    const keep = mergeColumns(s.table, [0, 1], { separator: "-", keepOriginals: true });
    expect(keep.table.headers).toEqual(["last", "first", "last first", "id"]);
  });
  it("summarises and fills missing values", () => {
    const t = T("x,y\n1,a\n,b\n3,\nNA,b");
    expect(missingSummary(t).map((m) => m.missing)).toEqual([2, 1]);
    expect(fillMissing(t, [0], "mean").table.rows.map((r) => r[0])).toEqual(["1", "2", "3", "2"]);
    expect(fillMissing(t, [0], "previous").table.rows.map((r) => r[0])).toEqual(["1", "1", "3", "3"]);
    expect(fillMissing(t, [1], "mode").table.rows.map((r) => r[1])).toEqual(["a", "b", "b", "b"]);
    expect(fillMissing(t, undefined, "value", "0").changed).toBe(3);
  });
});

describe("export", () => {
  it("exports the visible view as CSV, TSV and typed JSON", () => {
    const t = T("id,zip,ok\n2,007,true\n1,10,false");
    expect(exportTable(t, [1, 0], [0, 2], "csv")).toBe("id,ok\r\n1,false\r\n2,true");
    expect(exportTable(t, [0], [0, 1], "tsv")).toBe("id\tzip\n2\t007");
    expect(JSON.parse(exportTable(t, [0, 1], [0, 1, 2], "json"))).toEqual([
      { id: 2, zip: "007", ok: true },
      { id: 1, zip: "10", ok: false },
    ]);
  });
});

describe("profileColumn", () => {
  it("computes numeric stats", () => {
    const t = T("v\n1\n2\n3\n4\n100\n\nN/A\n ");
    const p = profileColumn(t, 0);
    expect(p.type).toBe("integer");
    expect(p.count).toBe(7);
    expect(p.missing).toBe(2);
    expect(p.unique).toBe(5);
    expect(p.numeric).toMatchObject({ min: 1, max: 100, mean: 22, median: 3, sum: 110 });
    expect(p.numeric!.outliers).toBe(1);
    expect(p.numeric!.sd).toBeCloseTo(43.617656975, 6);
  });
  it("computes text stats", () => {
    const t = T("c\nred\nblue\nred\n");
    const p = profileColumn(t, 0);
    expect(p.type).toBe("string");
    expect(p.top[0]).toEqual({ value: "red", count: 2 });
    expect(p.text).toMatchObject({ minLength: 3, maxLength: 4 });
  });
});

describe("correlation", () => {
  it("preserves a linear relationship with a large offset on either axis", () => {
    const t = T("x,y\n1000000001,5\n1000000002,4\n1000000003,3\n1000000004,2\n1000000005,1");
    expect(correlation(t, 0, 1).r).toBeCloseTo(-1);
    expect(correlation(t, 1, 0).r).toBeCloseTo(-1);
  });
  it("is symmetric for noisy timestamp data", () => {
    const t = T("x,y\n1700000000000,1\n1700000000001,3\n1700000000002,2\n1700000000003,4");
    expect(correlation(t, 0, 1).r).toBeCloseTo(0.8, 10);
    expect(correlation(t, 0, 1)).toEqual(correlation(t, 1, 0));
  });
  it("counts only complete pairs and keeps constant columns undefined", () => {
    const t = T("x,y,z\n1,2,7\n2,,7\n3,6,7\nNA,8,7\n5,10,7");
    expect(correlation(t, 0, 1)).toEqual({ r: 1, n: 3 });
    expect(correlation(t, 1, 2).r).toBeNaN();
    expect(correlation(T("x,y\n1,2\n2,4"), 0, 1).r).toBeNaN();
  });
});
