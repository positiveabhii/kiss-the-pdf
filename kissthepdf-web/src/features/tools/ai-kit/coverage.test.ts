import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { tools } from "@/config/tools";
import { AI_COVERAGE } from "./coverage";

const ROOT = resolve(__dirname, "../../..");
const TOOLS_DIR = resolve(__dirname, "..");

function registries(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...registries(p));
    else if (name === "registry.ts") out.push(p);
  }
  return out;
}

function resolveModule(spec: string, from: string): string | undefined {
  const base = spec.startsWith("@/") ? join(ROOT, spec.slice(2)) : spec.startsWith(".") ? resolve(dirname(from), spec) : undefined;
  if (!base) return undefined;
  return [base, `${base}.tsx`, `${base}.ts`, join(base, "index.tsx"), join(base, "index.ts")].find((p) => existsSync(p) && statSync(p).isFile());
}

/** Tool id → the module files its registry entry imports. */
function componentFiles(): Map<string, string[]> {
  const map = new Map<string, string[]>();
  for (const reg of registries(TOOLS_DIR)) {
    const src = readFileSync(reg, "utf8");
    // A factory such as `imageToPdf("PngToPdf")` or `doc("invoice")` imports a module declared once in the file.
    const fileImports = [...src.matchAll(/import\(\s*["']([^"']+)["']\s*\)/g)].map((m) => resolveModule(m[1], reg)).filter(Boolean) as string[];
    const lines = src.split("\n");
    lines.forEach((line, i) => {
      // One entry per line: `"tool-id": () => import("./X")`, `"tool-id": factory("X")`, or an import on the next line.
      const m = /^\s*["']?([a-z0-9][a-z0-9-]*)["']?\s*:\s*(.*)$/.exec(line);
      if (!m || /^\s*(?:\/\/|\*)/.test(line)) return;
      const [, id, first] = m;
      const rest = /import\(/.test(first) ? first : `${first} ${lines[i + 1] ?? ""}`;
      const direct = /import\(\s*["']([^"']+)["']\s*\)/.exec(rest);
      const file = direct ? resolveModule(direct[1], reg) : undefined;
      if (!map.has(id) || file) map.set(id, file ? [file] : fileImports);
    });
  }
  return map;
}

/** The file and the local modules it imports (one level), as text. */
function sourceWithLocalImports(file: string): string {
  const src = readFileSync(file, "utf8");
  const parts = [src];
  for (const m of src.matchAll(/from\s+["']((?:\.|@\/features)[^"']+)["']/g)) {
    const p = resolveModule(m[1], file);
    if (p) parts.push(readFileSync(p, "utf8"));
  }
  return parts.join("\n");
}

describe("AI coverage", () => {
  it("has an entry for every tool and no unknown ids", () => {
    const ids = new Set(tools.map((t) => t.id));
    expect([...ids].filter((id) => !(id in AI_COVERAGE))).toEqual([]);
    expect(Object.keys(AI_COVERAGE).filter((id) => !ids.has(id))).toEqual([]);
  });

  it("gives every entry a reason or at least one action", () => {
    for (const [id, c] of Object.entries(AI_COVERAGE)) {
      if ("ai" in c) expect(c.ai.length, id).toBeGreaterThan(0);
      else expect(c.none.length, id).toBeGreaterThan(20);
    }
  });

  it("offers no AI on security-sensitive generators", () => {
    for (const id of ["password-generator", "passphrase-generator", "secret-key-generator", "totp-generator", "hash-generator", "jwt-decoder", "encrypt-text", "key-pair-generator", "bcrypt-generator"]) {
      expect("none" in AI_COVERAGE[id], id).toBe(true);
    }
  });

  it("only lists AI for tools whose component actually uses it", () => {
    const files = componentFiles();
    const missing: string[] = [];
    for (const [id, c] of Object.entries(AI_COVERAGE)) {
      if (!("ai" in c)) continue;
      const candidates = files.get(id) ?? [];
      const ok = candidates.some((f) => /\bAiAssist\b|\bAiPdfTool\b/.test(sourceWithLocalImports(f)));
      if (!ok) missing.push(id);
    }
    expect(missing).toEqual([]);
  });
});
