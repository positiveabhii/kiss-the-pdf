/**
 * JSON path helpers shared by the JSON viewer, diff and flattener.
 * Paths are written JSONPath-style: $.users[0].name, $["first name"].
 */

const IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

export function childPath(parent: string, key: string | number): string {
  if (typeof key === "number") return `${parent}[${key}]`;
  return IDENT.test(key) ? `${parent}.${key}` : `${parent}[${JSON.stringify(key)}]`;
}

/** JSON Pointer (RFC 6901) for a list of keys: ["a", 0, "b/c"] → "/a/0/b~1c". */
export function toPointer(keys: (string | number)[]): string {
  return keys.map((k) => "/" + String(k).replace(/~/g, "~0").replace(/\//g, "~1")).join("");
}

export type JsonValue = null | boolean | number | string | JsonValue[] | { [k: string]: JsonValue };

export function typeOf(v: unknown): "null" | "array" | "object" | "string" | "number" | "boolean" {
  if (v === null) return "null";
  if (Array.isArray(v)) return "array";
  return typeof v as "object" | "string" | "number" | "boolean";
}

export function isContainer(v: unknown): v is object {
  return v !== null && typeof v === "object";
}

/**
 * Parses one JSON document, or several (JSON Lines / one document per line)
 * when the whole text isn't a single document. Returns the documents.
 */
export function parseSamples(text: string, parse: (t: string) => unknown): unknown[] {
  try {
    return [parse(text)];
  } catch (e) {
    const lines = text.split(/\r?\n/).filter((l) => l.trim());
    if (lines.length > 1) {
      try {
        return lines.map((l) => JSON.parse(l));
      } catch {
        // fall through to the original, more precise error
      }
    }
    throw e;
  }
}
