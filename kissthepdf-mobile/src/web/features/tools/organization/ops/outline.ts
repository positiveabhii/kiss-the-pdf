// Copied from kissthepdf-web/src/features/tools/organization/ops/outline.ts by scripts/sync-from-web.mjs (source sha256 a642e376f075).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import {
  PDFArray,
  PDFDict,
  PDFHexString,
  PDFName,
  PDFNull,
  PDFNumber,
  PDFRef,
  PDFString,
  type PDFDocument,
  type PDFObject,
} from "@cantoo/pdf-lib";

/**
 * Carry bookmarks (the document outline) from the source PDFs into an
 * assembled PDF.
 *
 * Each source's outline tree is rebuilt in the output, in source order, with
 * every destination re-pointed at the copied page. A bookmark whose page is
 * not in the output is dropped (its kept children move up to its parent).
 * Named destinations and GoTo actions are resolved to explicit ones; web-link
 * (URI) actions are kept; any other action is dropped but the bookmark stays.
 *
 * Pure pdf-lib (runs in Node). Malformed outlines never fail the assembly:
 * the worst case is that bookmarks are left out.
 */

/** Where each source page ended up: `pageMap[source].get(index)` = output page ref (first copy). */
export type PageMap = Map<number, PDFRef>[];

interface Node {
  title: PDFObject;
  dest?: PDFArray;
  uri?: PDFObject;
  color?: number[];
  flags?: number;
  open: boolean;
  children: Node[];
}

const MAX_ITEMS = 20_000;
const MAX_DEPTH = 64;

function lookupDict(doc: PDFDocument, obj: PDFObject | undefined): PDFDict | undefined {
  if (!obj) return undefined;
  const v = obj instanceof PDFRef ? doc.context.lookup(obj) : obj;
  return v instanceof PDFDict ? v : undefined;
}

function lookupArray(doc: PDFDocument, obj: PDFObject | undefined): PDFArray | undefined {
  if (!obj) return undefined;
  const v = obj instanceof PDFRef ? doc.context.lookup(obj) : obj;
  return v instanceof PDFArray ? v : undefined;
}

function nameKey(obj: PDFObject | undefined): string | undefined {
  if (obj instanceof PDFName) return obj.decodeText();
  if (obj instanceof PDFString || obj instanceof PDFHexString) return obj.decodeText();
  return undefined;
}

/** Look a key up in a name tree (/Names, /Kids), bounded. */
function nameTreeLookup(doc: PDFDocument, root: PDFDict | undefined, key: string, depth = 0): PDFObject | undefined {
  if (!root || depth > MAX_DEPTH) return undefined;
  const names = lookupArray(doc, root.get(PDFName.of("Names")));
  if (names) {
    for (let i = 0; i + 1 < names.size(); i += 2) {
      if (nameKey(names.get(i)) === key) return names.get(i + 1);
    }
  }
  const kids = lookupArray(doc, root.get(PDFName.of("Kids")));
  if (kids) {
    for (let i = 0; i < kids.size(); i++) {
      const found = nameTreeLookup(doc, lookupDict(doc, kids.get(i)), key, depth + 1);
      if (found) return found;
    }
  }
  return undefined;
}

/** Resolve a /Dest or /D value (array, name or string) to an explicit destination array. */
function resolveDest(doc: PDFDocument, value: PDFObject | undefined, depth = 0): PDFArray | undefined {
  if (!value || depth > 4) return undefined;
  const direct = value instanceof PDFRef ? doc.context.lookup(value) : value;
  if (direct instanceof PDFArray) return direct;
  if (direct instanceof PDFDict) return resolveDest(doc, direct.get(PDFName.of("D")), depth + 1);
  const key = nameKey(direct);
  if (key === undefined) return undefined;
  const catalog = doc.catalog;
  // PDF 1.1 style: /Dests dictionary keyed by name.
  const dests = lookupDict(doc, catalog.get(PDFName.of("Dests")));
  const fromDict = dests?.get(PDFName.of(key));
  if (fromDict) return resolveDest(doc, fromDict, depth + 1);
  // PDF 1.2+: /Names /Dests name tree keyed by string.
  const names = lookupDict(doc, catalog.get(PDFName.of("Names")));
  const tree = lookupDict(doc, names?.get(PDFName.of("Dests")));
  const fromTree = nameTreeLookup(doc, tree, key);
  return fromTree ? resolveDest(doc, fromTree, depth + 1) : undefined;
}

/** Rebuild a destination for the output: page ref remapped, view parameters kept (numbers, names, null only). */
function remapDest(out: PDFDocument, dest: PDFArray, pageIndexOf: Map<string, number>, pages: Map<number, PDFRef>): PDFArray | undefined {
  const target = dest.get(0);
  let index: number | undefined;
  if (target instanceof PDFRef) index = pageIndexOf.get(target.toString());
  else if (target instanceof PDFNumber) index = target.asNumber(); // remote-style page number
  if (index === undefined) return undefined;
  const ref = pages.get(index);
  if (!ref) return undefined;
  const arr = out.context.obj([ref]) as PDFArray;
  for (let i = 1; i < dest.size(); i++) {
    const v = dest.get(i);
    if (v instanceof PDFName || v instanceof PDFNumber) arr.push(v);
    else arr.push(PDFNull);
  }
  return arr;
}

