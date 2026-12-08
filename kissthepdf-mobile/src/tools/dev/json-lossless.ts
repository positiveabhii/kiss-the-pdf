// Copied from kissthepdf-web/src/features/tools/developer/json-lossless.ts (not in the sync list yet); only the json-core import path changed.
/**
 * Lossless JSON formatting for the JSON Formatter.
 *
 * JSON.parse + JSON.stringify changes data: integers above 2^53 − 1 are
 * rounded, `1.50` becomes `1.5`, `1e3` becomes `1000`, a repeated key keeps
 * only its last value, integer-like keys ("2", "1") jump to the front in
 * ascending order, and escapes such as `é` are decoded. This module
 * re-indents the text itself instead: every number and string is written out
 * exactly as it was typed, keys keep their order (unless sorting is asked
 * for) and repeated keys are all kept and reported.
 *
 * The input must already be valid JSON (validate it with JSON.parse first for
 * the error location); this scanner only re-reads its structure.
 */

import type { Indent } from "@web/features/tools/developer/json-core";

type Node =
  | { t: "lit"; raw: string }
  | { t: "arr"; items: Node[] }
  | { t: "obj"; entries: { rawKey: string; key: string; value: Node }[] };

export interface LosslessReport {
  /** Keys that appear more than once in the same object (each listed once). */
  duplicateKeys: string[];
  /** Integer literals larger than Number.MAX_SAFE_INTEGER, kept exactly as written. */
  bigNumbers: string[];
}

const WS = new Set([0x20, 0x09, 0x0a, 0x0d]);
const NUMBER = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y;
const MAX_SAFE = BigInt(Number.MAX_SAFE_INTEGER);

function parse(text: string, report: LosslessReport): Node {
  let i = 0;
  const dupes = new Set<string>();
  const big = new Set<string>();

  const skip = () => {
    while (i < text.length && WS.has(text.charCodeAt(i))) i++;
  };
  const fail = (): never => {
    throw new Error(`Unexpected character at offset ${i}.`);
  };
  const readString = (): string => {
    const start = i;
    i++; // opening quote
    while (i < text.length) {
      const c = text.charCodeAt(i);
      if (c === 0x5c) i += 2;
      else if (c === 0x22) {
        i++;
        return text.slice(start, i);
      } else i++;
    }
    return fail();
  };

  // Iterative descent with an explicit stack, so deeply nested input can't overflow the call stack.
  type Frame = { node: Extract<Node, { t: "arr" | "obj" }>; key?: { rawKey: string; key: string }; seen?: Set<string> };
  const stack: Frame[] = [];
  let root: Node | undefined;

  const readValue = (): Node | undefined => {
    skip();
    const c = text[i];
    if (c === "{") {
      i++;
      stack.push({ node: { t: "obj", entries: [] }, seen: new Set() });
      return undefined;
    }
    if (c === "[") {
      i++;
      stack.push({ node: { t: "arr", items: [] } });
      return undefined;
    }
    if (c === '"') return { t: "lit", raw: readString() };
    for (const word of ["true", "false", "null"]) {
      if (text.startsWith(word, i)) {
        i += word.length;
        return { t: "lit", raw: word };
      }
    }
    NUMBER.lastIndex = i;
    const m = NUMBER.exec(text);
    if (!m) return fail();
    i += m[0].length;
    if (/^-?\d+$/.test(m[0]) && m[0].replace("-", "").length > 15) {
      const n = BigInt(m[0]);
      if (n > MAX_SAFE || n < -MAX_SAFE) big.add(m[0]);
    }
    return { t: "lit", raw: m[0] };
  };

  const attach = (value: Node) => {
    const top = stack[stack.length - 1];
    if (!top) {
      root = value;
      return;
    }
    if (top.node.t === "arr") top.node.items.push(value);
    else {
      top.node.entries.push({ ...top.key!, value });
      top.key = undefined;
    }
  };

  // Read the first value, then loop: after each value, either close containers or move to the next slot.
  let pending = readValue();
  if (pending) attach(pending);
  while (stack.length) {
    const top = stack[stack.length - 1];
    skip();
    const c = text[i];
    const empty = top.node.t === "arr" ? top.node.items.length === 0 : top.node.entries.length === 0;
    if ((c === "]" && top.node.t === "arr") || (c === "}" && top.node.t === "obj")) {
      i++;
      stack.pop();
      attach(top.node);
      continue;
    }
    if (!empty) {
      if (c !== ",") fail();
      i++;
    }
    if (top.node.t === "obj") {
      skip();
      if (text[i] !== '"') fail();
      const rawKey = readString();
      const key = JSON.parse(rawKey) as string;
      if (top.seen!.has(key)) dupes.add(key);
      top.seen!.add(key);
      top.key = { rawKey, key };
      skip();
      if (text[i] !== ":") fail();
      i++;
    }
    pending = readValue();
    if (pending) attach(pending);
  }
  skip();
  if (i < text.length || !root) fail();
  report.duplicateKeys = [...dupes];
  report.bigNumbers = [...big];
  return root!;
}

function sortNode(node: Node): Node {
  if (node.t === "arr") return { t: "arr", items: node.items.map(sortNode) };
  if (node.t === "obj") {
    // Stable sort: repeated keys keep their relative order.
    const entries = node.entries.map((e) => ({ ...e, value: sortNode(e.value) }));
    entries.sort((a, b) => a.key.localeCompare(b.key));
    return { t: "obj", entries };
  }
  return node;
}

function write(root: Node, indent: Indent): string {
  const unit = indent === "min" ? "" : indent === "tab" ? "\t" : " ".repeat(Number(indent));
  const nl = indent === "min" ? "" : "\n";
  const colon = indent === "min" ? ":" : ": ";
  const out: string[] = [];
  // Explicit stack of work items so deep nesting can't overflow.
  type Work = { node: Node; depth: number } | { text: string };
  const work: Work[] = [{ node: root, depth: 0 }];
  while (work.length) {
    const w = work.pop()!;
    if ("text" in w) {
      out.push(w.text);
      continue;
    }
    const { node, depth } = w;
    if (node.t === "lit") {
      out.push(node.raw);
      continue;
    }
    const inner = nl + unit.repeat(depth + 1);
    const close = nl + unit.repeat(depth);
    const parts: Work[] = [];
    if (node.t === "arr") {
      if (!node.items.length) {
        out.push("[]");
        continue;
      }
      parts.push({ text: "[" });
      node.items.forEach((item, k) => {
        parts.push({ text: (k ? "," : "") + inner });
        parts.push({ node: item, depth: depth + 1 });
      });
      parts.push({ text: close + "]" });
    } else {
      if (!node.entries.length) {
        out.push("{}");
        continue;
      }
      parts.push({ text: "{" });
      node.entries.forEach((e, k) => {
        parts.push({ text: (k ? "," : "") + inner + e.rawKey + colon });
        parts.push({ node: e.value, depth: depth + 1 });
      });
      parts.push({ text: close + "}" });
    }
    for (let k = parts.length - 1; k >= 0; k--) work.push(parts[k]);
  }
  return out.join("");
}

/**
 * Re-indent valid JSON without changing any value: numbers and strings are
 * copied character for character, key order is kept (or sorted A–Z), and
 * repeated keys are kept and reported.
 */
export function formatLossless(text: string, indent: Indent, sort = false): { output: string; report: LosslessReport } {
  const report: LosslessReport = { duplicateKeys: [], bigNumbers: [] };
  const tree = parse(text, report);
  return { output: write(sort ? sortNode(tree) : tree, indent), report };
}
