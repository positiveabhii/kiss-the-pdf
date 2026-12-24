"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Ban, Download, Play, RotateCcw, Sparkles } from "lucide-react";
import { Checkbox } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Chip, downloadFile, Panel } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { AiAssist } from "@/features/tools/ai-kit/AiAssist";
import { writePlayground } from "./play-ai";
import { buildDocument, isConsoleMessage, SAMPLES, type Lang, type LogLevel } from "./playground-core";
import { PLAY_TEMPLATES, type PlayTemplate } from "./playground-templates";
import { LazyFrame, TemplatesButton, TemplatesDialog, UndoBar } from "./PlayTemplates";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type Layout = "split" | "stacked" | "preview";
type Code = Record<Lang, string>;
type LogLine = { id: number; level: LogLevel; text: string; count: number };

const LANGS: { value: Lang; label: string; file: string }[] = [
  { value: "html", label: "HTML", file: "index.html" },
  { value: "css", label: "CSS", file: "style.css" },
  { value: "js", label: "JS", file: "script.js" },
];

const STORE_PREFIX = "kp-playground:";
const EMPTY: Code = { html: "", css: "", js: "" };

function sampleFor(focus: Lang): Code {
  return focus === "css" ? SAMPLES.css : focus === "js" ? SAMPLES.js : SAMPLES.page;
}

function loadSaved(key: string): Code | null {
  try {
    const raw = localStorage.getItem(STORE_PREFIX + key);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<Code>;
    if (typeof v.html === "string" && typeof v.css === "string" && typeof v.js === "string") return v as Code;
  } catch {
    /* storage unavailable */
  }
  return null;
}

/** Live thumbnail: the template's own page at desktop width. Scripts are stripped (the frame couldn't run them anyway). */
function PlayThumb({ tpl }: { tpl: PlayTemplate }) {
  const t = useT();
  return <LazyFrame title={t("{name} preview", { name: tpl.name })} pageW={1024} pageH={720} srcDoc={() => buildDocument(tpl, { withBridge: false, title: tpl.name }).replace(/<script\b[\s\S]*?<\/script>/gi, "")} />;
}

const newToken = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

const LEVEL_STYLE: Record<string, string> = {
  error: "bg-coral-soft text-ink",
  warn: "bg-butter-soft text-ink",
  info: "text-ink",
  debug: "text-ink-muted",
  log: "text-ink",
  table: "text-ink",
};

/**
 * Live HTML/CSS/JS playground. The preview is an iframe with
 * sandbox="allow-scripts" and no allow-same-origin, so the code runs in an
 * opaque origin and can't touch this page, its storage or cookies.
 */
