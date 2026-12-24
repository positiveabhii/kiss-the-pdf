"use client";

import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { SimplePdfTool } from "../core/SimplePdfTool";
import { outputName } from "../core/pdf-io";
import { Notice } from "../core/ui";
import { PageSelectGrid } from "./components/PageSelectGrid";
import { usePerFileState } from "./components/usePerFileState";
import { deletePages } from "./ops/pages";
import { formatPageList } from "./ops/ranges";

const NONE = new Set<number>();

/** Pick pages → the same PDF without them. Deleting every page is refused. */
export default function DeletePdfPages() {
  const t = useT();
  const selection = usePerFileState<Set<number>>();

  return (
    <SimplePdfTool
      preview
      actionLabel={msg("Delete selected pages")}
      processingMessage={msg("Removing pages…")}
      onReset={selection.reset}
      validate={(doc) => {
        const n = selection.get(doc.file, NONE).size;
        if (n === 0) return msg("Select the pages you want to delete.");
        if (n >= doc.pageCount) return msg("You can't delete every page — leave at least one.");
        return null;
      }}
      options={(doc) => {
        const selected = selection.get(doc.file, NONE);
        return (
          <>
            <PageSelectGrid
              key={doc.file.name + doc.file.lastModified}
              label={msg("Pages to delete")}
              pdfjs={doc.pdfjs}
              pageCount={doc.pageCount}
              selected={selected}
              onChange={(next) => selection.set(doc.file, next)}
            />
            {selected.size > 0 && selected.size < doc.pageCount && (
              <Notice>
                {selected.size === 1
                  ? t("1 page will be removed; {remain} will remain.", { remain: doc.pageCount - selected.size })
                  : t("{count} pages will be removed; {remain} will remain.", {
                      count: selected.size,
                      remain: doc.pageCount - selected.size,
                    })}
              </Notice>
            )}
          </>
        );
      }}
      run={async ({ file, bytes, onProgress, signal }) => {
        const pages = Array.from(selection.get(file, NONE));
        const { data, pageCount } = await deletePages(bytes, pages, { onProgress, signal });
        return {
          kind: "file",
          data,
          fileName: outputName(file, "pages-removed"),
          title: msg("Pages deleted"),
          summary:
            (pages.length === 1
              ? t("Removed page {list}.", { list: formatPageList(pages) })
              : t("Removed pages {list}.", { list: formatPageList(pages) })) +
            " " +
            (pageCount === 1 ? t("1 page left.") : t("{count} pages left.", { count: pageCount })),
        };
      }}
    />
  );
}
