import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

/**
 * The full tool definitions (src/config/tools.ts and tool-variants.ts) hold
 * hundreds of KB of SEO copy. If any "use client" module imports them at
 * runtime, even through another file, that copy ships to every visitor.
 * Client code reads tools through useToolIndex() and `import type` only.
 */
const SRC = path.resolve(__dirname, "..");
const HEAVY = ["config/tools.ts", "config/tool-variants.ts"].map((p) => path.join(SRC, p));

function sourceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return sourceFiles(p);
    return /\.tsx?$/.test(e.name) && !/\.test\.tsx?$/.test(e.name) ? [p] : [];
  });
}

function resolve(from: string, spec: string): string | null {
  const base = spec.startsWith("@/") ? path.join(SRC, spec.slice(2)) : spec.startsWith(".") ? path.resolve(path.dirname(from), spec) : null;
  if (!base) return null;
  for (const c of [base, `${base}.ts`, `${base}.tsx`, path.join(base, "index.ts"), path.join(base, "index.tsx")]) {
    if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
  }
  return null;
}

/** Static, non-type-only imports and re-exports. Dynamic import() is split into its own chunk, so it is skipped. */
function runtimeImports(file: string): string[] {
  const text = fs.readFileSync(file, "utf8");
  const out: string[] = [];
  for (const m of text.matchAll(/^\s*(?:import|export)\s+(type\s+)?(?:[\s\S]*?\sfrom\s+)?["']([^"']+)["'];?/gm)) {
    if (m[1]) continue;
    const r = resolve(file, m[2]);
    if (r) out.push(r);
  }
  return out;
}

describe("client bundles", () => {
  it("no client module imports the full tool definitions", () => {
    const files = sourceFiles(SRC);
    const graph = new Map(files.map((f) => [f, runtimeImports(f)]));
    const offenders: string[] = [];
    for (const start of files) {
      if (!/^\s*["']use client["']/.test(fs.readFileSync(start, "utf8"))) continue;
      const prev = new Map<string, string | null>([[start, null]]);
      const queue = [start];
      while (queue.length) {
        const cur = queue.shift()!;
        if (HEAVY.includes(cur)) {
          const chain: string[] = [];
          for (let x: string | null = cur; x; x = prev.get(x) ?? null) chain.unshift(path.relative(SRC, x));
          offenders.push(chain.join(" -> "));
          break;
        }
        for (const next of graph.get(cur) ?? []) {
          if (prev.has(next)) continue;
          prev.set(next, cur);
          queue.push(next);
        }
      }
    }
    expect(offenders).toEqual([]);
  });
});