export default function CodePlayground({ layout: initialLayout = "split", focus = "html" }: { layout?: string; focus?: string }) {
  const t = useT();
  const focusLang: Lang = focus === "css" || focus === "js" ? focus : "html";
  const storeKey = focusLang;
  const [code, setCode] = useState<Code>(() => loadSaved(storeKey) ?? sampleFor(focusLang));
  const [tab, setTab] = useState<Lang>(focusLang);
  const [layout, setLayout] = useState<Layout>(initialLayout === "stacked" || initialLayout === "preview" ? initialLayout : "split");
  const [autoRun, setAutoRun] = useState(true);
  const [run, setRun] = useState<{ doc: string; token: string }>(() => ({ doc: "", token: newToken() }));
  const [logs, setLogs] = useState<LogLine[]>([]);
  const [showConsole, setShowConsole] = useState(true);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const logId = useRef(0);
  const escArmed = useRef(false);
  const consoleEnd = useRef<HTMLDivElement>(null);

  const lastRun = useRef<Code | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [templateId, setTemplateId] = useState<string | undefined>();
  const [undo, setUndo] = useState<{ name: string; code: Code } | null>(null);
  const closePicker = useCallback(() => setPickerOpen(false), []);

  const execute = useCallback((c: Code) => {
    lastRun.current = c;
    const token = newToken();
    setLogs([]);
    setRun({ doc: buildDocument(c, { token }), token });
  }, []);

  // Debounced auto-run and save.
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(STORE_PREFIX + storeKey, JSON.stringify(code));
      } catch {
        /* storage unavailable */
      }
      if ((autoRun || !lastRun.current) && code !== lastRun.current) execute(code);
    }, lastRun.current ? 600 : 0);
    return () => clearTimeout(timer);
  }, [code, autoRun, execute, storeKey]);

  // Console messages from the preview: only from our iframe, only for the current run.
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (!frameRef.current || e.source !== frameRef.current.contentWindow) return;
      if (!isConsoleMessage(e.data, run.token)) return;
      const { level, args } = e.data;
      if (level === "clear") {
        setLogs([{ id: ++logId.current, level: "info", text: t("Console was cleared"), count: 1 }]);
        return;
      }
      const text = args.join(" ");
      setLogs((prev) => {
        const last = prev[prev.length - 1];
        if (last && last.level === level && last.text === text) return [...prev.slice(0, -1), { ...last, count: last.count + 1 }];
        const next = [...prev, { id: ++logId.current, level, text, count: 1 }];
        return next.length > 500 ? next.slice(-500) : next;
      });
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [run.token, t]);

  useEffect(() => {
    consoleEnd.current?.scrollIntoView({ block: "nearest" });
  }, [logs]);

  // AI code goes into the editors; auto-run (or the Run button) shows it.
  const applyAiCode = useCallback((next: Code) => {
    setCode(next);
    setTab(next.html.trim() ? "html" : next.css.trim() ? "css" : "js");
  }, []);

  const applyTemplate = (tpl: PlayTemplate) => {
    const next: Code = { html: tpl.html, css: tpl.css, js: tpl.js };
    setUndo({ name: tpl.name, code });
    setCode(next);
    setTab(next[focusLang].trim() ? focusLang : "html");
    setTemplateId(tpl.id);
    setPickerOpen(false);
    execute(next);
  };

  const errors = useMemo(() => logs.filter((l) => l.level === "error").length, [logs]);
  const exportHtml = () => buildDocument(code, { withBridge: false, title: "Playground export" });

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Escape") {
      escArmed.current = true;
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      execute(code);
      return;
    }
    if (e.key === "Tab" && !escArmed.current && !e.shiftKey) {
      e.preventDefault();
      const ta = e.currentTarget;
      const { selectionStart: s, selectionEnd: end, value } = ta;
      const next = value.slice(0, s) + "  " + value.slice(end);
      setCode((c) => ({ ...c, [tab]: next }));
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = s + 2;
      });
      return;
    }
    escArmed.current = false;
  };

  const editor = (
    <Panel
      title={
        <span className="flex flex-wrap gap-1.5 normal-case tracking-normal" role="tablist" aria-label={t("Editor")}>
          {LANGS.map((l) => (
            <Chip key={l.value} active={tab === l.value} onClick={() => setTab(l.value)}>
              {l.label}
              {code[l.value].trim() ? "" : ` ${t("(empty)")}`}
            </Chip>
          ))}
        </span>
      }
      bodyClassName="p-0"
      className="h-full"
    >
      <textarea
        value={code[tab]}
        onChange={(e) => setCode((c) => ({ ...c, [tab]: e.target.value }))}
        onKeyDown={onKeyDown}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        aria-label={t("{language} code", { language: LANGS.find((l) => l.value === tab)?.label ?? "" })}
        aria-describedby="pg-editor-help"
        placeholder={tab === "html" ? "<h1>Hello</h1>" : tab === "css" ? "h1 { color: rebeccapurple; }" : 'console.log("hello")'}
        className="kp-scroll h-full min-h-[220px] w-full resize-none bg-white p-3 font-mono text-[13px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none"
      />
    </Panel>
  );

  const preview = (
    <Panel
      title={msg("Preview")}
      bodyClassName="p-0 bg-white"
      className="h-full"
      actions={<span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-ink-muted">{t("sandboxed")}</span>}
    >
      <iframe
        ref={frameRef}
        title={t("Preview of your HTML, CSS and JavaScript")}
        sandbox="allow-scripts allow-modals allow-forms"
        srcDoc={run.doc}
        className="h-full min-h-[200px] w-full bg-white"
      />
    </Panel>
  );

  const consolePanel = (
    <Panel
      title={
        <span className="normal-case tracking-normal">
          <span className="uppercase tracking-[0.1em]">{t("Console")}</span>{" "}
          <span className="font-mono text-[11px] text-ink-muted">
            {logs.length === 1 ? t("1 entry") : t("{count} entries", { count: logs.length })}
            {errors ? `, ${errors === 1 ? t("1 error") : t("{count} errors", { count: errors })}` : ""}
          </span>
        </span>
      }
      bodyClassName="p-0"
      className={cn(showConsole ? "h-[clamp(110px,22dvh,220px)]" : "")}
      actions={
        <>
          <button type="button" onClick={() => setLogs([])} disabled={!logs.length} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft disabled:opacity-30">
            <Ban size={13} /> {t("Clear")}
          </button>
          <button type="button" onClick={() => setShowConsole((v) => !v)} aria-expanded={showConsole} className="rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
            {showConsole ? t("Hide") : t("Show")}
          </button>
        </>
      }
    >
      {showConsole && (
        <div className="kp-scroll h-full overflow-auto font-mono text-[12px] leading-snug" role="log" aria-live="polite">
          {logs.length === 0 ? (
            <p className="p-3 text-ink-muted">{t("console.log, warn, error and uncaught errors from the preview show here.")}</p>
          ) : (
            logs.map((l) => (
              <div key={l.id} className={cn("flex gap-2 border-b border-ink/10 px-3 py-1", LEVEL_STYLE[l.level] ?? "text-ink")}>
                <span className="w-10 shrink-0 text-[10px] font-bold uppercase text-ink-muted">{l.level}</span>
                <span className="min-w-0 flex-1 whitespace-pre-wrap break-words">{l.text}</span>
                {l.count > 1 && <span className="shrink-0 rounded-full bg-ink px-1.5 text-[10px] font-bold text-white">{l.count}</span>}
              </div>
            ))
          )}
          <div ref={consoleEnd} />
        </div>
      )}
    </Panel>
  );

  return (
    <div className="w-full space-y-3 text-left">
      <div className="flex flex-wrap items-end gap-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
        <SegmentedControl
          label={msg("Layout")}
          size="sm"
          value={layout}
          onChange={setLayout}
          options={[
            { value: "split", label: msg("Side by side") },
            { value: "stacked", label: msg("Stacked") },
            { value: "preview", label: msg("Preview only") },
          ]}
        />
        <div className="pb-1.5">
          <Checkbox id="pg-auto" label={msg("Auto-run")} checked={autoRun} onChange={setAutoRun} />
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-1.5">
          <AiAssist
            title={msg("AI for the playground")}
            className="!py-1 text-xs"
            actions={[
              writePlayground(() => code, applyAiCode),
            ]}
          />
          <button
            type="button"
            onClick={() => execute(code)}
            className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-violet px-3 py-1 text-xs font-bold text-white shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
          >
            <Play size={13} /> {t("Run")}
          </button>
          <TemplatesButton onClick={() => setPickerOpen(true)} count={PLAY_TEMPLATES.length} />
          <button type="button" onClick={() => setCode(sampleFor(focusLang))} className="inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft">
            <Sparkles size={13} /> {t("Sample")}
          </button>
          <button type="button" onClick={() => setCode(EMPTY)} className="inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft">
            <RotateCcw size={13} /> {t("Clear all")}
          </button>
          <button
            type="button"
            onClick={() => downloadFile(exportHtml(), "playground.html", "text/html;charset=utf-8")}
            className="inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft"
          >
            <Download size={13} /> .html
          </button>
        </div>
      </div>

      {undo && (
        <UndoBar
          name={undo.name}
          onUndo={() => {
            setCode(undo.code);
            execute(undo.code);
            setTemplateId(undefined);
            setUndo(null);
          }}
          onDismiss={() => setUndo(null)}
        />
      )}

      {layout === "split" && (
        <div className="grid gap-3 lg:h-[calc(100dvh-330px)] lg:min-h-[380px] lg:grid-cols-2">
          <div className="h-[300px] min-h-0 lg:h-full">{editor}</div>
          <div className="flex min-h-0 flex-col gap-3">
            <div className="h-[300px] min-h-0 lg:h-auto lg:flex-1">{preview}</div>
            {consolePanel}
          </div>
        </div>
      )}
      {layout === "stacked" && (
        <div className="grid gap-3 lg:h-[calc(100dvh-330px)] lg:min-h-[420px] lg:grid-rows-2">
          <div className="h-[260px] min-h-0 lg:h-auto">{editor}</div>
          <div className="grid min-h-0 gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <div className="h-[260px] min-h-0 lg:h-auto">{preview}</div>
            <div className="min-h-0 [&>section]:h-full">{consolePanel}</div>
          </div>
        </div>
      )}
      {layout === "preview" && (
        <div className="flex flex-col gap-3 lg:h-[calc(100dvh-330px)] lg:min-h-[380px]">
          <div className="h-[360px] min-h-0 lg:h-auto lg:flex-1">{preview}</div>
          {consolePanel}
        </div>
      )}

      <TemplatesDialog
        open={pickerOpen}
        onClose={closePicker}
        title={msg("Starter templates")}
        intro={msg("Working HTML, CSS and JavaScript examples. Picking one replaces all three editors; Undo brings your code back.")}
        templates={PLAY_TEMPLATES}
        selectedId={templateId}
        onSelect={applyTemplate}
        renderPreview={(tpl) => <PlayThumb tpl={tpl} />}
        previewClassName="aspect-[4/3]"
      />

      <p id="pg-editor-help" className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">
        {t("Tab indents · Esc then Tab leaves the editor · Ctrl/Cmd + Enter runs · code is saved in this browser only")}
      </p>
    </div>
  );
}
