// Copied from kissthepdf-web/src/features/tools/developer/diff-core.ts by scripts/sync-from-web.mjs (source sha256 a575521d90f9).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { createTwoFilesPatch, diffArrays, diffChars, diffWords, diffWordsWithSpace, type Change } from "diff";

/** Text comparison for the Diff Checker: line rows for side-by-side/unified views, inline word or character diffs, and a unified patch. */

export type DiffOptions = {
  /** Treat lines as equal when they differ only in whitespace (like git diff -w). */
  ignoreWhitespace: boolean;
  ignoreCase: boolean;
  /** Leave lines that are empty or whitespace-only out of the comparison. */
  ignoreBlankLines: boolean;
};

export type Part = { text: string; type: "same" | "add" | "del" };
export type Side = { no: number; text: string; parts?: Part[] };
export type Row = { kind: "same" | "del" | "add" | "change"; left?: Side; right?: Side };
export type Gap = { kind: "gap"; count: number; rows: Row[] };

export type LineStats = { additions: number; deletions: number; changed: number; unchanged: number; similarity: number };

/** How long a diff may take before we give up and say so. */
export const DIFF_TIMEOUT_MS = 4000;

export function splitLines(s: string): string[] {
  if (s === "") return [];
  const lines = s.split(/\r\n|\r|\n/);
  if (lines[lines.length - 1] === "") lines.pop();
  return lines;
}

function lineKey(s: string, o: DiffOptions): string {
  let k = o.ignoreWhitespace ? s.replace(/\s+/g, "") : s;
  if (o.ignoreCase) k = k.toLowerCase();
  return k;
}

type Rec = { no: number; text: string; key: string };

/** Word-level highlights inside a changed line pair. Falls back to whole-line marks if the pieces don't rebuild the originals. */
export function inlineParts(a: string, b: string, ignoreCase = false): { left: Part[]; right: Part[] } {
  const changes = diffWordsWithSpace(a, b, { ignoreCase });
  const left: Part[] = [];
  const right: Part[] = [];
  for (const c of changes) {
    if (c.added) right.push({ text: c.value, type: "add" });
    else if (c.removed) left.push({ text: c.value, type: "del" });
    else {
      left.push({ text: c.value, type: "same" });
      right.push({ text: c.value, type: "same" });
    }
  }
  const join = (p: Part[]) => p.map((x) => x.text).join("");
  return {
    left: join(left) === a ? left : [{ text: a, type: "del" }],
    right: join(right) === b ? right : [{ text: b, type: "add" }],
  };
}

/** Line-by-line comparison. Returns null if it would take longer than the time limit. */
export function lineDiff(a: string, b: string, o: DiffOptions): { rows: Row[]; stats: LineStats } | null {
  const toRecs = (s: string): Rec[] =>
    splitLines(s)
      .map((text, i) => ({ no: i + 1, text, key: lineKey(text, o) }))
      .filter((r) => !o.ignoreBlankLines || r.text.trim() !== "");
  const oldR = toRecs(a);
  const newR = toRecs(b);
  const changes = diffArrays(oldR, newR, { comparator: (x, y) => x.key === y.key, timeout: DIFF_TIMEOUT_MS });
  if (!changes) return null;

  const rows: Row[] = [];
  let oi = 0;
  let ni = 0;
  let pendingDel: Rec[] = [];
  const flushDel = (adds: Rec[]) => {
    const n = Math.max(pendingDel.length, adds.length);
    for (let i = 0; i < n; i++) {
      const l = pendingDel[i];
      const r = adds[i];
      if (l && r) {
        const { left, right } = inlineParts(l.text, r.text, o.ignoreCase);
        rows.push({ kind: "change", left: { no: l.no, text: l.text, parts: left }, right: { no: r.no, text: r.text, parts: right } });
      } else if (l) rows.push({ kind: "del", left: { no: l.no, text: l.text } });
      else rows.push({ kind: "add", right: { no: r.no, text: r.text } });
    }
    pendingDel = [];
  };
  for (const c of changes) {
    const n = c.count;
    if (c.removed) {
      pendingDel = pendingDel.concat(oldR.slice(oi, oi + n));
      oi += n;
    } else if (c.added) {
      flushDel(newR.slice(ni, ni + n));
      ni += n;
    } else {
      flushDel([]);
      for (let i = 0; i < n; i++) {
        const l = oldR[oi + i];
        const r = newR[ni + i];
        rows.push({ kind: "same", left: { no: l.no, text: l.text }, right: { no: r.no, text: r.text } });
      }
      oi += n;
      ni += n;
    }
  }
  flushDel([]);

  let additions = 0;
  let deletions = 0;
  let changed = 0;
  let unchanged = 0;
  for (const r of rows) {
    if (r.kind === "same") unchanged++;
    else if (r.kind === "add") additions++;
    else if (r.kind === "del") deletions++;
    else {
      changed++;
      additions++;
      deletions++;
    }
  }
  const total = Math.max(oldR.length, newR.length);
  return { rows, stats: { additions, deletions, changed, unchanged, similarity: total ? unchanged / total : 1 } };
}

