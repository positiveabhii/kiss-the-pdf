import { msg } from "@/i18n/msg";

/**
 * JSON → TypeScript interfaces / type aliases, and Zod schemas.
 *
 * Every sample (and every element of an array) is merged into one shape, so
 * a key missing from some objects becomes optional, and mixed values become
 * unions. Nested objects get their own named type from their key
 * ("address" → Address, "items" → Item); structurally identical objects
 * share one name.
 */

type Prim = "string" | "number" | "boolean" | "null";

type Node = {
  prims: Set<Prim>;
  obj: ObjNode | null;
  arr: Node | null;
  /** True if an array was seen here (even an empty one). */
  isArr: boolean;
  /** Seen at all (false for items of arrays that were always empty). */
  seen: boolean;
};
type ObjNode = { count: number; props: Map<string, { node: Node; present: number }> };

const newNode = (): Node => ({ prims: new Set(), obj: null, arr: null, isArr: false, seen: false });

function add(node: Node, v: unknown): void {
  node.seen = true;
  if (v === null || v === undefined) node.prims.add("null");
  else if (Array.isArray(v)) {
    node.isArr = true;
    if (!node.arr) node.arr = newNode();
    for (const x of v) add(node.arr, x);
  } else if (typeof v === "object") {
    if (!node.obj) node.obj = { count: 0, props: new Map() };
    node.obj.count++;
    for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
      let p = node.obj.props.get(k);
      if (!p) {
        p = { node: newNode(), present: 0 };
        node.obj.props.set(k, p);
      }
      p.present++;
      add(p.node, x);
    }
  } else if (typeof v === "string") node.prims.add("string");
  else if (typeof v === "number") node.prims.add("number");
  else if (typeof v === "boolean") node.prims.add("boolean");
}

export function pascalCase(s: string): string {
  const words = s
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean);
  let out = words.map((w) => w[0].toUpperCase() + w.slice(1)).join("");
  if (!out) out = "Item";
  if (/^[0-9]/.test(out)) out = "T" + out;
  return out;
}

/** "categories" → "Category", "addresses" → "Address", "users" → "User", "status" stays. */
export function singular(word: string): string {
  if (/ies$/i.test(word) && word.length > 4) return word.slice(0, -3) + "y";
  if (/(ss|us|is)$/i.test(word)) return word;
  if (/(ch|sh|x|ses|zes)es$/i.test(word)) return word.slice(0, -2);
  if (/sses$/i.test(word)) return word.slice(0, -2);
  if (/s$/i.test(word) && word.length > 2) return word.slice(0, -1);
  return word;
}

const IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
const propKey = (k: string) => (IDENT.test(k) ? k : JSON.stringify(k));

export type TsOptions = {
  rootName?: string;
  /** "interface" (default) or "type" aliases. */
  style?: "interface" | "type";
  readonly?: boolean;
  exported?: boolean;
  /** Write `field?: T` for keys missing from some samples (default true). Otherwise `field: T | undefined`. */
  optional?: boolean;
  /** Treat a top-level array as a list of samples of the root type (default true). */
  rootArrayAsSamples?: boolean;
};

type Named = { name: string; obj: ObjNode };

class Namer {
  used = new Set<string>();
  bySig = new Map<string, string>();
  list: Named[] = [];
  /** Names referenced while rendering the current type (for dependency order). */
  deps = new Set<string>();
  name(base: string, obj: ObjNode, sig: string): string {
    const existing = this.bySig.get(sig);
    if (existing) {
      this.deps.add(existing);
      return existing;
    }
    let name = pascalCase(base);
    let i = 2;
    while (this.used.has(name)) name = `${pascalCase(base)}${i++}`;
    this.used.add(name);
    this.bySig.set(sig, name);
    this.list.push({ name, obj });
    this.deps.add(name);
    return name;
  }
}

function signature(node: Node): string {
  const parts: string[] = [...node.prims].sort();
  if (node.obj) parts.push(objSignature(node.obj));
  if (node.isArr) parts.push(`[${node.arr && node.arr.seen ? signature(node.arr) : ""}]`);
  return parts.join("|");
}
function objSignature(o: ObjNode): string {
  return `{${[...o.props.entries()].map(([k, p]) => `${k}${p.present < o.count ? "?" : ""}:${signature(p.node)}`).join(",")}}`;
}

type Ref = { kind: "ts" } | { kind: "zod" };

function render(node: Node, base: string, namer: Namer, ref: Ref): string {
  const parts: string[] = [];
  if (node.obj) {
    const name = namer.name(base, node.obj, objSignature(node.obj));
    parts.push(ref.kind === "ts" ? name : `${name}Schema`);
  }
  if (node.isArr) {
    const inner = node.arr && node.arr.seen ? render(node.arr, singular(base), namer, ref) : ref.kind === "ts" ? "unknown" : "z.unknown()";
    if (ref.kind === "ts") parts.push(/[|&]/.test(inner) ? `(${inner})[]` : `${inner}[]`);
    else parts.push(`z.array(${inner})`);
  }
  const prims = ["string", "number", "boolean"].filter((p) => node.prims.has(p as Prim));
  if (ref.kind === "ts") {
    parts.push(...prims);
    if (node.prims.has("null")) parts.push("null");
    return parts.length ? parts.join(" | ") : "unknown";
  }
  parts.push(...prims.map((p) => `z.${p}()`));
  const hasNull = node.prims.has("null");
  if (!parts.length) return hasNull ? "z.null()" : "z.unknown()";
  const body = parts.length === 1 ? parts[0] : `z.union([${parts.join(", ")}])`;
  return hasNull ? `${body}.nullable()` : body;
}

