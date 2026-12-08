// Copied from kissthepdf-web/src/features/tools/text/lines-core.ts by scripts/sync-from-web.mjs (source sha256 d88bc0d36ffc).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/** Add or remove line numbers. */

export type NumberFormat = "dot" | "paren" | "colon" | "bracket" | "tab" | "pipe" | "custom";

export const NUMBER_FORMATS: { value: NumberFormat; label: string; render: (n: string) => string }[] = [
  { value: "dot", label: "1. ", render: (n) => `${n}. ` },
  { value: "paren", label: "1) ", render: (n) => `${n}) ` },
  { value: "colon", label: "1: ", render: (n) => `${n}: ` },
  { value: "bracket", label: "[1] ", render: (n) => `[${n}] ` },
  { value: "pipe", label: "1 | ", render: (n) => `${n} | ` },
  { value: "tab", label: "1 + tab", render: (n) => `${n}\t` },
];

export type LineNumberOptions = {
  start: number;
  step: number;
  format: NumberFormat;
  /** Used when format is "custom"; "#" is replaced by the number. */
  template: string;
  /** Pad numbers: "none", "zeros" (001) or "spaces" (right-aligned). */
  pad: "none" | "zeros" | "spaces";
  /** Leave blank lines unnumbered (and don't count them). */
  skipEmpty: boolean;
};

export const DEFAULT_LINE_NUMBERS: LineNumberOptions = { start: 1, step: 1, format: "dot", template: "#. ", pad: "none", skipEmpty: false };

export function addLineNumbers(input: string, o: LineNumberOptions): string {
  const lines = input.replace(/\r\n?/g, "\n").split("\n");
  const numbered = o.skipEmpty ? lines.filter((l) => l.trim()).length : lines.length;
  const step = Number.isFinite(o.step) && o.step !== 0 ? o.step : 1;
  const start = Number.isFinite(o.start) ? o.start : 1;
  const last = start + step * Math.max(0, numbered - 1);
  const width = Math.max(String(start).length, String(last).length);
  const fmt = NUMBER_FORMATS.find((f) => f.value === o.format);
  let n = start;
  return lines
    .map((line) => {
      if (o.skipEmpty && !line.trim()) return line;
      let s = String(n);
      if (o.pad === "zeros") s = n < 0 ? `-${String(-n).padStart(width - 1, "0")}` : s.padStart(width, "0");
      else if (o.pad === "spaces") s = s.padStart(width, " ");
      n += step;
      const prefix = o.format === "custom" || !fmt ? (o.template.includes("#") ? o.template.replace(/#/g, s) : `${s}${o.template}`) : fmt.render(s);
      return prefix + line;
    })
    .join("\n");
}

/**
 * Remove leading line numbers such as "12. ", "12) ", "[12] ", "12: ", "12 | "
 * or "12<tab>". A bare number followed by spaces ("12  text") is only treated
 * as a line number when most lines start that way, so "2024 was a good year"
 * on its own is left alone.
 */
export function removeLineNumbers(input: string): { output: string; removed: number } {
  const marked = /^\s*(?:\[\d+\]|\(\d+\)|\d+[.):](?=[ \t]|$)|\d+\s*\||\d+\t)[ \t]?/;
  const bare = /^\s*\d+ +/;
  const lines = input.replace(/\r\n?/g, "\n").split("\n");
  const nonEmpty = lines.filter((l) => l.trim());
  const bareShare = nonEmpty.length ? nonEmpty.filter((l) => bare.test(l) || marked.test(l)).length / nonEmpty.length : 0;
  let removed = 0;
  const output = lines
    .map((l) => {
      const m = marked.exec(l) ?? (bareShare >= 0.8 ? bare.exec(l) : null);
      if (!m) return l;
      removed++;
      return l.slice(m[0].length);
    })
    .join("\n");
  return { output, removed };
}