/** Replaces long runs of unchanged rows with a gap, keeping `context` rows around each change. */
export function collapseRows(rows: Row[], context = 3): (Row | Gap)[] {
  const out: (Row | Gap)[] = [];
  let i = 0;
  while (i < rows.length) {
    if (rows[i].kind !== "same") {
      out.push(rows[i++]);
      continue;
    }
    let j = i;
    while (j < rows.length && rows[j].kind === "same") j++;
    const run = rows.slice(i, j);
    const keepBefore = i === 0 ? 0 : context;
    const keepAfter = j === rows.length ? 0 : context;
    if (run.length > keepBefore + keepAfter + 1) {
      out.push(...run.slice(0, keepBefore));
      const hidden = run.slice(keepBefore, run.length - keepAfter);
      out.push({ kind: "gap", count: hidden.length, rows: hidden });
      out.push(...run.slice(run.length - keepAfter));
    } else out.push(...run);
    i = j;
  }
  return out;
}

export type UnifiedLine = { kind: "same" | "del" | "add"; oldNo?: number; newNo?: number; text: string; parts?: Part[] };

/** Unified order: within each changed block, every removed line comes before the added lines. */
export function unifiedLines(rows: Row[]): UnifiedLine[] {
  const out: UnifiedLine[] = [];
  let dels: UnifiedLine[] = [];
  let adds: UnifiedLine[] = [];
  const flush = () => {
    out.push(...dels, ...adds);
    dels = [];
    adds = [];
  };
  for (const r of rows) {
    if (r.kind === "same") {
      flush();
      out.push({ kind: "same", oldNo: r.left!.no, newNo: r.right!.no, text: r.right!.text });
    } else {
      if (r.left) dels.push({ kind: "del", oldNo: r.left.no, text: r.left.text, parts: r.left.parts });
      if (r.right) adds.push({ kind: "add", newNo: r.right.no, text: r.right.text, parts: r.right.parts });
    }
  }
  flush();
  return out;
}

/** Word or character diff of the whole text, as one inline sequence. Null on timeout. */
export function inlineDiff(a: string, b: string, granularity: "word" | "char", o: Pick<DiffOptions, "ignoreCase" | "ignoreWhitespace">): { parts: Part[]; added: number; removed: number } | null {
  const opts = { ignoreCase: o.ignoreCase, timeout: DIFF_TIMEOUT_MS };
  const changes: Change[] | undefined =
    granularity === "char" ? diffChars(a, b, opts) : o.ignoreWhitespace ? diffWords(a, b, opts) : diffWordsWithSpace(a, b, opts);
  if (!changes) return null;
  let added = 0;
  let removed = 0;
  const parts: Part[] = changes.map((c) => {
    if (c.added) added += c.count;
    if (c.removed) removed += c.count;
    return { text: c.value, type: c.added ? "add" : c.removed ? "del" : "same" };
  });
  return { parts, added, removed };
}

/** A standard unified diff (git apply / patch compatible) of the exact texts. */
export function unifiedPatch(a: string, b: string, nameA = "original.txt", nameB = "changed.txt", context = 3): string {
  return createTwoFilesPatch(nameA, nameB, a, b, undefined, undefined, { context });
}
