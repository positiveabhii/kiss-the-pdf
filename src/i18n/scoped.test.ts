import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { tools } from "@/config/tools";
import { useCases } from "@/content/use-cases";
import { toolScope, pageScope } from "./scoped";

// Read, not imported: as an import TypeScript would type the whole 0.5 MB file.
const scopes = JSON.parse(readFileSync(join(process.cwd(), "src/i18n/catalog/_scopes.json"), "utf8")) as {
  areas: Record<string, string[]>;
  pages: Record<string, string[]>;
};

describe("client string scopes", () => {
  it("gives every tool its area's strings, not the every-tool fallback", () => {
    const unmapped = tools.filter((t) => toolScope(t.id) === "area-_all").map((t) => t.id);
    expect(unmapped).toEqual([]);
  });

  it("maps use cases to a tool area", () => {
    for (const u of useCases) expect(toolScope(u.tool)).not.toBe("area-_all");
  });

  it("names a scope for every route-folder client component", () => {
    const names = Object.keys(scopes.pages).map(pageScope);
    expect(new Set(names).size).toBe(names.length);
    expect(pageScope("[lang]/(app)/tools/tool-directory")).toBe("page-tools-tool-directory");
  });

  it("has a generated file for every scope the server can name", () => {
    const dir = join(process.cwd(), "src/i18n/generated");
    if (!existsSync(dir)) return; // written by scripts/gen-client-data.mjs before dev and build
    for (const area of Object.keys(scopes.areas)) expect(existsSync(join(dir, `area-${area}.es.json`))).toBe(true);
    for (const path of Object.keys(scopes.pages)) expect(existsSync(join(dir, `${pageScope(path)}.es.json`))).toBe(true);
    expect(existsSync(join(dir, "index.en.json"))).toBe(true);
  });
});
