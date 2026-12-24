import type { Faker } from "@faker-js/faker";
import { serializeCsv } from "../csv/csv-core";
import { buildTable, generateSql, DEFAULT_SQL_OPTIONS, type ColumnOverride, type Dialect } from "../sql/sql-core";
import { IN_PERSON_TYPES, IN_PLACE_TYPES, indianPerson, indianPlace, indianValue, type IndianRow } from "./mock-india";
import { msg } from "@/i18n/msg";
import { makeTranslate, type Translate } from "@/i18n/format";

/**
 * Mock data: a schema of fields → seeded rows → JSON / CSV / SQL / TypeScript.
 * Faker is passed in (the component loads one locale lazily), so this file
 * stays pure and testable.
 */

/** Fills {placeholders} only; callers pass their `t` to get the page's language. */
const english: Translate = makeTranslate(undefined);

export type Kind = "number" | "string" | "boolean";

export type FieldType =
  | "id" | "uuid" | "sequence"
  | "firstName" | "lastName" | "fullName" | "email" | "username" | "phone" | "gender" | "jobTitle" | "company" | "department"
  | "street" | "city" | "state" | "country" | "countryCode" | "zip" | "latitude" | "longitude"
  | "datePast" | "dateFuture" | "birthdate" | "datetime" | "time"
  | "integer" | "float" | "price" | "boolean" | "enum" | "formula"
  | "product" | "color" | "url" | "domain" | "ip" | "word" | "sentence" | "paragraph" | "pattern"
  | "inFirstName" | "inLastName" | "inFullName" | "inPhone" | "inAddress" | "inCity" | "inState" | "inPin" | "pan" | "gstin" | "ifsc";

export type FieldDef = { value: FieldType; label: string; group: string; kind: Kind; params?: ("min" | "max" | "decimals" | "options" | "prefix" | "start" | "pattern")[] };

export const FIELD_TYPES: FieldDef[] = [
  { value: "id", label: msg("Row ID (1, 2, 3…)"), group: msg("IDs"), kind: "number" },
  { value: "uuid", label: msg("UUID"), group: msg("IDs"), kind: "string" },
  { value: "sequence", label: msg("Sequence with prefix"), group: msg("IDs"), kind: "string", params: ["prefix", "start"] },
  { value: "firstName", label: msg("First name"), group: msg("Person"), kind: "string" },
  { value: "lastName", label: msg("Last name"), group: msg("Person"), kind: "string" },
  { value: "fullName", label: msg("Full name"), group: msg("Person"), kind: "string" },
  { value: "email", label: msg("Email"), group: msg("Person"), kind: "string" },
  { value: "username", label: msg("Username"), group: msg("Person"), kind: "string" },
  { value: "phone", label: msg("Phone number"), group: msg("Person"), kind: "string" },
  { value: "gender", label: msg("Gender"), group: msg("Person"), kind: "string" },
  { value: "jobTitle", label: msg("Job title"), group: msg("Work"), kind: "string" },
  { value: "company", label: msg("Company"), group: msg("Work"), kind: "string" },
  { value: "department", label: msg("Department"), group: msg("Work"), kind: "string" },
  { value: "street", label: msg("Street address"), group: msg("Location"), kind: "string" },
  { value: "city", label: msg("City"), group: msg("Location"), kind: "string" },
  { value: "state", label: msg("State / region"), group: msg("Location"), kind: "string" },
  { value: "country", label: msg("Country"), group: msg("Location"), kind: "string" },
  { value: "countryCode", label: msg("Country code (ISO)"), group: msg("Location"), kind: "string" },
  { value: "zip", label: msg("ZIP / postcode"), group: msg("Location"), kind: "string" },
  { value: "latitude", label: msg("Latitude"), group: msg("Location"), kind: "number" },
  { value: "longitude", label: msg("Longitude"), group: msg("Location"), kind: "number" },
  { value: "datePast", label: msg("Date (past year)"), group: msg("Dates"), kind: "string" },
  { value: "dateFuture", label: msg("Date (next year)"), group: msg("Dates"), kind: "string" },
  { value: "birthdate", label: msg("Birthdate (age 18–80)"), group: msg("Dates"), kind: "string" },
  { value: "datetime", label: msg("Timestamp (ISO 8601)"), group: msg("Dates"), kind: "string" },
  { value: "time", label: msg("Time of day (HH:MM)"), group: msg("Dates"), kind: "string" },
  { value: "integer", label: msg("Integer in range"), group: msg("Numbers"), kind: "number", params: ["min", "max"] },
  { value: "float", label: msg("Decimal in range"), group: msg("Numbers"), kind: "number", params: ["min", "max", "decimals"] },
  { value: "price", label: msg("Price"), group: msg("Numbers"), kind: "number", params: ["min", "max"] },
  { value: "boolean", label: msg("Boolean"), group: msg("Numbers"), kind: "boolean" },
  { value: "enum", label: msg("One of a list"), group: msg("Numbers"), kind: "string", params: ["options"] },
  { value: "formula", label: msg("Calculated (a * b)"), group: msg("Numbers"), kind: "number", params: ["pattern", "decimals"] },
  { value: "product", label: msg("Product name"), group: msg("Commerce & web"), kind: "string" },
  { value: "color", label: msg("Colour name"), group: msg("Commerce & web"), kind: "string" },
  { value: "url", label: msg("URL"), group: msg("Commerce & web"), kind: "string" },
  { value: "domain", label: msg("Domain name"), group: msg("Commerce & web"), kind: "string" },
  { value: "ip", label: msg("IPv4 address"), group: msg("Commerce & web"), kind: "string" },
  { value: "word", label: msg("Word"), group: msg("Text"), kind: "string" },
  { value: "sentence", label: msg("Sentence"), group: msg("Text"), kind: "string" },
  { value: "paragraph", label: msg("Paragraph"), group: msg("Text"), kind: "string" },
  { value: "pattern", label: msg("Pattern (# digit, ? letter, * either)"), group: msg("Text"), kind: "string", params: ["pattern"] },
  { value: "inFirstName", label: msg("First name (India)"), group: msg("India (synthetic)"), kind: "string" },
  { value: "inLastName", label: msg("Last name (India)"), group: msg("India (synthetic)"), kind: "string" },
  { value: "inFullName", label: msg("Full name (India)"), group: msg("India (synthetic)"), kind: "string" },
  { value: "inPhone", label: msg("Mobile (+91)"), group: msg("India (synthetic)"), kind: "string" },
  { value: "inAddress", label: msg("Street address (India)"), group: msg("India (synthetic)"), kind: "string" },
  { value: "inCity", label: msg("City (India)"), group: msg("India (synthetic)"), kind: "string" },
  { value: "inState", label: msg("State (India)"), group: msg("India (synthetic)"), kind: "string" },
  { value: "inPin", label: msg("PIN code"), group: msg("India (synthetic)"), kind: "string" },
  { value: "pan", label: msg("PAN (format only)"), group: msg("India (synthetic)"), kind: "string" },
  { value: "gstin", label: msg("GSTIN (format + checksum)"), group: msg("India (synthetic)"), kind: "string" },
  { value: "ifsc", label: msg("IFSC (format only)"), group: msg("India (synthetic)"), kind: "string" },
];

