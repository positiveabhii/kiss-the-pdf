// Copied from kissthepdf-web/src/features/tools/developer/json-core.ts by scripts/sync-from-web.mjs (source sha256 8bb18eaa5060).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * JSON helpers shared by the JSON tools: parsing with a precise, human
 * location for errors, and stable formatting options.
 */

export class JsonSyntaxError extends Error {
  constructor(
    message: string,
    public line: number,
    public column: number
  ) {
    super(message);
  }
}

/** Line and column (1-based) of a character offset. */
export function lineCol(text: string, offset: number): { line: number; column: number } {
  let line = 1;
  let last = -1;
  for (let i = 0; i < offset && i < text.length; i++) {
    if (text.charCodeAt(i) === 10) {
      line++;
      last = i;
    }
  }
  return { line, column: offset - last };
}

/** JSON.parse with an error that says where the problem is, in plain words. */
export function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    // V8: "... at position 42" or "... (line 3 column 5)"; Firefox: "at line 3 column 5".
    const lc = /line (\d+) column (\d+)/i.exec(msg);
    const pos = /position (\d+)/i.exec(msg);
    let line = 0;
    let column = 0;
    if (lc) {
      line = Number(lc[1]);
      column = Number(lc[2]);
    } else if (pos) {
      ({ line, column } = lineCol(text, Number(pos[1])));
    }
    const reason = msg
      .replace(/^JSON\.parse: /, "")
      .replace(/ in JSON at position \d+.*$/i, "")
      .replace(/,? ?"[^"]*"\.{3}.*$/, "")
      .replace(/ \(line \d+ column \d+\)$/i, "")
      .replace(/ at line \d+ column \d+ of the JSON data$/i, "");
    throw new JsonSyntaxError(line ? `Invalid JSON at line ${line}, column ${column}: ${reason}.` : `Invalid JSON: ${reason}.`, line, column);
  }
}

/** Recursively sorts object keys (arrays keep their order). */
export function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value as Record<string, unknown>)
        .sort((a, b) => a.localeCompare(b))
        .map((k) => [k, sortKeys((value as Record<string, unknown>)[k])])
    );
  }
  return value;
}

export type Indent = "2" | "4" | "tab" | "min";

export function stringify(value: unknown, indent: Indent): string {
  if (indent === "min") return JSON.stringify(value);
  return JSON.stringify(value, null, indent === "tab" ? "\t" : Number(indent));
}
