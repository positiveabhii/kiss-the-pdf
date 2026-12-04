/**
 * Turns pdf.js text-content items into plain text the way simple ATS
 * parsers and copy-paste do: items in content-stream order, a line break
 * whenever the baseline moves, a space between items on the same line.
 */
export type TextItemLike = { str: string; transform: number[]; hasEOL?: boolean };

export function itemsToText(items: readonly unknown[]): string {
  let out = "";
  let lastY: number | null = null;
  for (const raw of items) {
    const it = raw as Partial<TextItemLike>;
    if (typeof it.str !== "string" || !Array.isArray(it.transform)) continue; // marked-content markers
    const y = it.transform[5];
    if (lastY !== null && Math.abs(y - lastY) > 2) out += "\n";
    else if (out && !out.endsWith(" ") && !out.endsWith("\n") && it.str && !it.str.startsWith(" ")) out += " ";
    out += it.str;
    lastY = y;
  }
  return out
    .replace(/[ \t]+/g, " ")
    .split("\n")
    .map((l) => l.trim())
    .join("\n");
}

/** Lower-cased word tokens (letters and digits, Unicode-aware). */
export function words(text: string): string[] {
  return text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
}

/**
 * Share of the source's words (counted with multiplicity) that also appear
 * in the output. 1 means every word survived; order is not considered.
 */
export function wordCoverage(source: string, output: string): number {
  const src = words(source);
  if (src.length === 0) return 1;
  const have = new Map<string, number>();
  for (const w of words(output)) have.set(w, (have.get(w) ?? 0) + 1);
  let hit = 0;
  for (const w of src) {
    const n = have.get(w) ?? 0;
    if (n > 0) {
      hit++;
      have.set(w, n - 1);
    }
  }
  return hit / src.length;
}

export function median(xs: readonly number[]): number {
  if (xs.length === 0) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** Round to `d` decimals. */
export const round = (v: number, d = 1) => Math.round(v * 10 ** d) / 10 ** d;
