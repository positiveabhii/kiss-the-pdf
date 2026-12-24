"use client";

import { useDeferredValue, useMemo, useRef, useState } from "react";
import { Printer } from "lucide-react";
import { Checkbox, Field, NumberInput, Select } from "@/features/tools/core/ui";
import { Panel } from "@/features/tools/kit/ui";
import { markdownToHtml } from "./md-core";
import { MD_SAMPLE, MD_THEMES, mdDocument, mdTitle, type MdTheme, type PrintSetup } from "./md-preview";
import { MD_STYLES, MD_STYLE_BY_ID, type MdStyle } from "./md-styles";
import { FontFaces, MdStyleThumb, TemplateDrawer, TemplateGallery, mdThumbFonts } from "./template-ui";
import { InputPanel, Notice, OptionsBar, paneHeight, useUndoableText } from "./shell";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";

const SIZES: { value: PrintSetup["size"]; label: string }[] = [
  { value: "A4", label: "A4" },
  { value: "letter", label: msg("US Letter") },
  { value: "legal", label: msg("US Legal") },
  { value: "A5", label: "A5" },
];

const THUMB_FONTS = mdThumbFonts(MD_STYLES);

/** Style Markdown for print and save it as a PDF through the browser's print dialog (any language, selectable text). */
export default function MarkdownToPdf() {
  const t = useT();
  const doc = useUndoableText(MD_SAMPLE);
  const [theme, setTheme] = useState<MdTheme>("clean");
  const [size, setSize] = useState<PrintSetup["size"]>("A4");
  const [landscape, setLandscape] = useState(false);
  const [margin, setMargin] = useState(18);
  const [fontSize, setFontSize] = useState(14);
  const applyStyle = (st: MdStyle) => {
    setTheme(st.id);
    setFontSize(st.size);
    setMargin(st.margin);
  };
  const frame = useRef<HTMLIFrameElement>(null);
  const deferred = useDeferredValue(doc.text);
  const html = useMemo(() => markdownToHtml(deferred).html, [deferred]);
  const title = mdTitle(deferred);
  const page = useMemo(
    () => mdDocument(html, { title, theme, fontSize, print: { size, landscape, margin: Math.min(50, Math.max(0, margin)) } }),
    [html, title, theme, fontSize, size, landscape, margin]
  );

  const print = () => {
    const w = frame.current?.contentWindow;
    if (!w) return;
    w.focus();
    w.print();
  };

  return (
    <div className="w-full space-y-3 text-left">
      <TemplateDrawer label={msg("Print styles")} current={MD_STYLE_BY_ID[theme]}>
        <FontFaces fonts={THUMB_FONTS} />
        <TemplateGallery
          title={msg("Pick a print style")}
          templates={MD_STYLES}
          selectedId={theme}
          onSelect={applyStyle}
          renderPreview={(st) => <MdStyleThumb style={st} />}
          previewClassName="aspect-[4/5]"
          columns="grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
        />
      </TemplateDrawer>
      <OptionsBar>
        <Field label={msg("Style")} htmlFor="mp-theme">
          <Select id="mp-theme" value={theme} onChange={(v) => (MD_STYLE_BY_ID[v] ? applyStyle(MD_STYLE_BY_ID[v]) : setTheme(v))} options={MD_THEMES} />
        </Field>
        <Field label={msg("Paper")} htmlFor="mp-size">
          <Select id="mp-size" value={size} onChange={setSize} options={SIZES} />
        </Field>
        <Field label={msg("Margin (mm)")} htmlFor="mp-margin">
          <div className="w-24">
            <NumberInput id="mp-margin" value={margin} onChange={setMargin} min={0} max={50} step={1} />
          </div>
        </Field>
        <Field label={msg("Text size (px)")} htmlFor="mp-font">
          <div className="w-24">
            <NumberInput id="mp-font" value={fontSize} onChange={setFontSize} min={9} max={24} step={1} />
          </div>
        </Field>
        <div className="pb-2">
          <Checkbox id="mp-land" label={msg("Landscape")} checked={landscape} onChange={setLandscape} />
        </div>
        <button
          type="button"
          onClick={print}
          disabled={!deferred.trim()}
          className="ml-auto inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-violet px-4 py-2 font-display text-sm font-bold text-white shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px disabled:opacity-40"
        >
          <Printer size={16} aria-hidden="true" />{" "}{t("Save as PDF")}
        </button>
      </OptionsBar>
      <div className="grid gap-3 lg:grid-cols-2">
        <InputPanel title="Markdown" value={doc.text} onChange={doc.set} sample={MD_SAMPLE} canUndo={doc.canUndo} onUndo={doc.undo} mono accept=".md,.markdown,.txt,text/markdown" id="mp-input" />
        <Panel title={msg("Print preview")} bodyClassName="p-0" className={paneHeight}>
          <iframe ref={frame} title={t("Print preview")} sandbox="allow-same-origin allow-modals" srcDoc={page} className="h-full w-full border-0 bg-white" />
        </Panel>
      </div>
      <Notice>
        {rich(t("Save as PDF opens your browser\'s print dialog: choose <b>Save as PDF</b> (or Microsoft Print to PDF) as the printer. Turn off “Headers and footers” there for a clean page. Text stays selectable, and every language your system can display works, including Hindi, Arabic, Chinese and emoji."), { b: (c) => <strong>{c}</strong> })}
      </Notice>
    </div>
  );
}
