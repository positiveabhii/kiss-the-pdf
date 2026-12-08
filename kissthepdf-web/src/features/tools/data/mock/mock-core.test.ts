import { describe, expect, it } from "vitest";
import { faker } from "@faker-js/faker/locale/en";
import { DEFAULT_FIELDS, FIELD_TYPES, generateRows, MAX_ROWS, toCsv, toJson, toSql, toTypeScript, validateFields, type MockField } from "./mock-core";

describe("generateRows", () => {
  it("is reproducible for the same seed and differs for another", () => {
    const a = generateRows(faker, DEFAULT_FIELDS, 20, 42);
    const b = generateRows(faker, DEFAULT_FIELDS, 20, 42);
    const c = generateRows(faker, DEFAULT_FIELDS, 20, 43);
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
  });
  it("keeps names and email consistent and ids sequential", () => {
    const rows = generateRows(faker, DEFAULT_FIELDS, 5, 1);
    rows.forEach((r, i) => {
      expect(r.id).toBe(i + 1);
      expect(String(r.email)).toMatch(/^[^@\s]+@[^@\s]+\.[a-z]+$/);
      expect(["free", "pro", "team"]).toContain(r.plan);
      expect(String(r.signup_date)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
  });
  it("respects ranges, decimals, blanks and the row cap", () => {
    const fields: MockField[] = [
      { key: "a", name: "n", type: "integer", blankPct: 0, min: 5, max: 7 },
      { key: "b", name: "x", type: "float", blankPct: 0, min: 0, max: 1, decimals: 3 },
      { key: "c", name: "e", type: "word", blankPct: 100 },
      { key: "d", name: "s", type: "sequence", blankPct: 0, prefix: "INV-", start: 1001 },
    ];
    const rows = generateRows(faker, fields, 200, 7);
    for (const r of rows) {
      expect(r.n as number).toBeGreaterThanOrEqual(5);
      expect(r.n as number).toBeLessThanOrEqual(7);
      expect(String(r.x).split(".")[1]?.length ?? 0).toBeLessThanOrEqual(3);
      expect(r.e).toBeNull();
    }
    expect(rows[2].s).toBe("INV-1003");
    expect(generateRows(faker, fields, MAX_ROWS + 50, 1).length).toBe(MAX_ROWS);
  });
  it("can generate every field type", () => {
    const fields = FIELD_TYPES.map((t, i) => ({ key: String(i), name: t.value, type: t.value, blankPct: 0, options: "a,b" }));
    const [row] = generateRows(faker, fields, 1, 3);
    for (const t of FIELD_TYPES) expect(row[t.value], t.value).not.toBeUndefined();
  });
});

describe("outputs", () => {
  const fields: MockField[] = [
    { key: "1", name: "id", type: "id", blankPct: 0 },
    { key: "2", name: "full name", type: "fullName", blankPct: 50 },
    { key: "3", name: "ok", type: "boolean", blankPct: 0 },
  ];
  const rows = [
    { id: 1, "full name": "Asha Rao", ok: true },
    { id: 2, "full name": null, ok: false },
  ];
  it("CSV", () => {
    expect(toCsv(rows, fields)).toBe("id,full name,ok\n1,Asha Rao,true\n2,,false");
  });
  it("JSON", () => {
    expect(JSON.parse(toJson(rows))).toEqual(rows);
  });
  it("SQL with typed columns", () => {
    const sql = toSql(rows, fields, "users", "postgresql");
    expect(sql).toContain('"id" INTEGER PRIMARY KEY');
    expect(sql).toContain('"ok" BOOLEAN NOT NULL');
    expect(sql).toContain("(1, 'Asha Rao', TRUE)");
    expect(sql).toContain("(2, NULL, FALSE)");
  });
  it("TypeScript", () => {
    expect(toTypeScript(rows, fields, "User")).toBe(
      'export interface User {\n  id: number;\n  "full name": string | null;\n  ok: boolean;\n}\n\nexport const users: User[] = [\n  { id: 1, "full name": "Asha Rao", ok: true },\n  { id: 2, "full name": null, ok: false },\n];\n'
    );
  });
  it("validates field names", () => {
    expect(validateFields([])).toMatch(/at least one/);
    expect(validateFields([fields[0], { ...fields[1], name: "id" }])).toMatch(/unique/);
    expect(validateFields(fields)).toBeNull();
  });
});