export const fieldDef = (t: FieldType): FieldDef => FIELD_TYPES.find((f) => f.value === t) ?? FIELD_TYPES[0];

export type MockField = {
  key: string;
  name: string;
  type: FieldType;
  /** 0–100: share of rows left empty (null). */
  blankPct: number;
  min?: number;
  max?: number;
  decimals?: number;
  /** Comma-separated choices for "enum". */
  options?: string;
  prefix?: string;
  start?: number;
  /** "pattern": symbols to fill (# digit, ? letter, * either). "formula": `a * b` over earlier fields or numbers. */
  pattern?: string;
};

export const DEFAULT_FIELDS: MockField[] = [
  { key: "f1", name: "id", type: "id", blankPct: 0 },
  { key: "f2", name: "first_name", type: "firstName", blankPct: 0 },
  { key: "f3", name: "last_name", type: "lastName", blankPct: 0 },
  { key: "f4", name: "email", type: "email", blankPct: 0 },
  { key: "f5", name: "city", type: "city", blankPct: 0 },
  { key: "f6", name: "signup_date", type: "datePast", blankPct: 0 },
  { key: "f7", name: "plan", type: "enum", blankPct: 0, options: "free, pro, team" },
  { key: "f8", name: "active", type: "boolean", blankPct: 0 },
];

export type Row = Record<string, string | number | boolean | null>;

export const MAX_ROWS = 10000;

/** Fixed reference date so the same seed gives the same dates every day. */
export const REF_DATE = new Date("2026-01-01T00:00:00Z");

const isoDay = (d: Date) => d.toISOString().slice(0, 10);

