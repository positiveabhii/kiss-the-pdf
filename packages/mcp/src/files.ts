/**
 * File access for the tools. Everything stays on this computer:
 *
 * - Inputs are read from paths the AI passes (absolute, "~/…", or relative
 *   to KISSTHEPDF_DIR / the working directory).
 * - Only files inside the allowed folders can be read or written. By default
 *   that is the user's home folder; set KISSTHEPDF_ALLOWED_DIRS to a list of
 *   folders (separated by ":" on macOS/Linux, ";" on Windows) to narrow it.
 * - Results are written as new files next to the input (or in `outputDir`).
 *   Nothing is ever overwritten: a "-2", "-3"… suffix is added instead.
 */
import { access, mkdir, readFile, realpath, stat, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";

export const MAX_INPUT_BYTES = 300 * 1024 * 1024;

export class ToolInputError extends Error {}

function expand(p: string): string {
  const trimmed = p.trim().replace(/^["']|["']$/g, "");
  if (trimmed === "~") return homedir();
  if (trimmed.startsWith("~/") || trimmed.startsWith("~\\")) return path.join(homedir(), trimmed.slice(2));
  return trimmed;
}

export function allowedRoots(env: NodeJS.ProcessEnv = process.env): string[] {
  const raw = env.KISSTHEPDF_ALLOWED_DIRS?.trim();
  const list = raw ? raw.split(path.delimiter).filter(Boolean) : [homedir()];
  return list.map((d) => path.resolve(expand(d)));
}

function baseDir(env: NodeJS.ProcessEnv = process.env): string {
  return env.KISSTHEPDF_DIR ? path.resolve(expand(env.KISSTHEPDF_DIR)) : process.cwd();
}

function inside(child: string, root: string): boolean {
  const rel = path.relative(root, child);
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}

async function assertAllowed(target: string): Promise<string> {
  // Resolve symlinks for existing paths so a link can't point outside the allowed folders.
  let real = target;
  try {
    real = await realpath(target);
  } catch {
    try {
      real = path.join(await realpath(path.dirname(target)), path.basename(target));
    } catch {
      real = target;
    }
  }
  const roots = allowedRoots();
  const realRoots = await Promise.all(roots.map((r) => realpath(r).catch(() => r)));
  if (!realRoots.some((r) => inside(real, r))) {
    throw new ToolInputError(
      `${target} is outside the folders this server may use (${roots.join(", ")}). Move the file there, or add its folder to KISSTHEPDF_ALLOWED_DIRS in the MCP server settings.`
    );
  }
  return real;
}

export function resolvePath(p: string): string {
  const e = expand(p);
  if (!e) throw new ToolInputError("A file path is required.");
  return path.isAbsolute(e) ? path.normalize(e) : path.resolve(baseDir(), e);
}

export async function readInput(p: string): Promise<{ path: string; bytes: Uint8Array; name: string }> {
  const full = await assertAllowed(resolvePath(p));
  let info;
  try {
    info = await stat(full);
  } catch {
    throw new ToolInputError(`File not found: ${full}. Use the full path, for example /Users/you/Documents/file.pdf.`);
  }
  if (!info.isFile()) throw new ToolInputError(`${full} is a folder, not a file.`);
  if (info.size > MAX_INPUT_BYTES) throw new ToolInputError(`${full} is ${(info.size / 1048576).toFixed(0)} MB; the limit is ${MAX_INPUT_BYTES / 1048576} MB.`);
  return { path: full, bytes: new Uint8Array(await readFile(full)), name: path.basename(full) };
}

async function exists(p: string): Promise<boolean> {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

/**
 * Pick a free output path: `<dir>/<stem><suffix>.<ext>`, adding -2, -3… if
 * taken. `dir` defaults to the input's folder.
 */
export async function outputPath(opts: { input: string; suffix: string; ext: string; outputDir?: string; name?: string }): Promise<string> {
  const dir = opts.outputDir ? resolvePath(opts.outputDir) : path.dirname(opts.input);
  const stem = opts.name ? opts.name.replace(/\.[^.]+$/, "") : path.basename(opts.input).replace(/\.[^.]+$/, "") + opts.suffix;
  const safeStem = stem.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, "-").slice(0, 180) || "output";
  let candidate = path.join(dir, `${safeStem}.${opts.ext}`);
  for (let i = 2; await exists(candidate); i++) candidate = path.join(dir, `${safeStem}-${i}.${opts.ext}`);
  return candidate;
}

export async function writeOutput(target: string, data: Uint8Array): Promise<{ path: string; bytes: number }> {
  const full = await assertAllowed(target);
  await mkdir(path.dirname(full), { recursive: true });
  // "wx": fail rather than overwrite, even if the file appeared since outputPath() checked.
  await writeFile(full, data, { flag: "wx" });
  return { path: full, bytes: data.length };
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1048576) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1048576).toFixed(2)} MB`;
}
