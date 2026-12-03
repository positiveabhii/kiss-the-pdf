"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";

import { SimplePdfTool } from "../core/SimplePdfTool";
import { outputName } from "../core/pdf-io";
import { Checkbox, ColorInput, Field, Notice, NumberInput, OptionsPanel, Select, TextInput } from "../core/ui";
import { loadOutline, type OutlineEntry } from "./ops/outline";
import { DEFAULT_TOC_STYLE, insertToc, type TocEntry, type TocFamily, type TocLeader, type TocNumbering, type TocStyle } from "./ops/toc";
import { TemplatePicker } from "./templates/TemplatePicker";
import { TocPreview } from "./templates/previews";
import { TOC_TEMPLATES, type TocTemplate } from "./templates/toc-templates";
import { OutlineEditor, newId, type EditorItem } from "./components/OutlineEditor";
import { OUTLINE_AI_BUDGET, suggestOutlineAction } from "./ops/outline-ai";
import { PageTextLoader } from "../reading/ops/page-text-loader";
import { AiAssist } from "../ai-kit/AiAssist";

type Source = "bookmarks" | "manual";
type Where = "front" | "after";

interface Loaded {
  bytes: Uint8Array;
  entries: OutlineEntry[];
}

function Loader({ bytes, onDone }: { bytes: Uint8Array; onDone: (l: Loaded) => void }) {
  useEffect(() => {
    let alive = true;
    loadOutline(bytes)
      .then((entries) => alive && onDone({ bytes, entries }))
      .catch(() => alive && onDone({ bytes, entries: [] }));
    return () => {
      alive = false;
    };
  }, [bytes, onDone]);
  return null;
}

