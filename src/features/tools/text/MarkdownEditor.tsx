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
import { draftMarkdownAction, improveMarkdownAction } from "./text-ai";

type View = "split" | "preview" | "html";

/** Write Markdown with a live, sanitised preview; export Markdown or HTML. */
export default function MarkdownEditor({ view: initialView = "split" }: { view?: string }) {
  const doc = useUndoableText(MD_SAMPLE);
  const [view, setView] = useState<View>(initialView === "preview" || initialView === "html" ? initialView : "split");
  const [breaks, setBreaks] = useState(false);
  const [fullPage, setFullPage] = useState(false);
  const deferred = useDeferredValue(doc.text);
  const rendered = useMemo(() => markdownToHtml(deferred, { breaks }), [deferred, breaks]);
  const title = mdTitle(deferred);
  const page = useMemo(() => mdDocument(rendered.html, { title }), [rendered.html, title]);
  const htmlOut = fullPage ? page : rendered.html;
  const stats = mdStats(doc.text);
  const name = fileSlug(title);

  const preview = (
    <iframe
      title="Markdown preview"
      sandbox=""
      srcDoc={page}
      className="h-full w-full border-0 bg-white"
    />
  );

  return (
    <div className="w-full space-y-3 text-left">
      <OptionsBar className="items-center">
        <SegmentedControl
          size="sm"
          label="View"
          value={view}
          onChange={setView}
          options={[
            { value: "split", label: "Edit + preview" },
            { value: "preview", label: "Preview" },
            { value: "html", label: "HTML" },
          ]}
        />
        <div className="flex flex-wrap gap-x-4 gap-y-2 pt-4">
          <Checkbox id="md-breaks" label="Line breaks as <br>" checked={breaks} onChange={setBreaks} />
          {view === "html" && <Checkbox id="md-full" label="Full HTML page" checked={fullPage} onChange={setFullPage} />}
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2 pt-4">
          <AiAssist title="AI writing" actions={[draftMarkdownAction(doc.text, doc.replace), improveMarkdownAction(doc.text, doc.replace)]} initialAction={doc.text.trim() ? "improve" : "draft"} />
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
          placeholder="# Start typing Markdown…"
          accept=".md,.markdown,.mdown,.txt,text/markdown,text/plain"
          className={cn(view === "preview" && "hidden")}
          id="md-input"
        />
        {view === "html" ? (
          <Panel title={fullPage ? "HTML page" : "HTML"} bodyClassName="p-0" className={paneHeight} actions={<CopyButton text={htmlOut} label="Copy HTML" />}>
            <textarea readOnly value={htmlOut} aria-label="HTML output" placeholder="HTML appears here." className={cn(textAreaClass, "font-mono")} />
          </Panel>
        ) : (
          <Panel
            title="Preview"
            bodyClassName="p-0"
            className={cn(paneHeight, view === "preview" && "lg:h-[clamp(260px,calc(100dvh-320px),720px)]")}
            actions={
              view === "preview" ? (
                <>
                  <OpenFileButton onText={doc.set} accept=".md,.markdown,.mdown,.txt,text/markdown,text/plain" />
                  <button type="button" onClick={() => setView("split")} className={smallBtn}>
                    <Pencil size={13} aria-hidden="true" /> Edit
                  </button>
                </>
              ) : (
                <CopyButton text={rendered.html} label="Copy HTML" />
              )
            }
          >
            {preview}
          </Panel>
        )}
      </div>
      <StatusLine>
        {stats.words.toLocaleString()} words · {stats.lines.toLocaleString()} lines · {rendered.headings.length} headings · {rendered.links.filter((l) => l.kind !== "definition").length} links · raw HTML is shown as text for safety
      </StatusLine>
    </div>
  );
}
