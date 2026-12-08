// Copied from kissthepdf-web/src/features/tools/text/sort-core.ts by scripts/sync-from-web.mjs (source sha256 3613265ef95c).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/** Sort Lines: alphabetical, natural, by length, numeric, random and reverse. */

export type SortMode = "alpha" | "natural" | "length" | "numeric" | "words" | "reverse" | "shuffle" | "none";

export type SortOptions = {
  mode: SortMode;
  descending: boolean;
  caseSensitive: boolean;
  /** Ignore leading "the", "a", "an" (library-style title sorting). */
  ignoreArticles: boolean;
  dedupe: boolean;
  removeEmpty: boolean;
  trim: boolean;
  /** BCP 47 locale for collation (empty = browser default). */
  locale?: string;
};

export const DEFAULT_SORT: SortOptions = { mode: "alpha", descending: false, caseSensitive: false, ignoreArticles: false, dedupe: false, removeEmpty: true, trim: true };

const ARTICLE = /^(?:the|a|an)\s+/i;

/** The first number in a line (handles -3, 1,234.5 and 1e3), or NaN. */
export function leadingNumber(line: string): number {
  const m = /[-+]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?(?:[eE][-+]?\d+)?|[-+]?\.\d+/.exec(line);
  return m ? Number(m[0].replace(/,/g, "")) : NaN;
}

/** Fisher–Yates with the browser's secure random generator (or an injected one for tests). */
export function shuffle<T>(items: T[], rand: (max: number) => number = secureRandom): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Unbiased integer in [0, max) from crypto.getRandomValues. */
export function secureRandom(max: number): number {
  if (max <= 1) return 0;
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  do crypto.getRandomValues(buf);
  while (buf[0] >= limit);
  return buf[0] % max;
}

export function sortLines(input: string, o: SortOptions, rand?: (max: number) => number): { output: string; count: number; removed: number } {
  let lines = input.replace(/\r\n?/g, "\n").split("\n");
  if (lines.length && lines[lines.length - 1] === "" && input.endsWith("\n")) lines.pop();
  const total = lines.length;
  if (o.trim) lines = lines.map((l) => l.trim());
  if (o.removeEmpty) lines = lines.filter((l) => l.trim() !== "");
  if (o.dedupe) {
    const seen = new Set<string>();
    lines = lines.filter((l) => {
      const k = o.caseSensitive ? l : l.toLocaleLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }

  const key = (l: string) => (o.ignoreArticles ? l.replace(ARTICLE, "") : l);
  const collator = new Intl.Collator(o.locale || undefined, {
    numeric: o.mode === "natural",
    sensitivity: o.caseSensitive ? "variant" : "base",
    caseFirst: o.caseSensitive ? "upper" : "false",
  });
  const byText = (a: string, b: string) => collator.compare(key(a), key(b)) || (a < b ? -1 : a > b ? 1 : 0);

  let sorted: string[];
  switch (o.mode) {
    case "none":
      sorted = [...lines];
      break;
    case "reverse":
      sorted = [...lines].reverse();
      break;
    case "shuffle":
      sorted = shuffle(lines, rand);
      break;
    case "length":
      sorted = [...lines].sort((a, b) => [...a].length - [...b].length || byText(a, b));
      break;
    case "words":
      sorted = [...lines].sort((a, b) => wordCount(a) - wordCount(b) || byText(a, b));
      break;
    case "numeric":
      sorted = [...lines].sort((a, b) => {
        const x = leadingNumber(a);
        const y = leadingNumber(b);
        if (Number.isNaN(x) && Number.isNaN(y)) return byText(a, b);
        if (Number.isNaN(x)) return 1; // lines without a number go last
        if (Number.isNaN(y)) return -1;
        return x - y || byText(a, b);
      });
      break;
    default:
      sorted = [...lines].sort(byText);
  }
  if (o.descending && o.mode !== "reverse" && o.mode !== "shuffle" && o.mode !== "none") {
    if (o.mode === "numeric") {
      const withNum = sorted.filter((l) => !Number.isNaN(leadingNumber(l))).reverse();
      sorted = [...withNum, ...sorted.filter((l) => Number.isNaN(leadingNumber(l)))];
    } else sorted.reverse();
  }
  return { output: sorted.join("\n"), count: sorted.length, removed: total - sorted.length };
}

const wordCount = (l: string) => (l.trim() ? l.trim().split(/\s+/).length : 0);
