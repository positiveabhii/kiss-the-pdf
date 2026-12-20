/**
 * qpdf (WebAssembly) for Node, with the same contract as the site's browser
 * runner (src/features/tools/core/qpdf.ts): write the input to `{in}`, run,
 * read `{out}` back.
 *
 * Important for MCP over stdio: this Emscripten build writes its diagnostics
 * with the `console.log` / `console.error` it captures while the factory
 * runs. Over stdio, anything on stdout corrupts the protocol stream, so the
 * console is swapped for capturing wrappers during that window, and the
 * wrappers never write to stdout.
 */
import { createRequire } from "node:module";
import type { QpdfRunner } from "@/features/tools/security/ops/qpdf-ops";

interface QpdfInstance {
  callMain(args: string[]): number;
  FS: {
    writeFile(path: string, data: Uint8Array): void;
    readFile(path: string): Uint8Array;
    unlink(path: string): void;
    mkdir(path: string): void;
    rmdir(path: string): void;
    readdir(path: string): string[];
  };
}

type Factory = (opts: { locateFile?: (p: string) => string; noInitialRun?: boolean }) => Promise<QpdfInstance>;

const require = createRequire(import.meta.url);

let instance: Promise<QpdfInstance> | null = null;
let stdout: string[] = [];
let stderr: string[] = [];
let counter = 0;

function load(): Promise<QpdfInstance> {
  instance ??= (async () => {
    const entry = require.resolve("@neslinesli93/qpdf-wasm");
    const wasm = entry.replace(/qpdf\.js$/, "qpdf.wasm");
    const factory = require("@neslinesli93/qpdf-wasm") as Factory;
    const original = { log: console.log, error: console.error, warn: console.warn };
    console.log = (...a: unknown[]) => void stdout.push(a.join(" "));
    console.error = (...a: unknown[]) => void stderr.push(a.join(" "));
    console.warn = (...a: unknown[]) => void stderr.push(a.join(" "));
    try {
      return await factory({ locateFile: () => wasm, noInitialRun: true });
    } finally {
      Object.assign(console, original);
    }
  })();
  return instance;
}

export const runQpdfNode: QpdfRunner = async (input, args, opts) => {
  const readOutput = opts?.readOutput ?? true;
  const q = await load();
  const dir = `/run${++counter}`;
  const inPath = `${dir}/in.pdf`;
  const outPath = `${dir}/out.pdf`;
  q.FS.mkdir(dir);
  stdout = [];
  stderr = [];
  try {
    q.FS.writeFile(inPath, input);
    // Whole-argument substitution only, so a password can never be altered.
    const code = q.callMain(args.map((a) => (a === "{in}" ? inPath : a === "{out}" ? outPath : a)));
    let output: Uint8Array | null = null;
    if (readOutput && (code === 0 || code === 3)) {
      try {
        output = q.FS.readFile(outPath).slice();
      } catch {
        output = null;
      }
    }
    return { code, output, stdout: stdout.join("\n"), stderr: stderr.join("\n") };
  } finally {
    let files: string[] = [];
    try {
      files = q.FS.readdir(dir).filter((f) => f !== "." && f !== "..");
    } catch {
      /* nothing to clean */
    }
    for (const f of files) {
      try {
        q.FS.unlink(`${dir}/${f}`);
      } catch {
        /* ignore */
      }
    }
    try {
      q.FS.rmdir(dir);
    } catch {
      /* ignore */
    }
  }
};
