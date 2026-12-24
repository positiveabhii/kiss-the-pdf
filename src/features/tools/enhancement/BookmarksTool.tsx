"use client";

import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { useCallback, useEffect, useState } from "react";
import { ListOrdered, Loader2 } from "lucide-react";

import { SimplePdfTool } from "../core/SimplePdfTool";
import { outputName } from "../core/pdf-io";
import { Notice, OptionsPanel, SecondaryButton } from "../core/ui";
import { loadOutline, saveWithOutline, type OutlineEntry } from "./ops/outline";
import { OutlineEditor, newId, toEntries, type EditorItem } from "./components/OutlineEditor";
import { OUTLINE_AI_BUDGET, suggestOutlineAction } from "./ops/outline-ai";
import { PageTextLoader } from "../reading/ops/page-text-loader";
import { AiAssist } from "../ai-kit/AiAssist";

/**
 * Shared by "bookmarks" (create an outline) and "edit-bookmarks" (load the
 * existing one and change it). Both end by rewriting the whole /Outlines tree.
 */

interface Loaded {
  bytes: Uint8Array;
  entries: OutlineEntry[] | null;
  error: string | null;
}

function OutlineLoader({ bytes, onDone }: { bytes: Uint8Array; onDone: (l: Loaded) => void }) {
  useEffect(() => {
    let alive = true;
    loadOutline(bytes)
      .then((entries) => alive && onDone({ bytes, entries, error: null }))
      .catch((e: unknown) => alive && onDone({ bytes, entries: null, error: e instanceof Error ? e.message : String(e) }));
    return () => {
      alive = false;
    };
  }, [bytes, onDone]);
  return null;
}

function fromEntries(entries: OutlineEntry[]): EditorItem[] {
  return entries.map((e) => ({
    id: newId(),
    title: e.title,
    page: e.pageIndex === null ? null : e.pageIndex + 1,
    level: e.level,
    sourceRef: e.sourceRef,
    sourcePageIndex: e.sourcePageIndex,
    open: e.open,
  }));
}

function onePerPageItems(pageCount: number): EditorItem[] {
  return Array.from({ length: pageCount }, (_, i) => ({ id: newId(), title: `Page ${i + 1}`, page: i + 1, level: 0 }));
}

