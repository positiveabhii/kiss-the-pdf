import { isContainer } from "./path";
import { msg } from "@/i18n/msg";

/**
 * Flatten nested JSON into one level of path keys ({"a.b[0]": 1}) and back.
 */

export type ArrayStyle = "dot" | "brackets";
export type FlattenOptions = { separator?: string; arrays?: ArrayStyle };

export function flattenJson(value: unknown, opts: FlattenOptions = {}): Record<string, unknown> {
  const sep = opts.separator ?? ".";
  const brackets = (opts.arrays ?? "dot") === "brackets";
  if (!isContainer(value)) throw new Error(msg("Only objects and arrays can be flattened. The input is a single value."));
  const out: Record<string, unknown> = {};
  const stack: [unknown, string][] = [[value, ""]];
  // Depth-first, preserving key order: process children in reverse on a stack.
  while (stack.length) {
    const [v, prefix] = stack.pop()!;
    if (Array.isArray(v)) {
      if (!v.length) {
        if (prefix) out[prefix] = [];
        continue;
      }
      for (let i = v.length - 1; i >= 0; i--) {
        const key = brackets ? `${prefix}[${i}]` : prefix ? `${prefix}${sep}${i}` : String(i);
        stack.push([v[i], key]);
      }
    } else if (isContainer(v)) {
      const keys = Object.keys(v);
      if (!keys.length) {
        if (prefix) out[prefix] = {};
        continue;
      }
      for (let i = keys.length - 1; i >= 0; i--) {
        const k = keys[i];
        stack.push([(v as Record<string, unknown>)[k], prefix ? `${prefix}${sep}${k}` : k]);
      }
    } else {
      out[prefix] = v;
    }
  }
  return out;
}

/** Splits a flat key into path segments; numeric segments (and [n]) become array indexes. */
export function splitKey(key: string, sep: string): (string | number)[] {
  const parts: (string | number)[] = [];
  const chunks = sep ? key.split(sep) : [key];
  for (const chunk of chunks) {
    const re = /\[(\d+)\]/g;
    const first = chunk.indexOf("[");
    const head = first >= 0 && /^(\[\d+\])+$/.test(chunk.slice(first)) ? chunk.slice(0, first) : chunk;
    if (head !== "") parts.push(/^(0|[1-9]\d*)$/.test(head) ? Number(head) : head);
    if (head !== chunk) {
      let m: RegExpExecArray | null;
      const tail = chunk.slice(first);
      while ((m = re.exec(tail))) parts.push(Number(m[1]));
    }
  }
  return parts;
}

export function unflattenJson(flat: unknown, opts: { separator?: string } = {}): unknown {
  const sep = opts.separator ?? ".";
  if (!isContainer(flat) || Array.isArray(flat)) throw new Error(msg("Unflatten needs a flat JSON object whose keys are paths, e.g. {\"user.name\": \"Ada\"}."));
  const entries = Object.entries(flat as Record<string, unknown>);
  if (!entries.length) return {};
  const firstSeg = splitKey(entries[0][0], sep)[0];
  let root: unknown = typeof firstSeg === "number" ? [] : {};
  for (const [key, value] of entries) {
    const path = splitKey(key, sep);
    if (!path.length) continue;
    if (typeof path[0] === "number" && !Array.isArray(root)) path[0] = String(path[0]);
    if (typeof path[0] === "string" && Array.isArray(root)) root = { ...root };
    let node = root as Record<string | number, unknown>;
    for (let i = 0; i < path.length - 1; i++) {
      const seg = path[i];
      const nextIsIndex = typeof path[i + 1] === "number";
      let child = node[seg];
      if (!isContainer(child)) {
        child = nextIsIndex ? [] : {};
        node[seg] = child;
      } else if (Array.isArray(child) && !nextIsIndex) {
        // A key that isn't an index under an array: turn it into an object.
        child = Object.assign({}, child);
        node[seg] = child;
      }
      node = child as Record<string | number, unknown>;
    }
    node[path[path.length - 1]] = value;
  }
  return root;
}