/** Generates `count` rows. Same faker locale + seed + fields → identical output. */
export function generateRows(faker: Faker, fields: MockField[], count: number, seed: number): Row[] {
  faker.seed(seed);
  faker.setDefaultRefDate(REF_DATE);
  const n = Math.max(0, Math.min(MAX_ROWS, Math.floor(count) || 0));
  const rows: Row[] = [];
  // Indian names and places are only drawn when a field asks for them, so
  // other schemas keep exactly the rows they always had for a seed.
  const indianNames = fields.some((f) => IN_PERSON_TYPES.has(f.type));
  const indianPlaces = fields.some((f) => IN_PLACE_TYPES.has(f.type));
  for (let i = 0; i < n; i++) {
    // One person per row so first name, last name, email and username agree.
    const sex = faker.person.sexType();
    let first = faker.person.firstName(sex);
    let last = faker.person.lastName();
    let india: IndianRow | undefined;
    if (indianNames || indianPlaces) {
      const person = indianNames ? indianPerson(faker, sex) : undefined;
      if (person) [first, last] = [person.first, person.last];
      india = { place: indianPlace(faker), first, last, cache: {} };
    }
    const row: Row = {};
    for (const f of fields) {
      const blank = f.blankPct > 0 && faker.number.float({ min: 0, max: 100 }) < f.blankPct;
      const v = value(faker, f, i, { sex, first, last, india, row });
      row[f.name] = blank ? null : v;
    }
    rows.push(row);
  }
  return rows;
}

/** Splits enum options, reading an optional `=weight` suffix ("paid=70"). */
export function parseOptions(text: string): { value: string; weight: number }[] {
  return text
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => {
      const m = /^(.*\S)\s*=\s*(\d+(?:\.\d+)?)$/.exec(s);
      return m ? { value: m[1], weight: Number(m[2]) } : { value: s, weight: 1 };
    });
}

/** `a * b`, `a + 10`, `price - discount`: two operands (earlier field names or numbers) and one operator. */
export function evalFormula(expr: string, row: Row): number | null {
  const m = /^\s*(\S+)\s*([-+*/])\s*(\S+)\s*$/.exec(expr ?? "");
  if (!m) return null;
  const operand = (t: string) => {
    const n = Number(t);
    if (Number.isFinite(n)) return n;
    const v = row[t];
    return typeof v === "number" ? v : typeof v === "string" && v.trim() && Number.isFinite(Number(v)) ? Number(v) : NaN;
  };
  const a = operand(m[1]);
  const b = operand(m[3]);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  const r = m[2] === "+" ? a + b : m[2] === "-" ? a - b : m[2] === "*" ? a * b : b === 0 ? NaN : a / b;
  return Number.isFinite(r) ? r : null;
}

type PersonCtx = { sex: ReturnType<Faker["person"]["sexType"]>; first: string; last: string; india?: IndianRow; row: Row };

function value(faker: Faker, f: MockField, i: number, p: PersonCtx): string | number | boolean {
  const lo = Number.isFinite(f.min) ? (f.min as number) : 0;
  const hi = Number.isFinite(f.max) ? (f.max as number) : 100;
  const [min, max] = lo <= hi ? [lo, hi] : [hi, lo];
  switch (f.type) {
    case "id":
      return i + 1;
    case "uuid":
      return faker.string.uuid();
    case "sequence":
      return `${f.prefix ?? ""}${(Number.isFinite(f.start) ? (f.start as number) : 1) + i}`;
    case "firstName":
      return p.first;
    case "lastName":
      return p.last;
    case "fullName":
      return `${p.first} ${p.last}`;
    case "email":
      return faker.internet.email({ firstName: p.first, lastName: p.last }).toLowerCase();
    case "username":
      return faker.internet.username({ firstName: p.first, lastName: p.last }).toLowerCase();
    case "phone":
      return faker.phone.number();
    case "gender":
      return p.sex === "female" ? "Female" : p.sex === "male" ? "Male" : "Other";
    case "jobTitle":
      return faker.person.jobTitle();
    case "company":
      return faker.company.name();
    case "department":
      return faker.commerce.department();
    case "street":
      return faker.location.streetAddress();
    case "city":
      return faker.location.city();
    case "state":
      return faker.location.state();
    case "country":
      return faker.location.country();
    case "countryCode":
      return faker.location.countryCode();
    case "zip":
      return faker.location.zipCode();
    case "latitude":
      return faker.location.latitude({ precision: 6 });
    case "longitude":
      return faker.location.longitude({ precision: 6 });
    case "datePast":
      return isoDay(faker.date.past());
    case "dateFuture":
      return isoDay(faker.date.future());
    case "birthdate":
      return isoDay(faker.date.birthdate({ mode: "age", min: 18, max: 80 }));
    case "datetime":
      return faker.date.recent({ days: 365 }).toISOString();
    case "time":
      return `${String(faker.number.int({ min: 0, max: 23 })).padStart(2, "0")}:${String(faker.number.int({ min: 0, max: 59 })).padStart(2, "0")}`;
    case "integer":
      return faker.number.int({ min: Math.ceil(min), max: Math.floor(max) });
    case "float": {
      const d = Math.max(0, Math.min(10, Math.floor(f.decimals ?? 2)));
      return Number(faker.number.float({ min, max }).toFixed(d));
    }
    case "price":
      return Number(faker.commerce.price({ min: f.min ?? 1, max: f.max ?? 500 }));
    case "boolean":
      return faker.datatype.boolean();
    case "enum": {
      const opts = parseOptions(f.options ?? "");
      if (!opts.length) return "";
      return opts.some((o) => o.weight !== 1) ? faker.helpers.weightedArrayElement(opts.map((o) => ({ value: o.value, weight: o.weight }))) : faker.helpers.arrayElement(opts).value;
    }
    case "formula": {
      const r = evalFormula(f.pattern ?? "", p.row);
      if (r === null) return 0;
      const d = Math.max(0, Math.min(10, Math.floor(f.decimals ?? 2)));
      return Number(r.toFixed(d));
    }
    case "pattern":
      return faker.helpers.replaceSymbols(f.pattern || "###");
    case "product":
      return faker.commerce.productName();
    case "color":
      return faker.color.human();
    case "url":
      return faker.internet.url();
    case "domain":
      return faker.internet.domainName();
    case "ip":
      return faker.internet.ipv4();
    case "word":
      return faker.lorem.word();
    case "sentence":
      return faker.lorem.sentence();
    case "paragraph":
      return faker.lorem.paragraph();
    default:
      return p.india ? indianValue(faker, f.type, p.india) : "";
  }
}

