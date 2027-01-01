import { describe, expect, it } from "vitest";
import { buildTable, DEFAULT_SQL_OPTIONS, generateSql, guessPrimaryKey, inferColumn, insertSql, jsonToRows, quoteIdent, quoteString, snakeCase, sqlTypeName, sqlValueType, type SqlOptions } from "./sql-core";
import { buildInClause, DEFAULT_IN_OPTIONS, splitList } from "./in-clause";

const opts = (o: Partial<SqlOptions> = {}): SqlOptions => ({ ...DEFAULT_SQL_OPTIONS, ...o });

describe("quoting", () => {
  it("quotes identifiers per dialect", () => {
    expect(quoteIdent("order date", "mysql")).toBe("`order date`");
    expect(quoteIdent('a"b', "postgresql")).toBe('"a""b"');
    expect(quoteIdent("a]b", "sqlserver")).toBe("[a]]b]");
  });
  it("escapes strings", () => {
    expect(quoteString("O'Brien", "postgresql")).toBe("'O''Brien'");
    expect(quoteString("C:\\temp", "mysql")).toBe("'C:\\\\temp'");
    expect(quoteString("C:\\temp", "postgresql")).toBe("'C:\\temp'");
    expect(quoteString("café", "sqlserver")).toBe("N'café'");
  });
  it("snake_cases names", () => {
    expect(snakeCase("Order Date")).toBe("order_date");
    expect(snakeCase("userID")).toBe("user_id");
    expect(snakeCase("2024 sales ($)")).toBe("c_2024_sales");
  });
});

describe("inference", () => {
  it("types single values", () => {
    expect(sqlValueType("42")).toBe("integer");
    expect(sqlValueType("3000000000")).toBe("bigint");
    expect(sqlValueType("00123")).toBe("text");
    expect(sqlValueType("12.50")).toBe("decimal");
    expect(sqlValueType("1e5")).toBe("float");
    expect(sqlValueType("yes")).toBe("boolean");
    expect(sqlValueType("2024-02-29")).toBe("date");
    expect(sqlValueType("2024-02-29 10:30:00")).toBe("datetime");
    expect(sqlValueType("29/02/2024")).toBe("text");
  });
  it("widens across a column and sizes decimals", () => {
    const c = inferColumn("price", ["1", "12.5", "", "100.25"]);
    expect(c.type).toBe("decimal");
    expect(c.nullable).toBe(true);
    expect(c.precision).toBe(5);
    expect(c.scale).toBe(2);
    expect(inferColumn("x", ["1", "abc"]).type).toBe("text");
    expect(inferColumn("d", ["2024-01-01", "2024-01-01T10:00"]).type).toBe("datetime");
  });
  it("maps types per dialect", () => {
    const c = inferColumn("name", ["Asha", "Ravi"]);
    expect(sqlTypeName(c, "mysql")).toBe("VARCHAR(32)");
    expect(sqlTypeName(c, "postgresql")).toBe("TEXT");
    expect(sqlTypeName(c, "sqlserver")).toBe("NVARCHAR(32)");
    expect(sqlTypeName(c, "sqlite")).toBe("TEXT");
    const b = inferColumn("ok", ["true", "false"]);
    expect(sqlTypeName(b, "sqlserver")).toBe("BIT");
    expect(sqlTypeName(b, "sqlite")).toBe("INTEGER");
  });
});

describe("statements", () => {
  const t = buildTable("people", ["id", "name", "active", "joined"], [
    ["1", "Asha", "true", "2024-01-05"],
    ["2", "O'Neil", "false", ""],
  ]);
  it("creates a table with primary key and NOT NULL", () => {
    expect(guessPrimaryKey(t.columns)).toBe("id");
    const sql = generateSql(t, opts({ primaryKey: "id", dropIfExists: true }));
    expect(sql).toBe(
      "DROP TABLE IF EXISTS `people`;\nCREATE TABLE `people` (\n  `id` INT PRIMARY KEY,\n  `name` VARCHAR(32) NOT NULL,\n  `active` BOOLEAN NOT NULL,\n  `joined` DATE\n);\n\n" +
        "INSERT INTO `people` (`id`, `name`, `active`, `joined`) VALUES\n  (1, 'Asha', TRUE, '2024-01-05'),\n  (2, 'O''Neil', FALSE, NULL);\n"
    );
  });
  it("uses 1/0 booleans and N'' strings on SQL Server, batches rows", () => {
    const sql = insertSql(t, opts({ dialect: "sqlserver", batchSize: 1, transaction: true }));
    expect(sql).toBe(
      "BEGIN TRANSACTION;\n\nINSERT INTO [people] ([id], [name], [active], [joined]) VALUES\n  (1, N'Asha', 1, '2024-01-05');\n\nINSERT INTO [people] ([id], [name], [active], [joined]) VALUES\n  (2, N'O''Neil', 0, NULL);\n\nCOMMIT;"
    );
  });
  it("caps SQL Server batches at 1000 rows", () => {
    const rows = Array.from({ length: 2500 }, (_, i) => [String(i)]);
    const sql = insertSql(buildTable("t", ["n"], rows), opts({ dialect: "sqlserver", batchSize: 5000 }));
    expect(sql.match(/INSERT INTO/g)?.length).toBe(3);
  });
  it("treats NULL tokens as NULL only when asked", () => {
    const tt = buildTable("t", ["v"], [["NULL"], ["x"]]);
    expect(insertSql(tt, opts())).toContain("(NULL)");
    const raw = buildTable("t", ["v"], [["NULL"], ["x"]], { nullTokens: false });
    expect(insertSql(raw, opts({ nullTokens: false }))).toContain("('NULL')");
  });
  it("supports schema-qualified table names and overrides", () => {
    const tt = buildTable("sales.orders", ["zip"], [["12345"]], { overrides: ["text"] });
    expect(insertSql(tt, opts({ dialect: "postgresql" }))).toBe('INSERT INTO "sales"."orders" ("zip") VALUES\n  (\'12345\');');
  });
});

