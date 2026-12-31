import { msg } from "@/i18n/msg";

/**
 * JSON Schema (draft 2020-12) inference from one or more sample documents.
 * Samples are merged: a property is `required` only if every sample object
 * at that place has it, and types widen (integer + number → number,
 * string + null → ["string", "null"]).
 */

type Prim = "null" | "boolean" | "integer" | "number" | "string";

export type Shape = {
  types: Set<Prim | "object" | "array">;
  /** Objects seen at this place, and how many of them had each key. */
  objects: number;
  props: Map<string, Shape & { present: number }>;
  items: Shape | null;
  /** Shared string format of every string seen here, "" once they disagree, undefined if none seen. */
  format: string | undefined;
  /** Distinct string values (for enum detection), null once too many. */
  strings: Set<string> | null;
  stringCount: number;
};

export function emptyShape(): Shape {
  return { types: new Set(), objects: 0, props: new Map(), items: null, format: undefined, strings: new Set(), stringCount: 0 };
}

export function stringFormat(s: string): string {
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/.test(s)) return "date-time";
  if (/^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s))) return "date";
  if (/^\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})?$/.test(s)) return "time";
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return "email";
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s)) return "uuid";
  if (/^[a-z][a-z0-9+.-]*:\/\/[^\s]+$/i.test(s)) return "uri";
  if (/^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/.test(s)) return "ipv4";
  return "";
}

export function addSample(shape: Shape, v: unknown): void {
  if (v === null) shape.types.add("null");
  else if (Array.isArray(v)) {
    shape.types.add("array");
    if (!shape.items) shape.items = emptyShape();
    for (const x of v) addSample(shape.items, x);
  } else if (typeof v === "object") {
    shape.types.add("object");
    shape.objects++;
    for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
      let p = shape.props.get(k);
      if (!p) {
        p = Object.assign(emptyShape(), { present: 0 });
        shape.props.set(k, p);
      }
      p.present++;
      addSample(p, x);
    }
  } else if (typeof v === "string") {
    shape.types.add("string");
    shape.stringCount++;
    const f = stringFormat(v);
    shape.format = shape.format === undefined ? f : shape.format === f ? f : "";
    if (shape.strings) {
      shape.strings.add(v);
      if (shape.strings.size > 12) shape.strings = null;
    }
  } else if (typeof v === "number") shape.types.add(Number.isInteger(v) ? "integer" : "number");
  else if (typeof v === "boolean") shape.types.add("boolean");
}

export type SchemaOptions = {
  title?: string;
  /** Add "format" for date-time, date, email, uri, uuid, ipv4. */
  formats?: boolean;
  /** Add "additionalProperties": false to every object. */
  strict?: boolean;
  /** Mark every seen property as required, not only the ones present in all samples. */
  allRequired?: boolean;
  /** Add "enum" for strings with few distinct values repeated across many samples. */
  enums?: boolean;
};

const ORDER = ["object", "array", "string", "number", "integer", "boolean", "null"];

export function shapeToSchema(shape: Shape, opts: SchemaOptions = {}): Record<string, unknown> {
  const types = new Set(shape.types);
  if (types.has("number")) types.delete("integer");
  const list = [...types].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
  const s: Record<string, unknown> = {};
  if (list.length === 1) s.type = list[0];
  else if (list.length > 1) s.type = list;
  if (types.has("object")) {
    const props: Record<string, unknown> = {};
    const required: string[] = [];
    for (const [k, p] of shape.props) {
      props[k] = shapeToSchema(p, opts);
      if (opts.allRequired || p.present === shape.objects) required.push(k);
    }
    s.properties = props;
    if (required.length) s.required = required;
    if (opts.strict) s.additionalProperties = false;
  }
  if (types.has("array")) s.items = shape.items && shape.items.types.size ? shapeToSchema(shape.items, opts) : {};
  if (types.has("string")) {
    if (opts.formats && shape.format) s.format = shape.format;
    // An enum limits every type, so null has to be listed and other types rule it out.
    const onlyStrings = list.every((x) => x === "string" || x === "null");
    if (opts.enums && onlyStrings && shape.strings && shape.strings.size <= 6 && shape.stringCount >= shape.strings.size * 3 && !shape.format) {
      s.enum = [...[...shape.strings].sort(), ...(types.has("null") ? [null] : [])];
    }
  }
  return s;
}

/** Builds a draft 2020-12 schema describing every sample. */
export function generateSchema(samples: unknown[], opts: SchemaOptions = {}): Record<string, unknown> {
  if (!samples.length) throw new Error(msg("Add at least one JSON sample."));
  const shape = emptyShape();
  for (const s of samples) addSample(shape, s);
  const body = shapeToSchema(shape, opts);
  return {
    $schema: "https://json-schema.org/draft/2020-12/schema",
    ...(opts.title ? { title: opts.title } : {}),
    ...body,
  };
}
