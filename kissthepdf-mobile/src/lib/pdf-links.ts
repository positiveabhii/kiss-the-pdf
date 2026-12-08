import { PDFArray, PDFDict, PDFName, PDFRef, type PDFDocument, type PDFObject } from "@cantoo/pdf-lib";
import { pageText } from "@web/features/tools/convert/ops/pdf-text";
import { canonical, findUrlsInText, type FoundLink } from "@web/features/tools/enhancement/ops/extract-links";
import { DestResolver } from "@web/features/tools/enhancement/ops/outline";
import { readPageText, textOfPdfString } from "./pdf-text";

/**
 * Every link in a PDF, read with pdf-lib (the website uses pdf.js):
 * link annotations with a web/mail address, links to other pages, and
 * addresses written in the text that aren't clickable.
 */

function deref(doc: PDFDocument, o: PDFObject | undefined): PDFObject | undefined {
  return o instanceof PDFRef ? doc.context.lookup(o) : o;
}

export async function extractLinksFromPdf(doc: PDFDocument, onProgress?: (i: number, n: number) => void): Promise<FoundLink[]> {
  const out: FoundLink[] = [];
  const dests = new DestResolver(doc);
  const pages = doc.getPages();
  for (let i = 0; i < pages.length; i++) {
    const p = i + 1;
    const linked = new Set<string>();
    const annots = deref(doc, pages[i].node.get(PDFName.of("Annots")));
    if (annots instanceof PDFArray) {
      for (const ref of annots.asArray()) {
        const a = deref(doc, ref);
        if (!(a instanceof PDFDict) || a.get(PDFName.of("Subtype")) !== PDFName.of("Link")) continue;
        const action = deref(doc, a.get(PDFName.of("A")));
        const kind = action instanceof PDFDict ? action.get(PDFName.of("S")) : undefined;
        if (action instanceof PDFDict && kind === PDFName.of("URI")) {
          const url = textOfPdfString(deref(doc, action.get(PDFName.of("URI"))));
          if (url) {
            out.push({ page: p, kind: "web", target: url });
            linked.add(canonical(url));
            continue;
          }
        }
        if (a.get(PDFName.of("Dest")) || kind === PDFName.of("GoTo")) {
          const target = dests.target(a);
          out.push({
            page: p,
            kind: "internal",
            target: target !== null ? `Page ${target + 1}` : "Destination in this document (unresolved)",
            targetPage: target !== null ? target + 1 : undefined,
          });
          continue;
        }
        const what =
          kind === PDFName.of("GoToR") ? "Link to another PDF file" : kind === PDFName.of("Launch") ? "Opens a file or app" : kind === PDFName.of("JavaScript") ? "Runs a script" : kind === PDFName.of("Named") ? "Viewer action" : "Link without a web address";
        out.push({ page: p, kind: "other", target: what });
      }
    }
    const { items } = readPageText(doc, i);
    const seen = new Set<string>();
    for (const line of pageText(items, { keepLayout: false }).split("\n")) {
      for (const u of findUrlsInText(line)) {
        const key = canonical(u);
        const bare = canonical(u.replace(/^mailto:/i, ""));
        if (linked.has(key) || linked.has(`mailto:${bare}`) || seen.has(key)) continue;
        seen.add(key);
        out.push({ page: p, kind: "text", target: u });
      }
    }
    onProgress?.(p, pages.length);
    if (i % 5 === 4) await new Promise((r) => setTimeout(r, 0));
  }
  return out;
}
