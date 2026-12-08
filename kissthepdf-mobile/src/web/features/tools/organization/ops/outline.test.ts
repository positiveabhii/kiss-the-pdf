// Copied from kissthepdf-web/src/features/tools/organization/ops/outline.test.ts by scripts/sync-from-web.mjs (source sha256 b453875d4b0d).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { PDFArray, PDFDict, PDFDocument, PDFHexString, PDFName, PDFRef, PDFString } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";

import { buildPdf } from "./assemble";
import { mergePdfs } from "./merge";

/** Add an outline to `doc`: items are [title, dest, children?]; dest builds the /Dest or /A value. */
type Spec = { title: string; dest?: (doc: PDFDocument) => Record<string, unknown>; open?: boolean; children?: Spec[] };

function writeOutline(doc: PDFDocument, items: Spec[]) {
  const ctx = doc.context;
  const rootRef = ctx.nextRef();
  const level = (specs: Spec[], parent: PDFRef): { first: PDFRef; last: PDFRef } => {
    const refs = specs.map(() => ctx.nextRef());
    specs.forEach((spec, i) => {
      const dict: Record<string, unknown> = { Title: PDFHexString.fromText(spec.title), Parent: parent, ...(spec.dest?.(doc) ?? {}) };
      if (i > 0) dict.Prev = refs[i - 1];
      if (i < specs.length - 1) dict.Next = refs[i + 1];
      if (spec.children?.length) {
        const kids = level(spec.children, refs[i]);
        dict.First = kids.first;
        dict.Last = kids.last;
        dict.Count = spec.open ? spec.children.length : -spec.children.length;
      }
      ctx.assign(refs[i], ctx.obj(dict as never));
    });
    return { first: refs[0], last: refs[refs.length - 1] };
  };
  const top = level(items, rootRef);
  ctx.assign(rootRef, ctx.obj({ Type: "Outlines", First: top.first, Last: top.last, Count: items.length }));
  doc.catalog.set(PDFName.of("Outlines"), rootRef);
}

async function makeDoc(pages: number, outline?: (doc: PDFDocument) => void) {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pages; i++) doc.addPage([200 + i, 300]);
  outline?.(doc);
  return doc.save();
}

/** Read the output outline as [title, 0-based page index | null, depth]. */
async function readOutline(bytes: Uint8Array) {
  const doc = await PDFDocument.load(bytes);
  const pageIndex = new Map(doc.getPages().map((p, i) => [p.ref.toString(), i]));
  const rows: [string, number | null, number][] = [];
  const walk = (ref: unknown, depth: number) => {
    let cur = ref;
    while (cur instanceof PDFRef) {
      const item = doc.context.lookup(cur, PDFDict);
      const title = item.get(PDFName.of("Title")) as PDFString | PDFHexString;
      const dest = item.lookupMaybe(PDFName.of("Dest"), PDFArray);
      const target = dest?.get(0);
      rows.push([title.decodeText(), target instanceof PDFRef ? (pageIndex.get(target.toString()) ?? -1) : null, depth]);
      walk(item.get(PDFName.of("First")), depth + 1);
      cur = item.get(PDFName.of("Next"));
    }
  };
  const root = doc.catalog.lookupMaybe(PDFName.of("Outlines"), PDFDict);
  if (root) walk(root.get(PDFName.of("First")), 0);
  return rows;
}

const explicit = (page: number) => (doc: PDFDocument) => ({ Dest: [doc.getPages()[page].ref, PDFName.of("XYZ"), 0, 300, null] });

describe("bookmarks survive organization tools", () => {
  it("merges outlines, remaps pages, resolves named destinations and drops bookmarks to left-out pages", async () => {
    const a = await makeDoc(3, (doc) => {
      // Named destination in the /Names /Dests tree, used through a GoTo action.
      const names = doc.context.obj({ Dests: doc.context.obj({ Names: [PDFString.of("chap1"), [doc.getPages()[1].ref, PDFName.of("Fit")]] }) });
      doc.catalog.set(PDFName.of("Names"), names);
      writeOutline(doc, [
        { title: "Intro", dest: explicit(0) },
        {
          title: "Chapter 1",
          dest: (d) => ({ A: d.context.obj({ S: "GoTo", D: PDFString.of("chap1") }) }),
          open: true,
          children: [{ title: "Section 1.1", dest: explicit(2) }],
        },
      ]);
    });
    const b = await makeDoc(2, (doc) => {
      // PDF 1.1 style /Dests dictionary keyed by name.
      doc.catalog.set(PDFName.of("Dests"), doc.context.obj({ last: [doc.getPages()[1].ref, PDFName.of("Fit")] }));
      writeOutline(doc, [{ title: "Appendix", dest: () => ({ Dest: PDFName.of("last") }) }]);
    });

    const { data, pageCount } = await mergePdfs([
      { bytes: a, name: "a.pdf", range: "2-3" },
      { bytes: b, name: "b.pdf" },
    ]);
    expect(pageCount).toBe(4);
    expect(await readOutline(data)).toEqual([
      ["Chapter 1", 0, 0],
      ["Section 1.1", 1, 1],
      ["Appendix", 3, 0],
    ]);
  });

  it("follows pages when they are reordered", async () => {
    const src = await makeDoc(3, (doc) => writeOutline(doc, [{ title: "One", dest: explicit(0) }, { title: "Three", dest: explicit(2) }]));
    const out = await buildPdf([src], [2, 1, 0].map((index) => ({ kind: "page" as const, source: 0, index })));
    expect(await readOutline(out)).toEqual([
      ["One", 2, 0],
      ["Three", 0, 0],
    ]);
  });

  it("keeps the children of a bookmark whose page was removed", async () => {
    const src = await makeDoc(3, (doc) =>
      writeOutline(doc, [{ title: "Part", dest: explicit(0), children: [{ title: "Kept", dest: explicit(2) }] }])
    );
    const out = await buildPdf([src], [{ kind: "page", source: 0, index: 2 }]);
    expect(await readOutline(out)).toEqual([["Kept", 0, 0]]);
  });

  it("writes no outline when the sources have none, and survives a cyclic outline", async () => {
    const plain = await makeDoc(2);
    expect(await readOutline((await mergePdfs([{ bytes: plain, name: "p.pdf" }])).data)).toEqual([]);

    const cyclic = await PDFDocument.create();
    cyclic.addPage();
    const ref = cyclic.context.nextRef();
    cyclic.context.assign(ref, cyclic.context.obj({ Title: PDFHexString.fromText("Loop"), Next: ref, Dest: [cyclic.getPages()[0].ref, PDFName.of("Fit")] }));
    cyclic.catalog.set(PDFName.of("Outlines"), cyclic.context.obj({ Type: "Outlines", First: ref, Last: ref }));
    const merged = await mergePdfs([{ bytes: await cyclic.save(), name: "c.pdf" }]);
    expect(await readOutline(merged.data)).toEqual([["Loop", 0, 0]]);
  });
});

describe("bookmarks in split parts", () => {
  it("gives each part the bookmarks for its own pages", async () => {
    const { splitPdf } = await import("./split");
    const src = await makeDoc(4, (doc) => writeOutline(doc, [{ title: "A", dest: explicit(0) }, { title: "D", dest: explicit(3) }]));
    const parts = await splitPdf(src, "doc.pdf", { mode: "ranges", ranges: "1-2, 3-4" });
    expect(await readOutline(parts[0].data)).toEqual([["A", 0, 0]]);
    expect(await readOutline(parts[1].data)).toEqual([["D", 1, 0]]);
  });
});