describe("JSON input", () => {
  const data = [
    { id: 1, name: "Asha", address: { city: "Pune", pin: "411001" }, tags: ["a", "b"] },
    { id: 2, name: "Ravi", extra: true },
  ];
  it("keeps nested values as JSON", () => {
    const r = jsonToRows(data, "json");
    expect(r.headers).toEqual(["id", "name", "address", "tags", "extra"]);
    expect(r.jsonColumns).toEqual([false, false, true, true, false]);
    expect(r.rows[0][2]).toBe('{"city":"Pune","pin":"411001"}');
    expect(r.rows[1][2]).toBeNull();
    const t = buildTable("t", r.headers, r.rows, { jsonColumns: r.jsonColumns });
    expect(sqlTypeName(t.columns[2], "postgresql")).toBe("JSONB");
  });
  it("flattens nested objects to dot keys", () => {
    const r = jsonToRows(data, "flatten");
    expect(r.headers).toEqual(["id", "name", "address.city", "address.pin", "tags", "extra"]);
    expect(r.rows[0][3]).toBe("411001");
  });
  it("unwraps {data: [...]} and rejects bad shapes", () => {
    expect(jsonToRows({ data: [{ a: 1 }] }, "json").rows).toEqual([["1"]]);
    expect(() => jsonToRows([], "json")).toThrow(/empty/);
    expect(() => jsonToRows(5, "json")).toThrow(/array of objects/);
  });
});

describe("IN clause", () => {
  it("splits lists sensibly", () => {
    expect(splitList("a\nb, c\t'd'")).toEqual(["a", "b", "c", "d"]);
    expect(splitList("1 2 3")).toEqual(["1", "2", "3"]);
    expect(splitList("New York\nSan Jose")).toEqual(["New York", "San Jose"]);
  });
  it("keeps separators inside quoted values", () => {
    expect(splitList("'Smith, John', 'Doe; Jane'\n\"a\tb\"")).toEqual(["Smith, John", "Doe; Jane", "a\tb"]);
    expect(splitList("'New York' 'Boston'")).toEqual(["New York", "Boston"]);
    expect(splitList("'tis, O'Hara\n'90s")).toEqual(["'tis", "O'Hara", "'90s"]);
  });
  it("reads doubled quotes in quoted values", () => {
    expect(splitList("'O''Hara', \"6\"\" pipe\"")).toEqual(["O'Hara", '6" pipe']);
    expect(buildInClause("'O''Hara', 'Smith, John'", { ...DEFAULT_IN_OPTIONS, column: "name" }).sql).toBe("name IN ('O''Hara', 'Smith, John')");
  });
  it("leaves numbers unquoted in auto mode and dedupes", () => {
    const r = buildInClause("3\n1\n2\n3", { ...DEFAULT_IN_OPTIONS, sort: "asc" });
    expect(r.sql).toBe("id IN (1, 2, 3)");
    expect(r.duplicates).toBe(1);
  });
  it("quotes text and keeps leading zeros as text", () => {
    expect(buildInClause("O'Hara, 007", { ...DEFAULT_IN_OPTIONS, column: "" }).sql).toBe("('O''Hara', '007')");
  });
  it("chunks into OR-joined lists", () => {
    const r = buildInClause("1,2,3,4,5", { ...DEFAULT_IN_OPTIONS, chunk: 2, column: "user_id" });
    expect(r.sql).toBe("(user_id IN (1, 2)\n   OR user_id IN (3, 4)\n   OR user_id IN (5))");
    expect(r.chunks).toBe(3);
    const n = buildInClause("1,2,3", { ...DEFAULT_IN_OPTIONS, chunk: 2, negate: true });
    expect(n.sql).toBe("(id NOT IN (1, 2)\n  AND id NOT IN (3))");
  });
});