function prepare(samples: unknown[], opts: TsOptions): { root: Node; rootIsList: boolean } {
  const root = newNode();
  let rootIsList = false;
  const asSamples = opts.rootArrayAsSamples !== false;
  if (samples.length === 1 && Array.isArray(samples[0]) && asSamples && (samples[0] as unknown[]).length) {
    rootIsList = true;
    for (const x of samples[0] as unknown[]) add(root, x);
  } else for (const s of samples) add(root, s);
  return { root, rootIsList };
}

export function jsonToTypeScript(samples: unknown[], opts: TsOptions = {}): string {
  if (!samples.length) throw new Error(msg("Add at least one JSON sample."));
  const rootName = pascalCase(opts.rootName || "Root");
  const exp = opts.exported !== false ? "export " : "";
  const ro = opts.readonly ? "readonly " : "";
  const { root, rootIsList } = prepare(samples, opts);
  const namer = new Namer();
  const blocks: string[] = [];
  let aliasType: string | null = null;
  if (root.obj && !root.isArr && root.prims.size === 0) {
    namer.name(rootName, root.obj, objSignature(root.obj));
  } else {
    aliasType = render(root, rootName + "Item", namer, { kind: "ts" });
  }
  // Rendering a type may name more nested types, so walk the growing list.
  for (let i = 0; i < namer.list.length; i++) {
    const { name, obj } = namer.list[i];
    const lines: string[] = [];
    for (const [k, p] of obj.props) {
      const t = render(p.node, k, namer, { kind: "ts" });
      const missing = p.present < obj.count;
      if (missing && opts.optional !== false) lines.push(`  ${ro}${propKey(k)}?: ${t};`);
      else lines.push(`  ${ro}${propKey(k)}: ${t}${missing ? " | undefined" : ""};`);
    }
    blocks.push(
      opts.style === "type"
        ? `${exp}type ${name} = {\n${lines.join("\n")}${lines.length ? "\n" : ""}};`
        : `${exp}interface ${name} {\n${lines.join("\n")}${lines.length ? "\n" : ""}}`
    );
  }
  if (aliasType) blocks.unshift(`${exp}type ${rootName} = ${aliasType};`);
  if (rootIsList) {
    const itemName = namer.list[0]?.name;
    const list = itemName && root.obj && !root.isArr && root.prims.size === 0 ? `${itemName}[]` : `${rootName}[]`;
    blocks.push(`${exp}type ${rootName}List = ${list};`);
  }
  return blocks.join("\n\n") + "\n";
}

export function jsonToZod(samples: unknown[], opts: TsOptions = {}): string {
  if (!samples.length) throw new Error(msg("Add at least one JSON sample."));
  const rootName = pascalCase(opts.rootName || "Root");
  const { root, rootIsList } = prepare(samples, opts);
  const namer = new Namer();
  let rootExpr: string | null = null;
  if (root.obj && !root.isArr && root.prims.size === 0) namer.name(rootName, root.obj, objSignature(root.obj));
  else rootExpr = render(root, rootName + "Item", namer, { kind: "zod" });
  const defs: { name: string; code: string; deps: Set<string> }[] = [];
  for (let i = 0; i < namer.list.length; i++) {
    const { name, obj } = namer.list[i];
    namer.deps = new Set();
    const lines: string[] = [];
    for (const [k, p] of obj.props) {
      let t = render(p.node, k, namer, { kind: "zod" });
      if (p.present < obj.count) t += ".optional()";
      lines.push(`  ${propKey(k)}: ${t},`);
    }
    defs.push({
      name,
      deps: namer.deps,
      code: `export const ${name}Schema = z.object({\n${lines.join("\n")}${lines.length ? "\n" : ""}});\nexport type ${name} = z.infer<typeof ${name}Schema>;`,
    });
  }
  // A const must be declared before it is used, so emit dependencies first.
  const byName = new Map(defs.map((d) => [d.name, d]));
  const done = new Set<string>();
  const ordered: string[] = [];
  const visit = (n: string) => {
    if (done.has(n)) return;
    done.add(n);
    const d = byName.get(n);
    if (!d) return;
    for (const dep of d.deps) if (dep !== n) visit(dep);
    ordered.push(d.code);
  };
  for (const d of defs) visit(d.name);
  const out = ['import { z } from "zod";', ...ordered];
  if (rootExpr) out.push(`export const ${rootName}Schema = ${rootExpr};\nexport type ${rootName} = z.infer<typeof ${rootName}Schema>;`);
  if (rootIsList) out.push(`export const ${rootName}ListSchema = z.array(${rootName}Schema);`);
  return out.join("\n\n") + "\n";
}