// ------------------------------------------------------------------ outputs

export type OutputFormat = "json" | "csv" | "sql" | "ts";

export function toJson(rows: Row[], pretty = true): string {
  return JSON.stringify(rows, null, pretty ? 2 : undefined);
}

const cellText = (v: Row[string]) => (v === null ? "" : String(v));

export function toCsv(rows: Row[], fields: MockField[], delimiter = ","): string {
  return serializeCsv({ headers: fields.map((f) => f.name), rows: rows.map((r) => fields.map((f) => cellText(r[f.name]))) }, { delimiter, newline: "\n" });
}

export function toSql(rows: Row[], fields: MockField[], table: string, dialect: Dialect): string {
  const overrides: ColumnOverride[] = fields.map((f) => {
    const k = fieldDef(f.type).kind;
    if (k === "number") return "number";
    if (k === "boolean") return "boolean";
    return f.type === "datePast" || f.type === "dateFuture" || f.type === "birthdate" || f.type === "datetime" ? "date" : "text";
  });
  const t = buildTable(table, fields.map((f) => f.name), rows.map((r) => fields.map((f) => (r[f.name] === null ? null : String(r[f.name])))), { overrides, nullTokens: false });
  const pk = fields.find((f) => f.type === "id" || f.type === "uuid")?.name ?? "";
  return generateSql(t, { ...DEFAULT_SQL_OPTIONS, dialect, primaryKey: pk, nullTokens: false, batchSize: 500 });
}

const IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
const tsKey = (k: string) => (IDENT.test(k) ? k : JSON.stringify(k));

export function toTypeScript(rows: Row[], fields: MockField[], typeName = "Row"): string {
  const name = IDENT.test(typeName) ? typeName : "Row";
  const props = fields.map((f) => {
    const k = fieldDef(f.type).kind;
    return `  ${tsKey(f.name)}: ${k}${f.blankPct > 0 ? " | null" : ""};`;
  });
  const items = rows.map((r) => `  { ${fields.map((f) => `${tsKey(f.name)}: ${JSON.stringify(r[f.name])}`).join(", ")} },`);
  const varName = name.charAt(0).toLowerCase() + name.slice(1) + "s";
  return `export interface ${name} {\n${props.join("\n")}\n}\n\nexport const ${varName}: ${name}[] = [\n${items.join("\n")}\n];\n`;
}

/** Field names must be unique and non-empty; returns a message for the first problem. */
export function validateFields(fields: MockField[], t: Translate = english): string | null {
  if (!fields.length) return t("Add at least one field.");
  const seen = new Set<string>();
  for (const f of fields) {
    const n = f.name.trim();
    if (!n) return t("Every field needs a name.");
    if (seen.has(n)) return t("Two fields are both called \"{name}\". Field names must be unique.", { name: n });
    seen.add(n);
  }
  return null;
}
