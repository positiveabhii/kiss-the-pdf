// Copied from kissthepdf-web/src/features/tools/organization/ops/split.ts by scripts/sync-from-web.mjs (source sha256 d89f96768d5f).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { PDFDocument, type PDFRef } from "@cantoo/pdf-lib";

import { loadPdf, outputName, savePdf, UserFacingError } from "../../core/pdf-io";
import { throwIfAborted, type OpOptions } from "./assemble";
import { copyOutlines } from "./outline";
import { parseRangeGroups, rangeLabel, type RangeGroup } from "./ranges";

export type SplitMode =
  /** One file per page. */
  | { mode: "single" }
  /** Consecutive chunks of `size` pages (last chunk may be shorter). */
  | { mode: "every"; size: number }
  /** One file per comma-separated range: "1-3, 4-6, 7-". */
  | { mode: "ranges"; ranges: string }
  /** All the listed ranges, in the order typed, combined into one file. */
  | { mode: "extract"; ranges: string };

export interface SplitFile {
  fileName: string;
  data: Uint8Array;
  pageCount: number;
}

/** The groups a split would produce (also used by the UI for a live preview). */
export function splitGroups(mode: SplitMode, pageCount: number): RangeGroup[] {
  switch (mode.mode) {
    case "single":
      return Array.from({ length: pageCount }, (_, i) => ({ start: i + 1, end: i + 1 }));
    case "every": {
      const n = Math.floor(mode.size);
      if (!Number.isFinite(n) || n < 1) throw new UserFacingError("Enter a number of pages of 1 or more.");
      const groups: RangeGroup[] = [];
      for (let s = 1; s <= pageCount; s += n) groups.push({ start: s, end: Math.min(pageCount, s + n - 1) });
      return groups;
    }
    case "ranges":
    case "extract":
      return parseRangeGroups(mode.ranges, pageCount);
  }
}

async function buildRange(src: PDFDocument, groups: RangeGroup[]): Promise<PDFDocument> {
  const out = await PDFDocument.create();
  const indices = groups.flatMap((g) =>
    Array.from({ length: g.end - g.start + 1 }, (_, i) => g.start - 1 + i)
  );
  const pages = await out.copyPages(src, indices);
  const pageMap = new Map<number, PDFRef>();
  pages.forEach((p, i) => {
    out.addPage(p);
    if (!pageMap.has(indices[i])) pageMap.set(indices[i], p.ref);
  });
  // Each part keeps the bookmarks that point at its own pages.
  copyOutlines(out, [src], [pageMap]);
  return out;
}

export async function splitPdf(
  bytes: Uint8Array,
  sourceName: string,
  mode: SplitMode,
  { onProgress, signal }: OpOptions = {}
): Promise<SplitFile[]> {
  const src = await loadPdf(bytes);
  const groups = splitGroups(mode, src.getPageCount());
  if (mode.mode === "extract") {
    const out = await buildRange(src, groups);
    onProgress?.(1, 1);
    return [
      { fileName: outputName(sourceName, "extracted"), data: await savePdf(out), pageCount: out.getPageCount() },
    ];
  }
  const files: SplitFile[] = [];
  const used = new Map<string, number>();
  for (let i = 0; i < groups.length; i++) {
    throwIfAborted(signal);
    const out = await buildRange(src, [groups[i]]);
    let label = rangeLabel(groups[i]);
    // The same range typed twice still gets two distinct names.
    const seen = used.get(label) ?? 0;
    used.set(label, seen + 1);
    if (seen) label += `-${seen + 1}`;
    files.push({ fileName: outputName(sourceName, label), data: await savePdf(out), pageCount: out.getPageCount() });
    onProgress?.(i + 1, groups.length);
  }
  return files;
}
