import type { ToolOutput } from "./ToolResult";
import { msg } from "@/i18n/msg";
import { makeTranslate, type Translate } from "@/i18n/format";

const english = makeTranslate(undefined);

/**
 * The DOM-free half of batch mode (see BatchRunner.tsx for the UI and the
 * loop): queue state transitions, overall progress, ZIP entry naming, and
 * what a tool's output means for one file of a batch. No React, no browser
 * APIs, so it is unit-tested from Node (batch.test.ts).
 */

/** Most files one batch will take; anything beyond is reported, not silently dropped. */
export const BATCH_MAX_FILES = 200;

export type BatchStatus =
  /** Waiting for its turn. */
  | "queued"
  /** The one file being processed right now. */
  | "working"
  | "done"
  /** Couldn't be processed; `reason` says why. The batch carried on. */
  | "failed"
  /** Never started because the batch was cancelled first. */
  | "cancelled";

export interface BatchItem<I, O> {
  id: number;
  input: I;
  status: BatchStatus;
  /** Why it failed (status "failed"). Shown verbatim. */
  reason?: string;
  /** The tool's own progress within this file (status "working"). */
  progress?: { current: number; total: number };
  /** What was produced (status "done"). */
  output?: O;
}

export type BatchPhase =
  /** Picking files and settings. */
  | "setup"
  | "running"
  | "finished";

export interface BatchState<I, O> {
  phase: BatchPhase;
  items: BatchItem<I, O>[];
  /** Ids are never reused, so a removed file can't be confused with a later one. */
  nextId: number;
  /** Cancel was pressed: the current file finishes, nothing new starts. */
  stopRequested: boolean;
}

export type BatchAction<I, O> =
  | { type: "add"; inputs: I[] }
  | { type: "remove"; id: number }
  | { type: "start" }
  | { type: "begin"; id: number }
  | { type: "progress"; id: number; current: number; total: number }
  | { type: "succeed"; id: number; output: O }
  | { type: "fail"; id: number; reason: string }
  | { type: "requestStop" }
  | { type: "finish" };

export function initialBatchState<I, O>(inputs: I[] = []): BatchState<I, O> {
  return batchReducer<I, O>(
    { phase: "setup", items: [], nextId: 1, stopRequested: false },
    { type: "add", inputs }
  );
}

function patch<I, O>(
  state: BatchState<I, O>,
  id: number,
  from: BatchStatus[],
  change: (item: BatchItem<I, O>) => BatchItem<I, O>
): BatchState<I, O> {
  let touched = false;
  const items = state.items.map((item) => {
    if (item.id !== id || !from.includes(item.status)) return item;
    touched = true;
    return change(item);
  });
  return touched ? { ...state, items } : state;
}

/**
 * Every transition is guarded by the phase and the item's current status, so
 * a late or repeated dispatch (a progress tick after the file finished, a
 * second "start") leaves the state alone instead of corrupting it.
 */
export function batchReducer<I, O>(state: BatchState<I, O>, action: BatchAction<I, O>): BatchState<I, O> {
  switch (action.type) {
    case "add": {
      if (state.phase !== "setup") return state;
      const room = Math.max(0, BATCH_MAX_FILES - state.items.length);
      const inputs = action.inputs.slice(0, room);
      if (inputs.length === 0) return state;
      const added = inputs.map((input, i): BatchItem<I, O> => ({ id: state.nextId + i, input, status: "queued" }));
      return { ...state, items: [...state.items, ...added], nextId: state.nextId + added.length };
    }
    case "remove": {
      if (state.phase !== "setup") return state;
      const items = state.items.filter((item) => item.id !== action.id);
      return items.length === state.items.length ? state : { ...state, items };
    }
    case "start": {
      if (state.phase !== "setup" || !state.items.some((i) => i.status === "queued")) return state;
      return { ...state, phase: "running", stopRequested: false };
    }
    case "begin": {
      if (state.phase !== "running") return state;
      // Strictly one at a time: refuse to start a file while another is working.
      if (state.items.some((i) => i.status === "working")) return state;
      return patch(state, action.id, ["queued"], (item) => ({ ...item, status: "working", progress: undefined }));
    }
    case "progress": {
      if (state.phase !== "running") return state;
      return patch(state, action.id, ["working"], (item) => ({
        ...item,
        progress: { current: action.current, total: action.total },
      }));
    }
    case "succeed": {
      if (state.phase !== "running") return state;
      return patch(state, action.id, ["working"], (item) => ({
        ...item,
        status: "done",
        progress: undefined,
        output: action.output,
      }));
    }
    case "fail": {
      // Also allowed during setup: a file that can't even be opened is marked
      // failed up front and skipped by the run.
      if (state.phase === "finished") return state;
      return patch(state, action.id, ["queued", "working"], (item) => ({
        ...item,
        status: "failed",
        progress: undefined,
        reason: action.reason,
      }));
    }
    case "requestStop": {
      if (state.phase !== "running" || state.stopRequested) return state;
      return { ...state, stopRequested: true };
    }
    case "finish": {
      if (state.phase !== "running") return state;
      return {
        ...state,
        phase: "finished",
        stopRequested: false,
        items: state.items.map((item) => {
          // Whatever never got its turn was cancelled, not failed.
          if (item.status === "queued") return { ...item, status: "cancelled" };
          // The loop was torn down mid-file; there is no result for it.
          if (item.status === "working") return { ...item, status: "cancelled", progress: undefined };
          return item;
        }),
      };
    }
  }
}

