import { describe, expect, it } from "vitest";
import { scanCsv } from "./scan";
import { csvToJson } from "./csv-json";
import { collectColumns, flattenRecord, jsonToCsv, toRecords } from "./json-csv";
import { readDelimiter, reformatCsv } from "./reformat";
import { reportText, validateCsv } from "./validate-csv";

describe("scanCsv", () => {
  it("keeps raw row lengths, quoted newlines and start lines", () => {
    const s = scanCsv('a,b,c\n1,"two\nlines",3\n4,5\n');
    expect(s.delimiter).toBe(",");
    expect(s.records.map((r) => r.cells)).toEqual([["a", "b", "c"], ["1", "two\nlines", "3"], ["4", "5"]]);
    expect(s.records.map((r) => r.line)).toEqual([1, 2, 4]);
    expect(s.records[1].quoted).toEqual([false, true, false]);
    expect(s.newlines).toEqual({ crlf: 0, lf: 3, cr: 0 });
    expect(s.problems).toEqual([]);
  });

  it("unescapes doubled quotes and handles CRLF, BOM and semicolons", () => {
    const s = scanCsv('\uFEFFname;quote\r\nAda;"She said ""hi"""\r\n');
    expect(s.hadBom).toBe(true);
    expect(s.delimiter).toBe(";");
    expect(s.records[1].cells).toEqual(["Ada", 'She said "hi"']);
    expect(s.newlines.crlf).toBe(2);
  });

  it("reports stray, after-close and unclosed quotes with line numbers", () => {
    const s = scanCsv('a,b\nx"y"z,1\n"ok"z,2\n"open,3\n4,5', ",");
    expect(s.problems).toEqual([
      { line: 2, kind: "stray", field: 1 },
      { line: 3, kind: "after-close", field: 1 },
      { line: 4, kind: "unclosed", field: 1 },
    ]);
  });

  it("supports multi-character delimiters", () => {
    expect(scanCsv("a||b\n1||2", "||").records[1].cells).toEqual(["1", "2"]);
  });
});

describe("csvToJson", () => {
  const csv = "id,name,zip,active,score,note\n1,Ada,02139,true,9.5,\n2,Linus,10001,false,7,hi";

  it("builds typed objects; leading-zero ids stay strings; empty is null", () => {
    const r = csvToJson(csv, { indent: "min" });
    expect(JSON.parse(r.output)).toEqual([
      { id: 1, name: "Ada", zip: "02139", active: true, score: 9.5, note: null },
      { id: 2, name: "Linus", zip: "10001", active: false, score: 7, note: "hi" },
    ]);
    expect(r.rows).toBe(2);
  });

  it("keeps everything as text without type inference, and can omit empty cells", () => {
    const r = csvToJson(csv, { types: false, empty: "omit", indent: "min" });
    expect(JSON.parse(r.output)[0]).toEqual({ id: "1", name: "Ada", zip: "02139", active: "true", score: "9.5" });
  });

  it("keeps big integers as strings", () => {
    const r = csvToJson("id\n12345678901234567890", { indent: "min" });
    expect(r.output).toBe('[{"id":"12345678901234567890"}]');
  });

  it("nests dotted headers and turns numbered keys into arrays", () => {
    const r = csvToJson("name,address.city,address.zip,tags.0,tags.1\nAda,London,N1,a,b", { nested: true, indent: "min" });
    expect(JSON.parse(r.output)).toEqual([{ name: "Ada", address: { city: "London", zip: "N1" }, tags: ["a", "b"] }]);
  });

  it("outputs arrays with header row, keyed objects and JSON Lines", () => {
    expect(csvToJson("a,b\n1,x", { shape: "arrays", indent: "min" }).output).toBe('[["a","b"],[1,"x"]]');
    const keyed = csvToJson("code,name\nIN,India\nUS,USA\nIN,Bharat", { shape: "keyed", indent: "min" });
    expect(JSON.parse(keyed.output)).toEqual({ IN: { code: "IN", name: "Bharat" }, US: { code: "US", name: "USA" } });
    expect(keyed.warnings[0]).toMatch(/1 duplicate key/);
    expect(csvToJson("a,b\n1,x\n2,y", { jsonl: true }).output).toBe('{"a":1,"b":"x"}\n{"a":2,"b":"y"}');
  });

  it("names columns when there is no header row", () => {
    expect(csvToJson("1,2", { header: false, indent: "min" }).output).toBe('[{"Column 1":1,"Column 2":2}]');
  });
});

