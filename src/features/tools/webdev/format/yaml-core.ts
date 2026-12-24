import { parseAllDocuments, stringify, YAMLError, type Document } from "yaml";
import { makeTranslate, type Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

const en: Translate = makeTranslate(undefined);

/**
 * YAML validation, formatting and YAML ⇄ JSON conversion with line/column
 * error messages. Pure functions (the `yaml` package works in Node and the browser).
 */

export type YamlIndent = 2 | 4;

/** "Line 3, column 5: message" from a yaml error (first line of its message only). */
export function describeYamlError(e: unknown, t: Translate = en): string {
  if (e instanceof YAMLError) {
    const pos = e.linePos?.[0];
    const text = e.message.split("\n")[0].replace(/ at line \d+, column \d+:?$/, "").trim();
    return pos ? t("Line {line}, column {column}: {message}", { line: String(pos.line), column: String(pos.col), message: text }) : text;
  }
  return e instanceof Error ? e.message : String(e);
}

/** Parses every document in a YAML stream; throws an Error with line/column on the first problem. */
export function parseYamlDocs(input: string, t: Translate = en): Document.Parsed[] {
  const docs = parseAllDocuments(input, { prettyErrors: true, uniqueKeys: true });
  // parseAllDocuments returns an EmptyStream (not an array) for empty input.
  const list = Array.isArray(docs) ? [...docs] : [];
  for (const d of list) {
    if (d.errors.length) throw new Error(describeYamlError(d.errors[0], t));
  }
  return list;
}

/** Warnings (e.g. unresolved tags) as readable strings. */
export function yamlWarnings(docs: Document.Parsed[], t: Translate = en): string[] {
  return docs.flatMap((d) => d.warnings.map((w) => describeYamlError(w, t)));
}

function sortDeep(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(sortDeep);
  if (v && typeof v === "object" && !(v instanceof Date)) {
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(v as Record<string, unknown>).sort((a, b) => a.localeCompare(b))) out[k] = sortDeep((v as Record<string, unknown>)[k]);
    return out;
  }
  return v;
}

export type YamlFormatOptions = { indent: YamlIndent; sortKeys?: boolean; lineWidth?: number; flowToBlock?: boolean };

/**
 * Re-indents YAML. Comments and anchors are kept when keys are not sorted (we
 * re-serialise the parsed Document); sorting goes through plain data, which
 * drops comments, and the result says so.
 */
export function formatYaml(input: string, o: YamlFormatOptions, t: Translate = en): { output: string; docs: number; droppedComments: boolean } {
  const docs = parseYamlDocs(input, t);
  if (!docs.length) return { output: "", docs: 0, droppedComments: false };
  const hasComments = /(^|\s)#/.test(input);
  const parts = docs.map((d) => {
    if (o.sortKeys) {
      return stringify(sortDeep(d.toJS({ maxAliasCount: 10000 })), { indent: o.indent, lineWidth: o.lineWidth ?? 0 });
    }
    return d.toString({ indent: o.indent, lineWidth: o.lineWidth ?? 0, collectionStyle: o.flowToBlock ? "block" : "any", flowCollectionPadding: false });
  });
  // Parsed documents print their own "---" marker; plain data (sorted) does not.
  const output = parts.map((p, i) => (o.sortKeys && i > 0 ? `---\n${p}` : p)).join("");
  return { output, docs: docs.length, droppedComments: !!o.sortKeys && hasComments };
}

/** YAML → JSON. A multi-document stream becomes a JSON array. */
export function yamlToJson(input: string, indent: number | "tab" = 2, t: Translate = en): { output: string; docs: number } {
  const docs = parseYamlDocs(input, t);
  const values = docs.map((d) => d.toJS({ maxAliasCount: 10000 }));
  const value = values.length === 1 ? values[0] : values;
  const json = JSON.stringify(value, jsonReplacer, indent === "tab" ? "\t" : indent);
  return { output: json ?? "null", docs: docs.length };
}

/** JSON can't hold some YAML values; convert them predictably. */
function jsonReplacer(_key: string, v: unknown): unknown {
  if (typeof v === "bigint") return v.toString();
  if (typeof v === "number" && !Number.isFinite(v)) return Number.isNaN(v) ? "NaN" : v > 0 ? "Infinity" : "-Infinity";
  if (v instanceof Map) return Object.fromEntries(v);
  if (v instanceof Set) return Array.from(v);
  if (v instanceof Uint8Array) return Array.from(v);
  return v;
}

/** JSON → YAML; JSON errors carry the line and column of the problem. */
export function jsonToYaml(input: string, indent: YamlIndent = 2, t: Translate = en): string {
  let value: unknown;
  try {
    value = JSON.parse(input);
  } catch (e) {
    throw new Error(jsonErrorMessage(input, e, t));
  }
  // The 1.1 schema quotes strings like "yes", "on" and "12:30" that YAML 1.1
  // parsers (PyYAML, older Kubernetes and Ansible) would read as booleans or numbers.
  return stringify(value, { indent, lineWidth: 0, version: "1.1" });
}

/** Turns V8/Firefox JSON.parse messages into "Line L, column C: …". */
export function jsonErrorMessage(input: string, e: unknown, t: Translate = en): string {
  const msg = e instanceof Error ? e.message : String(e);
  let pos: number | undefined;
  const m = /position (\d+)/.exec(msg);
  if (m) pos = Number(m[1]);
  const lc = /line (\d+) column (\d+)/.exec(msg);
  let line: number | undefined;
  let col: number | undefined;
  if (lc) {
    line = Number(lc[1]);
    col = Number(lc[2]);
  } else if (pos !== undefined) {
    const before = input.slice(0, pos);
    line = before.split("\n").length;
    col = pos - before.lastIndexOf("\n");
  }
  const clean = msg.replace(/^JSON\.parse:\s*/, "").replace(/\s*\(line \d+ column \d+\)/, "").replace(/ in JSON at position \d+.*$/, "").replace(/, "[\s\S]*$/, "");
  return line ? t("Invalid JSON at line {line}, column {column}: {message}.", { line: String(line), column: String(col), message: clean }) : t("Invalid JSON: {message}.", { message: clean });
}