export function BookmarksTool({ mode }: { mode: "create" | "edit" }) {
  const t = useT();
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [items, setItems] = useState<EditorItem[]>([]);
  const [startedEmpty, setStartedEmpty] = useState(false);
  // Page text for the optional AI suggestions (create mode); read locally, sent only if that action runs.
  const [pageTexts, setPageTexts] = useState<string[] | null>(null);

  // Runs once per opened file (the loader's effect is keyed on the bytes).
  const onLoaded = useCallback(
    (l: Loaded) => {
      setLoaded(l);
      setStartedEmpty(!l.entries?.length);
      // Edit mode starts from the existing outline; create mode starts empty.
      setItems(mode === "edit" && l.entries ? fromEntries(l.entries) : []);
    },
    [mode]
  );

  return (
    <SimplePdfTool
      actionLabel={mode === "edit" ? msg("Save bookmarks") : msg("Add bookmarks")}
      processingMessage={msg("Writing bookmarks…")}
      onReset={() => {
        setLoaded(null);
        setItems([]);
        setPageTexts(null);
      }}
      validate={(doc) => {
        if (!loaded || loaded.bytes !== doc.bytes) return msg("Reading bookmarks…");
        if (mode === "create" && items.length === 0) return msg("Add at least one bookmark.");
        if (mode === "edit" && items.length === 0 && startedEmpty) return msg("Add at least one bookmark.");
        if (items.some((i) => !i.title.trim())) return msg("Every bookmark needs a title.");
        return null;
      }}
      options={(doc) => {
        const ready = loaded && loaded.bytes === doc.bytes;
        const existing = ready ? loaded.entries?.length ?? 0 : 0;
        return (
          <>
            <OutlineLoader bytes={doc.bytes} onDone={onLoaded} />
            {!ready ? (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Loader2 size={14} className="animate-spin" /> {t("Reading bookmarks…")}
              </div>
            ) : (
              <>
                {loaded.error && <Notice tone="error">{t(loaded.error)}</Notice>}
                {mode === "create" && existing > 0 && (
                  <Notice tone="warning">
                    {existing === 1
                      ? t("This PDF already has 1 bookmark. Saving replaces them.")
                      : t("This PDF already has {count} bookmarks. Saving replaces them.", { count: existing })}{" "}
                    <button
                      type="button"
                      className="underline font-semibold"
                      onClick={() => setItems(fromEntries(loaded.entries!))}
                    >
                      {t("Load them here to keep and extend them")}
                    </button>
                  </Notice>
                )}
                {mode === "edit" && existing === 0 && (
                  <Notice>{t("This PDF has no bookmarks yet. Create some below and they'll be added.")}</Notice>
                )}
                <OptionsPanel title={t("Bookmarks ({count})", { count: items.length })}>
                  <div className="flex flex-wrap gap-2">
                    <SecondaryButton
                      onClick={() => {
                        if (items.length && !window.confirm(t("Replace the current list with one bookmark per page?"))) return;
                        setItems(onePerPageItems(doc.pageCount));
                      }}
                    >
                      <ListOrdered size={13} /> {t("One bookmark per page")}
                    </SecondaryButton>
                    {mode === "edit" && existing > 0 && (
                      <SecondaryButton onClick={() => setItems(fromEntries(loaded.entries!))}>{t("Undo all changes")}</SecondaryButton>
                    )}
                    {mode === "create" && (
                      <>
                        <PageTextLoader source={doc.bytes} maxChars={OUTLINE_AI_BUDGET * 1.5} onDone={setPageTexts} />
                        <AiAssist
                          label={msg("Suggest with AI")}
                          title={msg("AI bookmark suggestions")}
                          actions={[
                            suggestOutlineAction({
                              kind: "bookmarks",
                              t,
                              pageTexts,
                              pageCount: doc.pageCount,
                              apply: (entries) => {
                                if (items.length && !window.confirm(t("Replace the current list with the suggested bookmarks?"))) return;
                                setItems(entries.map((e) => ({ id: newId(), title: e.title, page: e.page, level: e.level })));
                              },
                            }),
                          ]}
                        />
                      </>
                    )}
                  </div>
                  <OutlineEditor items={items} onChange={setItems} pageCount={doc.pageCount} />
                  <p className="text-[11px] text-slate-500">
                    {t("Indent makes a bookmark a child of the one above it. Moving a bookmark moves its children with it.")}
                    {items.some((i) => i.page === null) &&
                      ` ${t("Bookmarks marked “link” point to a web page or another file and are kept as they are.")}`}
                  </p>
                </OptionsPanel>
                {mode === "edit" && items.length === 0 && existing > 0 && (
                  <Notice tone="warning">{t("Saving now removes all bookmarks from this PDF.")}</Notice>
                )}
              </>
            )}
          </>
        );
      }}
      run={async ({ file, bytes }) => {
        const out = await saveWithOutline(bytes, toEntries(items));
        return {
          kind: "file",
          data: out,
          fileName: outputName(file, "bookmarked"),
          title: items.length ? msg("Bookmarks saved") : msg("Bookmarks removed"),
          summary:
            items.length === 0
              ? t("The PDF no longer has bookmarks.")
              : items.length === 1
                ? t("1 bookmark. The bookmarks panel opens automatically in most viewers.")
                : t("{count} bookmarks. The bookmarks panel opens automatically in most viewers.", { count: items.length }),
        };
      }}
    />
  );
}

export default function Bookmarks() {
  return <BookmarksTool mode="create" />;
}