describe("jsonToCsv", () => {
  it("flattens nested objects and unions columns in first-seen order", () => {
    const r = jsonToCsv('[{"id":1,"user":{"name":"Ada","city":"London"}},{"id":2,"extra":"x, y"}]', { newline: "\n" });
    expect(r.output).toBe('id,user.name,user.city,extra\n1,Ada,London,\n2,,,"x, y"');
  });

  it("handles arrays as JSON, joined or indexed", () => {
    const rec = { tags: ["a", "b"], n: null, ok: true };
    expect(flattenRecord(rec)).toEqual({ tags: '["a","b"]', n: "", ok: "true" });
    expect(flattenRecord(rec, { arrays: "join" }).tags).toBe("a; b");
    expect(flattenRecord(rec, { arrays: "index" })).toMatchObject({ "tags.0": "a", "tags.1": "b" });
    expect(flattenRecord({ a: { b: 1 } }, { flatten: false })).toEqual({ a: '{"b":1}' });
  });

  it("accepts objects of objects, JSON Lines and arrays of arrays", () => {
    expect(toRecords({ x: { v: 1 }, y: { v: 2 } }).records).toEqual([{ key: "x", v: 1 }, { key: "y", v: 2 }]);
    expect(jsonToCsv('{"a":1}\n{"a":2}', { newline: "\n" }).output).toBe("a\n1\n2");
    expect(jsonToCsv('[["n","v"],["a",1]]', { newline: "\n" }).output).toBe("n,v\na,1");
  });

  it("keeps both values under repeated array headers", () => {
    const input = '[["item","price","price"],["Tea",3,4]]';
    expect(jsonToCsv(input, { newline: "\n" }).output).toBe("item,price,price (2)\nTea,3,4");
  });

  it("keeps cells past the header and avoids collisions with generated names", () => {
    const input = '[["column_2",""],["Tea",3],["Coffee",4,0],["Milk"]]';
    expect(jsonToCsv(input, { newline: "\n" }).output).toBe("column_2,column_2 (2),column_3\nTea,3,\nCoffee,4,0\nMilk,,");
  });

  it("preserves exact column names when selecting or excluding them", () => {
    const input = '[["Price","price","tax "],[12,15,3]]';
    expect(jsonToCsv(input, { columns: ["price"], newline: "\n" }).output).toBe("price\n15");
    expect(jsonToCsv(input, { exclude: ["tax "], newline: "\n" }).output).toBe("Price,price\n12,15");
  });

  it("leaves explicit names available when generating earlier headers", () => {
    const input = '[["","column_1","price","price","price (2)"],[0,1,2,3,4]]';
    expect(jsonToCsv(input, { newline: "\n" }).output).toBe("column_1 (2),column_1,price,price (3),price (2)\n0,1,2,3,4");
  });

  it("picks columns, delimiter, quoting and BOM", () => {
    const r = jsonToCsv('[{"a":1,"b":"x","c":3}]', { columns: ["c", "b"], delimiter: ";", quote: "all", bom: true, newline: "\n" });
    expect(r.output).toBe('\uFEFF"c";"b"\n"3";"x"');
    expect(collectColumns([{ b: "1" }, { a: "2", b: "3" }])).toEqual(["b", "a"]);
  });

  it("explains invalid input", () => {
    expect(() => jsonToCsv("[1,2,]")).toThrow(/line 1/);
    expect(() => jsonToCsv("42")).toThrow(/array or object/);
  });
});

describe("reformatCsv", () => {
  it("converts TSV to CSV, quoting cells that contain commas", () => {
    const r = reformatCsv("name\tcity\nAda\tLondon, UK\n", { from: "\t", to: ",", newline: "\n" });
    expect(r.output).toBe('name,city\nAda,"London, UK"');
    expect(r.from).toBe("\t");
  });

  it("converts CSV to TSV and detects the input delimiter", () => {
    expect(reformatCsv('a,b\n"x,y",2', { to: "\t", newline: "\n" }).output).toBe("a\tb\nx,y\t2");
  });

  it("trims, pads, removes empty rows, escapes formulas, writes CRLF and BOM", () => {
    const r = reformatCsv("a , b,c\n1,2\n,,\n=SUM(A1),-5,@x\n", { trim: true, pad: true, removeEmpty: true, escapeFormulas: true, bom: true });
    expect(r.output).toBe("\uFEFFa,b,c\r\n1,2,\r\n'=SUM(A1),-5,'@x");
    expect(r).toMatchObject({ rows: 3, removed: 1, padded: 1, trimmed: 2 });
  });

  it("quotes all or non-numeric cells", () => {
    expect(reformatCsv("a,1\nb,2.5", { quote: "nonnumeric", newline: "\n" }).output).toBe('"a",1\n"b",2.5');
    expect(reformatCsv("a,1", { quote: "all" }).output).toBe('"a","1"');
  });

  it("reads typed delimiters", () => {
    expect(readDelimiter("\\t")).toBe("\t");
    expect(readDelimiter("|")).toBe("|");
  });
});

describe("validateCsv", () => {
  it("passes a clean file", () => {
    const r = validateCsv("id,name\n1,Ada\n2,Linus\n");
    expect(r).toMatchObject({ valid: true, errors: 0, warnings: 0, rows: 2, columns: 2 });
    expect(reportText(r)).toMatch(/^VALID CSV/);
  });

  it("finds ragged rows, duplicate headers, quotes, blank lines and mixed endings", () => {
    const r = validateCsv('id,name,id\r\n1,Ada,3\n2,Linus\r\n\r\n3,"Grace,x\n');
    const codes = Object.fromEntries(r.groups.map((g) => [g.code, g]));
    expect(r.valid).toBe(false);
    expect(codes["header-duplicate"].examples[0].text).toBe('"id" is used by columns 1 and 3.');
    expect(codes["ragged"].examples[0]).toEqual({ line: 3, text: "Expected 3, found 2." });
    expect(codes["quote-unclosed"].examples[0].line).toBe(5);
    expect(codes["empty-line"].examples[0].line).toBe(4);
    expect(codes["newlines"]).toBeDefined();
  });

  it("flags text in a mostly numeric column and trailing delimiters", () => {
    const r = validateCsv("n,\n1,\n2,\n3,\n4,\nfive,\n6,\n");
    const codes = Object.fromEntries(r.groups.map((g) => [g.code, g]));
    expect(codes["type"].examples[0]).toMatchObject({ line: 6 });
    expect(codes["trailing-delimiter"]).toBeDefined();
    expect(codes["header-blank"]).toBeUndefined();
    expect(r.valid).toBe(true);
  });

  it("throws on empty input", () => {
    expect(() => validateCsv("  ")).toThrow();
  });
});
