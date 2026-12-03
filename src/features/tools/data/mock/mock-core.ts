import type { Faker } from "@faker-js/faker";
import { serializeCsv } from "../csv/csv-core";
import { buildTable, generateSql, DEFAULT_SQL_OPTIONS, type ColumnOverride, type Dialect } from "../sql/sql-core";
import { IN_PERSON_TYPES, IN_PLACE_TYPES, indianPerson, indianPlace, indianValue, type IndianRow } from "./mock-india";

/**
 * Mock data: a schema of fields → seeded rows → JSON / CSV / SQL / TypeScript.
 * Faker is passed in (the component loads one locale lazily), so this file
 * stays pure and testable.
 */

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
  { value: "id", label: "Row ID (1, 2, 3…)", group: "IDs", kind: "number" },
  { value: "uuid", label: "UUID", group: "IDs", kind: "string" },
  { value: "sequence", label: "Sequence with prefix", group: "IDs", kind: "string", params: ["prefix", "start"] },
  { value: "firstName", label: "First name", group: "Person", kind: "string" },
  { value: "lastName", label: "Last name", group: "Person", kind: "string" },
  { value: "fullName", label: "Full name", group: "Person", kind: "string" },
  { value: "email", label: "Email", group: "Person", kind: "string" },
  { value: "username", label: "Username", group: "Person", kind: "string" },
  { value: "phone", label: "Phone number", group: "Person", kind: "string" },
  { value: "gender", label: "Gender", group: "Person", kind: "string" },
  { value: "jobTitle", label: "Job title", group: "Work", kind: "string" },
  { value: "company", label: "Company", group: "Work", kind: "string" },
  { value: "department", label: "Department", group: "Work", kind: "string" },
  { value: "street", label: "Street address", group: "Location", kind: "string" },
  { value: "city", label: "City", group: "Location", kind: "string" },
  { value: "state", label: "State / region", group: "Location", kind: "string" },
  { value: "country", label: "Country", group: "Location", kind: "string" },
  { value: "countryCode", label: "Country code (ISO)", group: "Location", kind: "string" },
  { value: "zip", label: "ZIP / postcode", group: "Location", kind: "string" },
  { value: "latitude", label: "Latitude", group: "Location", kind: "number" },
  { value: "longitude", label: "Longitude", group: "Location", kind: "number" },
  { value: "datePast", label: "Date (past year)", group: "Dates", kind: "string" },
  { value: "dateFuture", label: "Date (next year)", group: "Dates", kind: "string" },
  { value: "birthdate", label: "Birthdate (age 18–80)", group: "Dates", kind: "string" },
  { value: "datetime", label: "Timestamp (ISO 8601)", group: "Dates", kind: "string" },
  { value: "time", label: "Time of day (HH:MM)", group: "Dates", kind: "string" },
  { value: "integer", label: "Integer in range", group: "Numbers", kind: "number", params: ["min", "max"] },
  { value: "float", label: "Decimal in range", group: "Numbers", kind: "number", params: ["min", "max", "decimals"] },
  { value: "price", label: "Price", group: "Numbers", kind: "number", params: ["min", "max"] },
  { value: "boolean", label: "Boolean", group: "Numbers", kind: "boolean" },
  { value: "enum", label: "One of a list (value=weight)", group: "Numbers", kind: "string", params: ["options"] },
  { value: "formula", label: "Calculated (a * b)", group: "Numbers", kind: "number", params: ["pattern", "decimals"] },
  { value: "product", label: "Product name", group: "Commerce & web", kind: "string" },
  { value: "color", label: "Colour name", group: "Commerce & web", kind: "string" },
  { value: "url", label: "URL", group: "Commerce & web", kind: "string" },
  { value: "domain", label: "Domain name", group: "Commerce & web", kind: "string" },
  { value: "ip", label: "IPv4 address", group: "Commerce & web", kind: "string" },
  { value: "word", label: "Word", group: "Text", kind: "string" },
  { value: "sentence", label: "Sentence", group: "Text", kind: "string" },
  { value: "paragraph", label: "Paragraph", group: "Text", kind: "string" },
  { value: "pattern", label: "Pattern (# digit, ? letter, * either)", group: "Text", kind: "string", params: ["pattern"] },
  { value: "inFirstName", label: "First name (India)", group: "India (synthetic)", kind: "string" },
  { value: "inLastName", label: "Last name (India)", group: "India (synthetic)", kind: "string" },
  { value: "inFullName", label: "Full name (India)", group: "India (synthetic)", kind: "string" },
  { value: "inPhone", label: "Mobile (+91)", group: "India (synthetic)", kind: "string" },
  { value: "inAddress", label: "Street address (India)", group: "India (synthetic)", kind: "string" },
  { value: "inCity", label: "City (India)", group: "India (synthetic)", kind: "string" },
  { value: "inState", label: "State (India)", group: "India (synthetic)", kind: "string" },
  { value: "inPin", label: "PIN code", group: "India (synthetic)", kind: "string" },
  { value: "pan", label: "PAN (format only)", group: "India (synthetic)", kind: "string" },
  { value: "gstin", label: "GSTIN (format + checksum)", group: "India (synthetic)", kind: "string" },
  { value: "ifsc", label: "IFSC (format only)", group: "India (synthetic)", kind: "string" },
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
export function validateFields(fields: MockField[]): string | null {
  if (!fields.length) return "Add at least one field.";
  const seen = new Set<string>();
  for (const f of fields) {
    const n = f.name.trim();
    if (!n) return "Every field needs a name.";
    if (seen.has(n)) return `Two fields are both called "${n}". Field names must be unique.`;
    seen.add(n);
  }
  return null;
}
