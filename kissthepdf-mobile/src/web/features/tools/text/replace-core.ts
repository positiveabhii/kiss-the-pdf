// Copied from kissthepdf-web/src/features/tools/text/replace-core.ts by scripts/sync-from-web.mjs (source sha256 59ec081e7250).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/** Find and Replace: several rules applied in order, plain text or regex, with case and whole-word options. */

export type ReplaceRule = {
  id: number;
  find: string;
  replace: string;
};

export type ReplaceOptions = {
  regex: boolean;
  caseSensitive: boolean;
  wholeWord: boolean;
  /** Match the replacement's case to each match (cat → dog, Cat → Dog, CAT → DOG). */
  preserveCase: boolean;
  /** In regex mode, ^ and $ match at every line. */
  multiline: boolean;
};

export const DEFAULT_REPLACE_OPTIONS: ReplaceOptions = { regex: false, caseSensitive: false, wholeWord: false, preserveCase: false, multiline: true };

export const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");

/** Build the RegExp for one rule. Throws a readable Error for an invalid pattern. */
export function buildPattern(find: string, o: ReplaceOptions): RegExp {
  let source = o.regex ? find : escapeRegex(find);
  if (o.wholeWord) source = `(?<![\\p{L}\\p{N}_])(?:${source})(?![\\p{L}\\p{N}_])`;
  const flags = `g${o.caseSensitive ? "" : "i"}${o.multiline ? "m" : ""}u`;
  try {
    return new RegExp(source, flags);
  } catch (e) {
    // Retry without the u flag: older patterns such as \- or [\w-] are invalid in unicode mode.
    if (!o.wholeWord) {
      try {
        return new RegExp(source, flags.replace("u", ""));
      } catch {
        /* report the original error */
      }
    }
    throw new Error(`Invalid pattern “${find}”: ${(e as Error).message.replace(/^Invalid regular expression: /, "")}`);
  }
}

/** Apply the case shape of `match` to `replacement`. */
export function matchCase(match: string, replacement: string): string {
  const letters = match.replace(/[^\p{L}]/gu, "");
  if (!letters) return replacement;
  if (letters === letters.toLocaleUpperCase() && letters !== letters.toLocaleLowerCase() && letters.length > 1) return replacement.toLocaleUpperCase();
  if (letters === letters.toLocaleLowerCase()) return replacement.toLocaleLowerCase();
  const first = [...letters][0];
  if (first === first.toLocaleUpperCase()) return replacement.charAt(0).toLocaleUpperCase() + replacement.slice(1);
  return replacement;
}

/** "\n" and "\t" typed in a replacement become a newline and a tab (regex mode). */
const unescapeReplacement = (s: string) => s.replace(/\\(\\|n|t|r)/g, (_m, c: string) => (c === "n" ? "\n" : c === "t" ? "\t" : c === "r" ? "\r" : "\\"));

/** Expand $1, $<name>, $& and $$ in a regex replacement. */
function expand(template: string, match: string, groups: (string | undefined)[], named: Record<string, string> | undefined): string {
  return template.replace(/\$(\$|&|\d{1,2}|<([^>]+)>)/g, (all, tok: string, name?: string) => {
    if (tok === "$") return "$";
    if (tok === "&") return match;
    if (name !== undefined) return named?.[name] ?? "";
    const n = Number(tok);
    if (n >= 1 && n <= groups.length) return groups[n - 1] ?? "";
    return all;
  });
}

export type RuleResult = { id: number; count: number; error?: string };

export function replaceAll(input: string, rules: ReplaceRule[], o: ReplaceOptions): { output: string; results: RuleResult[]; total: number } {
  let text = input;
  const results: RuleResult[] = [];
  for (const r of rules) {
    if (!r.find) {
      results.push({ id: r.id, count: 0 });
      continue;
    }
    let re: RegExp;
    try {
      re = buildPattern(r.find, o);
    } catch (e) {
      results.push({ id: r.id, count: 0, error: (e as Error).message });
      continue;
    }
    let count = 0;
    const template = o.regex ? unescapeReplacement(r.replace) : r.replace;
    text = text.replace(re, (...args: unknown[]) => {
      const match = args[0] as string;
      // args: match, ...groups, offset, string, [namedGroups]
      const hasNamed = typeof args[args.length - 1] === "object" && args[args.length - 1] !== null;
      const named = hasNamed ? (args[args.length - 1] as Record<string, string>) : undefined;
      const groups = args.slice(1, hasNamed ? -3 : -2) as (string | undefined)[];
      if (match === "" && count > 100000) return "";
      count++;
      const out = o.regex ? expand(template, match, groups, named) : template;
      return o.preserveCase ? matchCase(match, out) : out;
    });
    results.push({ id: r.id, count });
  }
  return { output: text, results, total: results.reduce((s, r) => s + r.count, 0) };
}

/** Up to `limit` matches of one rule with surrounding context, for the preview list. */
export function previewMatches(input: string, find: string, o: ReplaceOptions, limit = 200): { index: number; before: string; match: string; after: string; line: number }[] {
  if (!find) return [];
  const re = buildPattern(find, o);
  const out: { index: number; before: string; match: string; after: string; line: number }[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(input)) && out.length < limit) {
    if (m[0] === "") {
      re.lastIndex++;
      continue;
    }
    const start = m.index;
    const end = start + m[0].length;
    const lineStart = input.lastIndexOf("\n", start - 1) + 1;
    const lineEndRaw = input.indexOf("\n", end);
    const lineEnd = lineEndRaw < 0 ? input.length : lineEndRaw;
    out.push({
      index: start,
      before: input.slice(Math.max(lineStart, start - 40), start),
      match: m[0],
      after: input.slice(end, Math.min(lineEnd, end + 40)),
      line: input.slice(0, start).split("\n").length,
    });
  }
  return out;
}
