"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Pencil } from "lucide-react";
import { Checkbox } from "@/features/tools/core/ui";
import { CopyButton, DownloadButton, Panel } from "@/features/tools/kit/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { AiAssist } from "@/features/tools/ai-kit/AiAssist";
import { cn } from "@/lib/utils";
import { markdownToHtml, mdStats } from "./md-core";
import { MD_SAMPLE, fileSlug, mdDocument, mdTitle } from "./md-preview";
import { InputPanel, OpenFileButton, OptionsBar, StatusLine, paneHeight, smallBtn, textAreaClass, useUndoableText } from "./shell";
import { draftMarkdownAction, fillTemplateAction, improveMarkdownAction } from "./text-ai";
import { DOC_TEMPLATES, DOC_TEMPLATE_BY_ID, hasOwnWriting, placeholderCount, type DocTemplate } from "./doc-templates";
import { DocThumb, TemplateDrawer, TemplateGallery } from "./template-ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";

type View = "split" | "preview" | "html";

/** Write Markdown with a live, sanitised preview; export Markdown or HTML. */
export default function MarkdownEditor({ view: initialView = "split" }: { view?: string }) {
  const t = useT();
  const doc = useUndoableText(MD_SAMPLE);
  const [view, setView] = useState<View>(initialView === "preview" || initialView === "html" ? initialView : "split");
  const [breaks, setBreaks] = useState(false);
  const [fullPage, setFullPage] = useState(false);
  const [templateId, setTemplateId] = useState<string>();
  const [pending, setPending] = useState<DocTemplate | null>(null);
  const applyTemplate = (tpl: DocTemplate, mode: "replace" | "append" = "replace") => {
    doc.replace(mode === "append" ? `${doc.text.replace(/\s+$/, "")}\n\n${tpl.body}` : tpl.body);
    setTemplateId(tpl.id);
    setPending(null);
  };
  const pickTemplate = (tpl: DocTemplate) => (hasOwnWriting(doc.text, MD_SAMPLE) ? setPending(tpl) : applyTemplate(tpl));
  const placeholders = placeholderCount(doc.text);
  const deferred = useDeferredValue(doc.text);
  const rendered = useMemo(() => markdownToHtml(deferred, { breaks }), [deferred, breaks]);
  const title = mdTitle(deferred);
  const page = useMemo(() => mdDocument(rendered.html, { title }), [rendered.html, title]);
  const htmlOut = fullPage ? page : rendered.html;
  const stats = mdStats(doc.text);
  const name = fileSlug(title);

  const preview = (
    <iframe
      title={t("Markdown preview")}
      sandbox=""
      srcDoc={page}
      className="h-full w-full border-0 bg-white"
    />
  );

  return (
    <div className="w-full space-y-3 text-left">
      <TemplateDrawer label={msg("Document templates")} current={templateId ? DOC_TEMPLATE_BY_ID[templateId] : undefined} hint={t("{count} ready-made documents: README, resume, PRD, meeting notes…", { count: DOC_TEMPLATES.length })}>
        <TemplateGallery
          title={msg("Start from a template")}
          templates={DOC_TEMPLATES}
          selectedId={templateId}
          onSelect={pickTemplate}
          renderPreview={(tpl) => <DocThumb template={tpl} />}
          previewClassName="aspect-[4/5]"
          columns="grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
        />
      </TemplateDrawer>
      {pending && (
        <div role="alertdialog" aria-labelledby="md-tpl-q" className="flex flex-wrap items-center gap-2 rounded-xl border-2 border-ink bg-butter-soft px-3 py-2 text-sm text-ink">
          <p id="md-tpl-q" className="mr-auto min-w-0">
            {rich(t("Use <b>{name}</b>? Your current text can be replaced (Undo brings it back) or kept with the template added below.", { name: pending.name }), { b: (c) => <strong>{c}</strong> })}
          </p>
          <button type="button" onClick={() => applyTemplate(pending)} className="rounded-lg border-2 border-ink bg-violet px-3 py-1 text-xs font-bold text-white">
            {t("Replace")}
          </button>
          <button type="button" onClick={() => applyTemplate(pending, "append")} className="rounded-lg border-2 border-ink bg-white px-3 py-1 text-xs font-bold text-ink">
            {t("Add below")}
          </button>
          <button type="button" onClick={() => setPending(null)} className="rounded-lg px-2 py-1 text-xs font-bold text-ink hover:bg-white">
            {t("Cancel")}
          </button>
        </div>
      )}
      <OptionsBar className="items-center">
        <SegmentedControl
          size="sm"
          label={msg("View")}
          value={view}
          onChange={setView}
          options={[
            { value: "split", label: msg("Edit + preview") },
            { value: "preview", label: msg("Preview") },
            { value: "html", label: "HTML" },
          ]}
        />
        <div className="flex flex-wrap gap-x-4 gap-y-2 pt-4">
          <Checkbox id="md-breaks" label={msg("Line breaks as <br>")} checked={breaks} onChange={setBreaks} />
          {view === "html" && <Checkbox id="md-full" label={msg("Full HTML page")} checked={fullPage} onChange={setFullPage} />}
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2 pt-4">
          <AiAssist title={msg("AI writing")} actions={[draftMarkdownAction(doc.text, doc.replace), fillTemplateAction(doc.text, doc.replace), improveMarkdownAction(doc.text, doc.replace)]}
            initialAction={placeholders > 2 ? "fill" : doc.text.trim() ? "improve" : "draft"} />
          <DownloadButton data={doc.text} fileName={`${name}.md`} mime="text/markdown;charset=utf-8" label=".md" />
          <DownloadButton data={() => page} fileName={`${name}.html`} mime="text/html;charset=utf-8" label=".html" />
        </div>
      </OptionsBar>

      <div className={cn("grid gap-3", view !== "preview" && "lg:grid-cols-2")}>
        <InputPanel
          title="Markdown"
          value={doc.text}
          onChange={doc.set}
          sample={MD_SAMPLE}
          canUndo={doc.canUndo}
          onUndo={doc.undo}
          mono
          placeholder={msg("# Start typing Markdown…")}
          accept=".md,.markdown,.mdown,.txt,text/markdown,text/plain"
          className={cn(view === "preview" && "hidden")}
          id="md-input"
        />
        {view === "html" ? (
          <Panel title={fullPage ? msg("HTML page") : "HTML"} bodyClassName="p-0" className={paneHeight} actions={<CopyButton text={htmlOut} label={msg("Copy HTML")} />}>
            <textarea readOnly value={htmlOut} aria-label={t("HTML output")} placeholder={t("HTML appears here.")} className={cn(textAreaClass, "font-mono")} />
          </Panel>
        ) : (
          <Panel
            title={msg("Preview")}
            bodyClassName="p-0"
            className={cn(paneHeight, view === "preview" && "lg:h-[clamp(260px,calc(100dvh-320px),720px)]")}
            actions={
              view === "preview" ? (
                <>
                  <OpenFileButton onText={doc.set} accept=".md,.markdown,.mdown,.txt,text/markdown,text/plain" />
                  <button type="button" onClick={() => setView("split")} className={smallBtn}>
                    <Pencil size={13} aria-hidden="true" />{" "}{t("Edit")}
                  </button>
                </>
              ) : (
                <CopyButton text={rendered.html} label={msg("Copy HTML")} />
              )
            }
          >
            {preview}
          </Panel>
        )}
      </div>
      <StatusLine>
        {t("{words} words · {lines} lines · {headings} headings · {links} links", { words: stats.words.toLocaleString(), lines: stats.lines.toLocaleString(), headings: rendered.headings.length, links: rendered.links.filter((l) => l.kind !== "definition").length })}
        {placeholders > 0 && ` · ${t("{count} [placeholders] to fill", { count: placeholders })}`} · {t("raw HTML is shown as text for safety")}
      </StatusLine>
    </div>
  );
}
