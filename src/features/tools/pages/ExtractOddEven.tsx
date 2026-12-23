"use client";

import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { SimplePdfTool } from "../core/SimplePdfTool";
import { outputName } from "../core/pdf-io";
import { Notice } from "../core/ui";
import { keepPages, oddEvenIndices } from "./ops/select";

/** Shared by extract-odd-pages and extract-even-pages. */
export function ExtractOddEven({ which }: { which: "odd" | "even" }) {
  const t = useT();
  const pagesList = (n: number) =>
    oddEvenIndices(n, which)
      .slice(0, 6)
      .map((i) => i + 1)
      .join(", ") + (oddEvenIndices(n, which).length > 6 ? ", …" : "");
  return (
    <SimplePdfTool
      actionLabel={which === "odd" ? msg("Extract odd pages") : msg("Extract even pages")}
      processingMessage={which === "odd" ? msg("Extracting odd pages…") : msg("Extracting even pages…")}
      validate={(doc) => {
        if (doc.pageCount < 2) {
          return which === "even"
            ? msg("This PDF has only one page, so it has no even pages.")
            : msg("This PDF has only one page — its odd pages are the whole document.");
        }
        return null;
      }}
      options={(doc) =>
        doc.pageCount < 2 ? (
          <Notice tone="warning">
            {which === "even"
              ? t("This PDF has only one page (page 1, an odd page). There are no even pages to extract.")
              : t("This PDF has only one page, so extracting the odd pages would give you the same file back.")}
          </Notice>
        ) : (
          <Notice>
            {which === "odd"
              ? t("The new PDF will contain the {count} odd pages (pages {list}) of {total}, in their original order.", {
                  count: oddEvenIndices(doc.pageCount, which).length,
                  list: pagesList(doc.pageCount),
                  total: doc.pageCount,
                })
              : t("The new PDF will contain the {count} even pages (pages {list}) of {total}, in their original order.", {
                  count: oddEvenIndices(doc.pageCount, which).length,
                  list: pagesList(doc.pageCount),
                  total: doc.pageCount,
                })}
          </Notice>
        )
      }
      run={async ({ file, bytes, pageCount, onProgress }) => {
        const keep = oddEvenIndices(pageCount, which);
        onProgress(0, 1);
        const data = await keepPages(bytes, keep);
        onProgress(1, 1);
        return {
          kind: "file",
          data,
          fileName: outputName(file, `${which}-pages`),
          title: which === "odd" ? msg("Odd pages extracted") : msg("Even pages extracted"),
          summary: t("{kept} of {total} pages kept.", { kept: keep.length, total: pageCount }),
        };
      }}
    />
  );
}