export default function TableOfContents() {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [source, setSource] = useState<Source>("bookmarks");
  const [manual, setManual] = useState<EditorItem[]>([]);
  const [title, setTitle] = useState("Contents");
  const [where, setWhere] = useState<Where>("front");
  const [afterPage, setAfterPage] = useState(1);
  const [fontSize, setFontSize] = useState(11);
  const [style, setStyle] = useState<TocStyle>(DEFAULT_TOC_STYLE);
  const [templateId, setTemplateId] = useState<string>("standard");
  const patchStyle = (p: Partial<TocStyle>) => setStyle((s) => ({ ...s, ...p }));
  // A template sets the look only; the entries, title and position stay.
  const applyTemplate = (t: TocTemplate) => {
    setTemplateId(t.id);
    setStyle({ ...t.style });
    setFontSize(t.fontSize);
  };
  const [depth, setDepth] = useState("2");
  // Page text for the optional AI suggestions; read locally, sent only if that action runs.
  const [pageTexts, setPageTexts] = useState<string[] | null>(null);

  const onLoaded = useCallback((l: Loaded) => {
    setLoaded(l);
    const usable = l.entries.filter((e) => e.pageIndex !== null);
    setSource(usable.length ? "bookmarks" : "manual");
  }, []);

  const entriesFor = (doc: { bytes: Uint8Array; pageCount: number }): TocEntry[] => {
    if (source === "bookmarks") {
      if (!loaded || loaded.bytes !== doc.bytes) return [];
      const maxLevel = parseInt(depth, 10) - 1;
      return loaded.entries
        .filter((e) => e.pageIndex !== null && e.level <= maxLevel)
        .map((e) => ({ title: e.title, pageIndex: e.pageIndex!, level: e.level }));
    }
    return manual
      .filter((m) => m.page !== null && m.title.trim())
      .map((m) => ({ title: m.title, pageIndex: m.page! - 1, level: m.level }));
  };

  return (
    <SimplePdfTool
      actionLabel="Insert table of contents"
      processingMessage="Building the table of contents…"
      onReset={() => {
        setLoaded(null);
        setManual([]);
        setPageTexts(null);
      }}
      validate={(doc) => {
        if (!loaded || loaded.bytes !== doc.bytes) return "Reading bookmarks…";
        if (!entriesFor(doc).length) return source === "bookmarks" ? "No bookmarks to list." : "Add at least one entry.";
        return null;
      }}
      options={(doc) => {
        const ready = loaded && loaded.bytes === doc.bytes;
        const bookmarkCount = ready ? loaded.entries.filter((e) => e.pageIndex !== null).length : 0;
        const entries = entriesFor(doc);
        return (
          <>
            <Loader bytes={doc.bytes} onDone={onLoaded} />
            {!ready ? (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Loader2 size={14} className="animate-spin" /> Reading bookmarks…
              </div>
            ) : (
              <>
                <OptionsPanel>
                  <SegmentedControl
                    label="Entries"
                    size="sm"
                    options={[
                      { value: "bookmarks", label: `From bookmarks (${bookmarkCount})` },
                      { value: "manual", label: "Type my own" },
                    ]}
                    value={source}
                    onChange={(v) => {
                      setSource(v);
                      if (v === "manual" && manual.length === 0 && bookmarkCount) {
                        setManual(
                          loaded.entries
                            .filter((e) => e.pageIndex !== null)
                            .map((e) => ({ id: newId(), title: e.title, page: e.pageIndex! + 1, level: e.level }))
                        );
                      }
                    }}
                  />
                  {source === "bookmarks" ? (
                    bookmarkCount === 0 ? (
                      <Notice tone="warning">
                        This PDF has no bookmarks to build a table of contents from. Choose “Type my own”, or add
                        bookmarks first with the Bookmarks tool.
                      </Notice>
                    ) : (
                      <Field label="Levels to include" htmlFor="toc-depth">
                        <Select
                          id="toc-depth"
                          value={depth}
                          onChange={setDepth}
                          options={[
                            { value: "1", label: "Top level only" },
                            { value: "2", label: "Two levels" },
                            { value: "3", label: "Three levels" },
                            { value: "9", label: "All levels" },
                          ]}
                        />
                      </Field>
                    )
                  ) : (
                    <OutlineEditor
                      items={manual}
                      onChange={setManual}
                      pageCount={doc.pageCount}
                      emptyText="No entries yet."
                      addLabel="Add entry"
                    />
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    <PageTextLoader source={doc.bytes} maxChars={OUTLINE_AI_BUDGET * 1.5} onDone={setPageTexts} />
                    <AiAssist
                      label="Suggest entries with AI"
                      title="AI table of contents"
                      actions={[
                        suggestOutlineAction({
                          kind: "toc",
                          pageTexts,
                          pageCount: doc.pageCount,
                          apply: (suggested) => {
                            if (source === "manual" && manual.length && !window.confirm("Replace your entries with the suggested ones?")) return;
                            setManual(suggested.map((e) => ({ id: newId(), title: e.title, page: e.page, level: e.level })));
                            setSource("manual");
                          },
                        }),
                      ]}
                    />
                    <span className="text-[11px] text-slate-500">Optional, with your own AI key: reads the headings and fills “Type my own”.</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {entries.length} entr{entries.length === 1 ? "y" : "ies"}. Page numbers refer to the original
                    pages and are shifted automatically to account for the inserted contents pages.
                  </p>
                </OptionsPanel>
                <TemplatePicker
                  title="Contents page templates"
                  templates={TOC_TEMPLATES}
                  selectedId={templateId}
                  onSelect={applyTemplate}
                  renderPreview={(t) => <TocPreview t={t} />}
                />
                <OptionsPanel>
                  <Field label="Title" htmlFor="toc-title">
                    <TextInput id="toc-title" value={title} onChange={(e) => setTitle(e.target.value)} />
                  </Field>
                  <div className="flex flex-wrap items-end gap-4">
                    <SegmentedControl
                      label="Insert"
                      size="sm"
                      options={[
                        { value: "front", label: "At the front" },
                        { value: "after", label: "After page…" },
                      ]}
                      value={where}
                      onChange={setWhere}
                    />
                    {where === "after" && (
                      <NumberInput
                        id="toc-after"
                        value={afterPage}
                        onChange={(v) => setAfterPage(Math.min(doc.pageCount, Math.max(1, Math.round(v))))}
                        min={1}
                        max={doc.pageCount}
                      />
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Text size" htmlFor="toc-size">
                      <NumberInput id="toc-size" value={fontSize} onChange={(v) => setFontSize(Math.min(18, Math.max(7, v)))} min={7} max={18} suffix="pt" />
                    </Field>
                    <Field label="Font" htmlFor="toc-family">
                      <Select<TocFamily>
                        id="toc-family"
                        value={style.family}
                        onChange={(v) => patchStyle({ family: v })}
                        options={[
                          { value: "Helvetica", label: "Helvetica" },
                          { value: "Times", label: "Times" },
                          { value: "Courier", label: "Courier" },
                        ]}
                      />
                    </Field>
                    <Field label="Leaders" htmlFor="toc-leader">
                      <Select<TocLeader>
                        id="toc-leader"
                        value={style.leader}
                        onChange={(v) => patchStyle({ leader: v })}
                        options={[
                          { value: "dots", label: "Dots . . ." },
                          { value: "dashes", label: "Dashes - - -" },
                          { value: "line", label: "Thin line" },
                          { value: "none", label: "None" },
                        ]}
                      />
                    </Field>
                    <Field label="Numbering" htmlFor="toc-numbering">
                      <Select<TocNumbering>
                        id="toc-numbering"
                        value={style.numbering}
                        onChange={(v) => patchStyle({ numbering: v })}
                        options={[
                          { value: "none", label: "None" },
                          { value: "decimal", label: "1. 2. 3. (top level)" },
                          { value: "outline", label: "1, 1.1, 1.1.1" },
                          { value: "roman", label: "I. II. III. (top level)" },
                        ]}
                      />
                    </Field>
                    <Field label="Title colour" htmlFor="toc-title-color">
                      <ColorInput id="toc-title-color" value={style.titleColor} onChange={(v) => patchStyle({ titleColor: v })} />
                    </Field>
                    <Field label="Accent colour" htmlFor="toc-accent" hint="Leaders and the title rule">
                      <ColorInput id="toc-accent" value={style.accentColor} onChange={(v) => patchStyle({ accentColor: v })} />
                    </Field>
                  </div>
                  <div className="flex flex-wrap gap-x-6 gap-y-2">
                    <Checkbox
                      id="toc-center"
                      checked={style.titleAlign === "center"}
                      onChange={(v) => patchStyle({ titleAlign: v ? "center" : "left" })}
                      label="Centre the title"
                    />
                    <Checkbox id="toc-rule" checked={style.titleRule} onChange={(v) => patchStyle({ titleRule: v })} label="Rule under the title" />
                    <Checkbox id="toc-bold" checked={style.topLevelBold} onChange={(v) => patchStyle({ topLevelBold: v })} label="Bold top level" />
                  </div>
                </OptionsPanel>
                <Notice>
                  Each line links to its page. The contents pages match the size of the page they follow (or the first page when
                  inserted at the front). Titles use a standard PDF font (Helvetica, Times or Courier), which covers Latin characters only; anything else shows as “?”.
                </Notice>
              </>
            )}
          </>
        );
      }}
      run={async (ctx) => {
        const entries = entriesFor(ctx);
        const r = await insertToc(ctx.bytes, {
          title,
          entries,
          insertAt: where === "front" ? 0 : afterPage,
          fontSize,
          style,
        });
        return {
          kind: "file",
          data: r.bytes,
          fileName: outputName(ctx.file, "toc"),
          title: "Table of contents added",
          summary: `${entries.length} entr${entries.length === 1 ? "y" : "ies"} on ${r.tocPages} page${
            r.tocPages === 1 ? "" : "s"
          }, inserted ${where === "front" ? "at the front" : `after page ${afterPage}`}.${
            r.replacedChars ? " Some characters were replaced with “?”." : ""
          }`,
        };
      }}
    />
  );
}