/** Ids still waiting for a turn, in queue order. */
export function queuedIds<I, O>(items: BatchItem<I, O>[]): number[] {
  return items.filter((i) => i.status === "queued").map((i) => i.id);
}

export interface BatchCounts {
  total: number;
  queued: number;
  working: number;
  done: number;
  failed: number;
  cancelled: number;
}

export function countByStatus<I, O>(items: BatchItem<I, O>[]): BatchCounts {
  const counts: BatchCounts = { total: items.length, queued: 0, working: 0, done: 0, failed: 0, cancelled: 0 };
  for (const item of items) counts[item.status]++;
  return counts;
}

export interface OverallProgress {
  /** Files that are settled: done, failed or cancelled. */
  settled: number;
  total: number;
  /** 0..1, including how far the current file has got. */
  fraction: number;
  /** 0..100, whole number. Only 100 when every file is settled. */
  percent: number;
}

/**
 * Overall progress across the batch. Each file is worth the same share; the
 * file being worked on contributes its own page progress, so the bar keeps
 * moving through a long file instead of jumping once per file.
 */
export function overallProgress<I, O>(items: BatchItem<I, O>[]): OverallProgress {
  const total = items.length;
  if (total === 0) return { settled: 0, total: 0, fraction: 0, percent: 0 };
  let settled = 0;
  let partial = 0;
  for (const item of items) {
    if (item.status === "done" || item.status === "failed" || item.status === "cancelled") settled++;
    else if (item.status === "working" && item.progress && item.progress.total > 0) {
      const f = item.progress.current / item.progress.total;
      // A tool reporting "page 12 of 10" or NaN must not push the bar past this file's share.
      partial += Number.isFinite(f) ? Math.min(1, Math.max(0, f)) : 0;
    }
  }
  const fraction = Math.min(1, (settled + partial) / total);
  const percent = settled === total ? 100 : Math.min(99, Math.floor(fraction * 100));
  return { settled, total, fraction, percent };
}

/**
 * Split what a drop adds into what fits under the batch limit and how many
 * were left out, so the UI can say so.
 */
export function takeWithinLimit<T>(
  currentCount: number,
  incoming: T[],
  limit: number = BATCH_MAX_FILES
): { accepted: T[]; overflow: number } {
  const room = Math.max(0, limit - currentCount);
  const accepted = incoming.slice(0, room);
  return { accepted, overflow: incoming.length - accepted.length };
}

function splitExtension(name: string): { base: string; ext: string } {
  const dot = name.lastIndexOf(".");
  // ".gitignore" and "file." have no usable extension.
  if (dot <= 0 || dot === name.length - 1) return { base: name, ext: "" };
  return { base: name.slice(0, dot), ext: name.slice(dot) };
}

/** A name that is safe as a single ZIP entry: no folders, no control characters, never empty. */
export function safeEntryName(name: string): string {
  const cleaned = name
    .replace(/[\\/]+/g, "-")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim();
  return cleaned === "" || cleaned === "." || cleaned === ".." ? "file" : cleaned;
}

/**
 * ZIP entry names for a list of output names, in the same order, with no two
 * alike: "a.pdf", "a.pdf", "a.pdf" → "a.pdf", "a (2).pdf", "a (3).pdf".
 *
 * Names are compared without regard to case, because the archive will be
 * unpacked onto file systems (macOS, Windows) where "A.pdf" and "a.pdf" are
 * the same file. A generated name never collides with a name another input
 * already has ("a.pdf", "a.pdf", "a (2).pdf" → "a.pdf", "a (3).pdf",
 * "a (2).pdf"): real names are reserved first and keep their spelling.
 */