function readTree(
  src: PDFDocument,
  out: PDFDocument,
  first: PDFObject | undefined,
  pageIndexOf: Map<string, number>,
  pages: Map<number, PDFRef>,
  budget: { left: number },
  seen: Set<string>,
  depth: number
): Node[] {
  const nodes: Node[] = [];
  if (depth > MAX_DEPTH) return nodes;
  let cursor = first;
  while (cursor && budget.left-- > 0) {
    if (cursor instanceof PDFRef) {
      const key = cursor.toString();
      if (seen.has(key)) break; // cycle in a malformed file
      seen.add(key);
    }
    const item = lookupDict(src, cursor);
    if (!item) break;

    const children = readTree(src, out, item.get(PDFName.of("First")), pageIndexOf, pages, budget, seen, depth + 1);

    let dest: PDFArray | undefined;
    let uri: PDFObject | undefined;
    let pointsElsewhere = false;
    const rawDest = item.get(PDFName.of("Dest"));
    const action = lookupDict(src, item.get(PDFName.of("A")));
    if (rawDest) {
      const explicit = resolveDest(src, rawDest);
      dest = explicit ? remapDest(out, explicit, pageIndexOf, pages) : undefined;
      pointsElsewhere = !dest;
    } else if (action) {
      const kind = action.get(PDFName.of("S"));
      if (kind === PDFName.of("GoTo")) {
        const explicit = resolveDest(src, action.get(PDFName.of("D")));
        dest = explicit ? remapDest(out, explicit, pageIndexOf, pages) : undefined;
        pointsElsewhere = !dest;
      } else if (kind === PDFName.of("URI")) {
        const u = action.get(PDFName.of("URI"));
        if (u instanceof PDFString || u instanceof PDFHexString) uri = u;
      }
    }

    const rawTitle = item.get(PDFName.of("Title"));
    const title = rawTitle instanceof PDFRef ? src.context.lookup(rawTitle) : rawTitle;
    const count = item.get(PDFName.of("Count"));
    const colorArr = lookupArray(src, item.get(PDFName.of("C")));
    const color = colorArr && colorArr.size() === 3 ? [0, 1, 2].map((i) => (colorArr.get(i) as PDFNumber)?.asNumber?.() ?? 0) : undefined;
    const flags = item.get(PDFName.of("F"));

    if (pointsElsewhere) {
      // Its page was left out: drop the bookmark, keep any children that still point somewhere.
      nodes.push(...children);
    } else if (title instanceof PDFString || title instanceof PDFHexString) {
      nodes.push({
        title,
        dest,
        uri,
        color,
        flags: flags instanceof PDFNumber ? flags.asNumber() : undefined,
        open: count instanceof PDFNumber ? count.asNumber() > 0 : false,
        children,
      });
    } else {
      nodes.push(...children);
    }
    cursor = item.get(PDFName.of("Next"));
  }
  return nodes;
}

/** Visible descendants when open, as the /Count rule defines it. */
function visibleCount(nodes: Node[]): number {
  return nodes.reduce((n, node) => n + 1 + (node.open ? visibleCount(node.children) : 0), 0);
}

function writeLevel(out: PDFDocument, nodes: Node[], parent: PDFRef): { first: PDFRef; last: PDFRef } | undefined {
  if (!nodes.length) return undefined;
  const refs = nodes.map(() => out.context.nextRef());
  nodes.forEach((node, i) => {
    const dict = out.context.obj({}) as PDFDict;
    dict.set(PDFName.of("Title"), node.title);
    dict.set(PDFName.of("Parent"), parent);
    if (i > 0) dict.set(PDFName.of("Prev"), refs[i - 1]);
    if (i < nodes.length - 1) dict.set(PDFName.of("Next"), refs[i + 1]);
    if (node.dest) dict.set(PDFName.of("Dest"), node.dest);
    else if (node.uri) dict.set(PDFName.of("A"), out.context.obj({ S: "URI", URI: node.uri }));
    if (node.color) dict.set(PDFName.of("C"), out.context.obj(node.color));
    if (node.flags !== undefined) dict.set(PDFName.of("F"), PDFNumber.of(node.flags));
    const kids = writeLevel(out, node.children, refs[i]);
    if (kids) {
      dict.set(PDFName.of("First"), kids.first);
      dict.set(PDFName.of("Last"), kids.last);
      const n = node.open ? visibleCount(node.children) : -node.children.length;
      dict.set(PDFName.of("Count"), PDFNumber.of(n));
    }
    out.context.assign(refs[i], dict);
  });
  return { first: refs[0], last: refs[refs.length - 1] };
}

/**
 * Copy the outlines of `sources` into `out`. `pageMap[s]` maps a 0-based page
 * index of source `s` to the output page it became. Returns how many top-level
 * bookmarks were written (0 when there were none to keep).
 */
export function copyOutlines(out: PDFDocument, sources: PDFDocument[], pageMap: PageMap): number {
  try {
    const budget = { left: MAX_ITEMS };
    const all: Node[] = [];
    sources.forEach((src, s) => {
      const pages = pageMap[s];
      if (!pages?.size) return;
      const root = lookupDict(src, src.catalog.get(PDFName.of("Outlines")));
      if (!root) return;
      const pageIndexOf = new Map<string, number>();
      src.getPages().forEach((p, i) => pageIndexOf.set(p.ref.toString(), i));
      all.push(...readTree(src, out, root.get(PDFName.of("First")), pageIndexOf, pages, budget, new Set(), 0));
    });
    if (!all.length) return 0;
    const rootRef = out.context.nextRef();
    const level = writeLevel(out, all, rootRef)!;
    out.context.assign(
      rootRef,
      out.context.obj({ Type: "Outlines", First: level.first, Last: level.last, Count: visibleCount(all) })
    );
    out.catalog.set(PDFName.of("Outlines"), rootRef);
    return all.length;
  } catch {
    // A broken outline must never cost the user their merge.
    out.catalog.delete(PDFName.of("Outlines"));
    return 0;
  }
}
