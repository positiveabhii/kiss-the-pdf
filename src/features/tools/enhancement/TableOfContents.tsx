"use client";

import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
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
  const t = useT();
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
  const applyTemplate = (tpl: TocTemplate) => {
    setTemplateId(tpl.id);
    setStyle({ ...tpl.style });
    setFontSize(tpl.fontSize);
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
      actionLabel={msg("Insert table of contents")}
      processingMessage={msg("Building the table of contents…")}
      onReset={() => {
        setLoaded(null);
        setManual([]);
        setPageTexts(null);
      }}
      validate={(doc) => {
        if (!loaded || loaded.bytes !== doc.bytes) return msg("Reading bookmarks…");
        if (!entriesFor(doc).length) return source === "bookmarks" ? msg("No bookmarks to list.") : msg("Add at least one entry.");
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
                <Loader2 size={14} className="animate-spin" /> {t("Reading bookmarks…")}
              </div>
            ) : (
              <>
                <OptionsPanel>
                  <SegmentedControl
                    label={msg("Entries")}
                    size="sm"
                    options={[
                      { value: "bookmarks", label: t("From bookmarks ({count})", { count: bookmarkCount }) },
                      { value: "manual", label: msg("Type my own") },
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
                        {t("This PDF has no bookmarks to build a table of contents from. Choose “Type my own”, or add bookmarks first with the Bookmarks tool.")}
                      </Notice>
                    ) : (
                      <Field label={msg("Levels to include")} htmlFor="toc-depth">
                        <Select
                          id="toc-depth"
                          value={depth}
                          onChange={setDepth}
                          options={[
                            { value: "1", label: msg("Top level only") },
                            { value: "2", label: msg("Two levels") },
                            { value: "3", label: msg("Three levels") },
                            { value: "9", label: msg("All levels") },
                          ]}
                        />
                      </Field>
                    )
                  ) : (
                    <OutlineEditor
                      items={manual}
                      onChange={setManual}
                      pageCount={doc.pageCount}
                      emptyText={msg("No entries yet.")}
                      addLabel={msg("Add entry")}
                    />
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    <PageTextLoader source={doc.bytes} maxChars={OUTLINE_AI_BUDGET * 1.5} onDone={setPageTexts} />
                    <AiAssist
                      label={msg("Suggest entries with AI")}
                      title={msg("AI table of contents")}
                      actions={[
                        suggestOutlineAction({
                          kind: "toc",
                          t,
                          pageTexts,
                          pageCount: doc.pageCount,
                          apply: (suggested) => {
                            if (source === "manual" && manual.length && !window.confirm(t("Replace your entries with the suggested ones?"))) return;
                            setManual(suggested.map((e) => ({ id: newId(), title: e.title, page: e.page, level: e.level })));
                            setSource("manual");
                          },
                        }),
                      ]}
                    />
                    <span className="text-[11px] text-slate-500">{t("Optional, with your own AI key: reads the headings and fills “Type my own”.")}</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {entries.length === 1 ? t("1 entry.") : t("{count} entries.", { count: entries.length })}{" "}
                    {t("Page numbers refer to the original pages and are shifted automatically to account for the inserted contents pages.")}
                  </p>
                </OptionsPanel>
                <TemplatePicker
                  title={msg("Contents page templates")}
                  templates={TOC_TEMPLATES}
                  selectedId={templateId}
                  onSelect={applyTemplate}
                  renderPreview={(tpl) => <TocPreview t={tpl} />}
                />
                <OptionsPanel>
                  <Field label={msg("Title")} htmlFor="toc-title">
                    <TextInput id="toc-title" value={title} onChange={(e) => setTitle(e.target.value)} />
                  </Field>
                  <div className="flex flex-wrap items-end gap-4">
                    <SegmentedControl
                      label={msg("Insert")}
                      size="sm"
                      options={[
                        { value: "front", label: msg("At the front") },
                        { value: "after", label: msg("After page…") },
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
                    <Field label={msg("Text size")} htmlFor="toc-size">
                      <NumberInput id="toc-size" value={fontSize} onChange={(v) => setFontSize(Math.min(18, Math.max(7, v)))} min={7} max={18} suffix="pt" />
                    </Field>
                    <Field label={msg("Font")} htmlFor="toc-family">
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
                    <Field label={msg("Leaders")} htmlFor="toc-leader">
                      <Select<TocLeader>
                        id="toc-leader"
                        value={style.leader}
                        onChange={(v) => patchStyle({ leader: v })}
                        options={[
                          { value: "dots", label: msg("Dots . . .") },
                          { value: "dashes", label: msg("Dashes - - -") },
                          { value: "line", label: msg("Thin line") },
                          { value: "none", label: msg("None") },
                        ]}
                      />
                    </Field>
                    <Field label={msg("Numbering")} htmlFor="toc-numbering">
                      <Select<TocNumbering>
                        id="toc-numbering"
                        value={style.numbering}
                        onChange={(v) => patchStyle({ numbering: v })}
                        options={[
                          { value: "none", label: msg("None") },
                          { value: "decimal", label: msg("1. 2. 3. (top level)") },
                          { value: "outline", label: "1, 1.1, 1.1.1" },
                          { value: "roman", label: msg("I. II. III. (top level)") },
                        ]}
                      />
                    </Field>
                    <Field label={msg("Title colour")} htmlFor="toc-title-color">
                      <ColorInput id="toc-title-color" value={style.titleColor} onChange={(v) => patchStyle({ titleColor: v })} />
                    </Field>
                    <Field label={msg("Accent colour")} htmlFor="toc-accent" hint={msg("Leaders and the title rule")}>
                      <ColorInput id="toc-accent" value={style.accentColor} onChange={(v) => patchStyle({ accentColor: v })} />
                    </Field>
                  </div>
                  <div className="flex flex-wrap gap-x-6 gap-y-2">
                    <Checkbox
                      id="toc-center"
                      checked={style.titleAlign === "center"}
                      onChange={(v) => patchStyle({ titleAlign: v ? "center" : "left" })}
                      label={msg("Centre the title")}
                    />
                    <Checkbox id="toc-rule" checked={style.titleRule} onChange={(v) => patchStyle({ titleRule: v })} label={msg("Rule under the title")} />
                    <Checkbox id="toc-bold" checked={style.topLevelBold} onChange={(v) => patchStyle({ topLevelBold: v })} label={msg("Bold top level")} />
                  </div>
                </OptionsPanel>
                <Notice>
                  {t("Each line links to its page. The contents pages match the size of the page they follow (or the first page when inserted at the front). Titles use a standard PDF font (Helvetica, Times or Courier), which covers Latin characters only; anything else shows as “?”.")}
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
          title: msg("Table of contents added"),
          summary: (() => {
            const vars = {
              entries: entries.length === 1 ? t("1 entry") : t("{count} entries", { count: entries.length }),
              where: where === "front" ? t("at the front") : t("after page {page}", { page: afterPage }),
              count: r.tocPages,
            };
            return (
              (r.tocPages === 1
                ? t("{entries} on 1 page, inserted {where}.", vars)
                : t("{entries} on {count} pages, inserted {where}.", vars)) +
              (r.replacedChars ? ` ${t("Some characters were replaced with “?”.")}` : "")
            );
          })(),
        };
      }}
    />
  );
}