export function dedupeFileNames(names: string[]): string[] {
  const safe = names.map(safeEntryName);
  const key = (n: string) => n.toLowerCase();

  // First occurrence of each name keeps it; reserve those before inventing any.
  const taken = new Set<string>();
  const keeps = safe.map((n) => {
    if (taken.has(key(n))) return false;
    taken.add(key(n));
    return true;
  });

  return safe.map((n, i) => {
    if (keeps[i]) return n;
    const { base, ext } = splitExtension(n);
    for (let k = 2; ; k++) {
      const candidate = `${base} (${k})${ext}`;
      if (!taken.has(key(candidate))) {
        taken.add(key(candidate));
        return candidate;
      }
    }
  });
}

export type BatchFileResult =
  | { ok: true; data: Uint8Array; fileName: string; mimeType?: string; note?: string }
  | { ok: false; reason: string };

/**
 * What one file's `ToolOutput` means inside a batch.
 *
 *  - `file`: the result. Its title/summary become the line shown next to it.
 *  - `report` with a `download`: the download is the result. The on-screen
 *    report body is NOT shown in batch mode, so a tool may only opt in if
 *    nothing in that body is something the person needs (see the README).
 *  - `report` without a download, or `files`: there is no single output file
 *    to collect, so the file fails with a reason rather than being dropped
 *    or half-saved.
 */
export function batchResultFrom(output: ToolOutput): BatchFileResult {
  if (output.kind === "file") {
    const note = [output.title, output.summary].filter(Boolean).join(" · ");
    return { ok: true, data: output.data, fileName: output.fileName, mimeType: output.mimeType, note: note || undefined };
  }
  if (output.kind === "report" && output.download) {
    const { data, fileName, mimeType } = output.download;
    return { ok: true, data, fileName, mimeType, note: output.title };
  }
  if (output.kind === "files") {
    return {
      ok: false,
      reason: msg("This tool made several files from this PDF, which batch mode can't collect. Process this file on its own."),
    };
  }
  return {
    ok: false,
    reason: msg("This tool produced a report instead of a file for this PDF. Process this file on its own to see it."),
  };
}

/** One line for the end of a batch: "5 of 7 files done · 1 failed · 1 cancelled". */
export function summarize(counts: BatchCounts): string {
  const parts = [`${counts.done} of ${counts.total} file${counts.total === 1 ? "" : "s"} done`];
  if (counts.failed) parts.push(`${counts.failed} failed`);
  if (counts.cancelled) parts.push(`${counts.cancelled} cancelled`);
  return parts.join(" · ");
}

function listNames(names: string[], max = 3): string {
  const shown = names.slice(0, max).map((n) => `"${n}"`).join(", ");
  return names.length > max ? `${shown} and ${names.length - max} more` : shown;
}

/**
 * What to tell the person about the parts of a drop that were not added:
 * files that aren't PDFs, folders with no PDF in them, and files beyond the
 * batch limit. Null when everything was taken.
 */
export function describeSkipped(
  rejectedNames: string[],
  emptyFolders: string[],
  overflow: number,
  limit: number = BATCH_MAX_FILES,
  /** The page's translator (useT()); English by default. */
  t: Translate = english
): string | null {
  const parts: string[] = [];
  if (rejectedNames.length === 1) parts.push(t("{names} isn't a PDF, so it was left out.", { names: listNames(rejectedNames) }));
  else if (rejectedNames.length > 1) {
    parts.push(t("{count} files aren't PDFs, so they were left out: {names}.", { count: rejectedNames.length, names: listNames(rejectedNames) }));
  }
  if (emptyFolders.length === 1) parts.push(t("No PDFs were found in the folder {names}.", { names: listNames(emptyFolders) }));
  else if (emptyFolders.length > 1) parts.push(t("No PDFs were found in these folders: {names}.", { names: listNames(emptyFolders) }));
  if (overflow > 0) {
    parts.push(
      overflow === 1
        ? t("A batch takes up to {limit} files, so 1 file was left out. Run it as a second batch.", { limit })
        : t("A batch takes up to {limit} files, so {count} files were left out. Run them as a second batch.", { limit, count: overflow })
    );
  }
  return parts.length ? parts.join(" ") : null;
}
