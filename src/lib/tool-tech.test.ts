import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { WASM_TOOL_IDS } from "./tool-tech";

/**
 * Follows each tool's lazy import in the registries through its static
 * imports and reports the tools that reach a WebAssembly engine (qpdf or
 * tesseract.js). Keeps WASM_TOOL_IDS honest.
 */
const SRC = resolve(__dirname, "..");
const EXTS = [".ts", ".tsx", "/index.ts", "/index.tsx"];

function resolveSpec(from: string, spec: string): string | null {
  let base: string;
  if (spec.startsWith("@/")) base = join(SRC, spec.slice(2));
  else if (spec.startsWith(".")) base = resolve(dirname(from), spec);
  else return null;
  if (existsSync(base) && statSync(base).isFile()) return base;
  for (const e of EXTS) if (existsSync(base + e)) return base + e;
  return null;
}

const WASM = "WASM";
const depCache = new Map<string, string[]>();
function deps(file: string): string[] {
  const cached = depCache.get(file);
  if (cached) return cached;
  const src = readFileSync(file, "utf8");
  const out: string[] = [];
  const re = /(?:import|export)[^"']*?from\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g;
  for (const m of src.matchAll(re)) {
    const spec = m[1] ?? m[2];
    if (spec === "tesseract.js") out.push(WASM);
    const r = resolveSpec(file, spec);
    if (r) out.push(r.endsWith("/core/qpdf.ts") ? WASM : r);
  }
  depCache.set(file, out);
  return out;
}

function reachesWasm(file: string): boolean {
  const seen = new Set<string>();
  const stack = [file];
  while (stack.length) {
    const f = stack.pop()!;
    if (f === WASM) return true;
    if (seen.has(f)) continue;
    seen.add(f);
    stack.push(...deps(f));
  }
  return false;
}

function registries(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) registries(p, out);
    else if (name === "registry.ts") out.push(p);
  }
  return out;
}

/** tool id → component file, from `"id": () => import("./File")` entries and `helper("Name")` entries. */
function toolEntries(): Map<string, string> {
  const entries = new Map<string, string>();
  for (const file of registries(join(SRC, "features/tools"))) {
    const src = readFileSync(file, "utf8");
    const helpers = new Map<string, string>();
    for (const m of src.matchAll(/const\s+(\w+)\s*=[^;]*?import\(\s*["']([^"']+)["']\)/gs)) helpers.set(m[1], m[2]);
    for (const m of src.matchAll(/^\s*["']([a-z0-9-]+)["']\s*:\s*([^\n]*(?:\n\s+[^\n"']*import\([^)]*\)[^\n]*)?)/gm)) {
      const body = m[2];
      let spec = body.match(/import\(\s*["']([^"']+)["']/)?.[1];
      if (!spec) spec = [...helpers.keys()].map((k) => (body.includes(`${k}(`) ? helpers.get(k) : undefined)).find(Boolean);
      const target = spec && resolveSpec(file, spec);
      if (target) entries.set(m[1], target);
    }
  }
  return entries;
}

describe("WASM_TOOL_IDS", () => {
  const entries = toolEntries();

  it("finds the tool registries", () => {
    expect(entries.size).toBeGreaterThan(200);
  });

  it("lists exactly the registered tools that load a WebAssembly engine", () => {
    const found = [...entries].filter(([, file]) => reachesWasm(file)).map(([id]) => id).sort();
    const listed = [...WASM_TOOL_IDS].filter((id) => entries.has(id)).sort();
    expect(found).toEqual(listed);
  });

  it("only lists tools that exist in a registry", () => {
    for (const id of WASM_TOOL_IDS) expect(entries.has(id), id).toBe(true);
  });
});
