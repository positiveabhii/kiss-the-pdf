// Copied from kissthepdf-web/src/features/tools/organization/ops/merge.ts by scripts/sync-from-web.mjs (source sha256 52e01707ef93).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { PDFDocument } from "@cantoo/pdf-lib";

import { loadPdf, savePdf, UserFacingError } from "../../core/pdf-io";
import { assemblePdf, type OpOptions, type PagePlanItem } from "./assemble";
import { parsePages } from "./ranges";

export interface MergeInput {
  bytes: Uint8Array;
  /** Shown in error messages. */
  name: string;
  /** "1-3, 5" — blank means every page. */
  range?: string;
}

/** Merge PDFs in the given order, each optionally limited to a page range. */
export async function mergePdfs(
  inputs: MergeInput[],
  opts: OpOptions = {}
): Promise<{ data: Uint8Array; pageCount: number }> {
  if (inputs.length === 0) throw new UserFacingError("Add at least one PDF.");
  const sources: PDFDocument[] = [];
  const plan: PagePlanItem[] = [];
  for (let s = 0; s < inputs.length; s++) {
    const input = inputs[s];
    let doc: PDFDocument;
    try {
      doc = await loadPdf(input.bytes);
    } catch (err) {
      throw new UserFacingError(`${input.name}: ${err instanceof Error ? err.message : String(err)}`);
    }
    sources.push(doc);
    let pages: number[];
    if (input.range?.trim()) {
      try {
        pages = parsePages(input.range, doc.getPageCount());
      } catch (err) {
        throw new UserFacingError(`${input.name}: ${err instanceof Error ? err.message : String(err)}`);
      }
    } else {
      pages = doc.getPageIndices().map((i) => i + 1);
    }
    for (const p of pages) plan.push({ kind: "page", source: s, index: p - 1 });
  }
  const out = await assemblePdf(sources, plan, opts);
  return { data: await savePdf(out), pageCount: out.getPageCount() };
}
