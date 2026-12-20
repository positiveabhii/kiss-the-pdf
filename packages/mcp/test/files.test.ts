import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { allowedRoots, outputPath, readInput, writeOutput } from "../src/files";

let dir: string;
const saved = process.env.KISSTHEPDF_ALLOWED_DIRS;

beforeEach(async () => {
  dir = await mkdtemp(path.join(tmpdir(), "ktp-mcp-"));
  process.env.KISSTHEPDF_ALLOWED_DIRS = dir;
});
afterEach(() => {
  process.env.KISSTHEPDF_ALLOWED_DIRS = saved;
});

describe("files", () => {
  it("reads files inside the allowed folders", async () => {
    await writeFile(path.join(dir, "a.pdf"), "x");
    const f = await readInput(path.join(dir, "a.pdf"));
    expect(f.name).toBe("a.pdf");
    expect(f.bytes.length).toBe(1);
  });

  it("refuses files outside the allowed folders, including via ..", async () => {
    await expect(readInput("/etc/hosts")).rejects.toThrow(/outside the folders/);
    await expect(readInput(path.join(dir, "..", "x.pdf"))).rejects.toThrow(/outside the folders/);
  });

  it("explains a missing file", async () => {
    await expect(readInput(path.join(dir, "missing.pdf"))).rejects.toThrow(/File not found/);
  });

  it("never overwrites: picks -2, -3… and writes exclusively", async () => {
    const input = path.join(dir, "report.pdf");
    await writeFile(input, "orig");
    const first = await outputPath({ input, suffix: "-merged", ext: "pdf" });
    expect(path.basename(first)).toBe("report-merged.pdf");
    await writeOutput(first, new Uint8Array([1]));
    const second = await outputPath({ input, suffix: "-merged", ext: "pdf" });
    expect(path.basename(second)).toBe("report-merged-2.pdf");
    await expect(writeOutput(first, new Uint8Array([2]))).rejects.toThrow();
    expect((await readFile(first))[0]).toBe(1);
    expect(await readFile(input, "utf8")).toBe("orig");
  });

  it("sanitises a custom output name", async () => {
    const p = await outputPath({ input: path.join(dir, "a.pdf"), suffix: "", ext: "pdf", name: "../../evil:name.pdf" });
    expect(path.dirname(p)).toBe(dir);
    expect(path.basename(p)).toBe("..-..-evil-name.pdf");
  });

  it("splits KISSTHEPDF_ALLOWED_DIRS on the platform delimiter", () => {
    expect(allowedRoots({ KISSTHEPDF_ALLOWED_DIRS: ["/a", "/b"].join(path.delimiter) })).toEqual(["/a", "/b"]);
  });
});
