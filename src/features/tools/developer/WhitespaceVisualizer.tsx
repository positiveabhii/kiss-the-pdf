"use client";

import { useDeferredValue, useMemo, useRef, useState } from "react";
import { Eraser, FileUp, Sparkles } from "lucide-react";
import { Checkbox, Field, Notice, Select } from "@/features/tools/core/ui";
import { CopyButton, DownloadButton, Panel, Chip } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { analyse, clean, segment, SPECIALS, type CleanOptions, type Segment } from "./whitespace-core";

const SAMPLE =
  "function greet(name) {\r\n\tconst msg = \"Hello,\u00a0\" + name;   \n    return msg;\u200b\n}\r\n\nPrice:\u202f42\u2009EUR — copied from a PDF\u00ad text\ufeff\n";

const RENDER_LIMIT = 100_000;
const KIND_TONE: Record<string, string> = {
  space: "text-ink-muted/60",
  tab: "text-ink bg-sky-soft",
  nbsp: "bg-butter text-ink",
  "unicode-space": "bg-peach text-ink",
  "zero-width": "bg-coral text-white",
  bom: "bg-coral text-white",
  "soft-hyphen": "bg-pink text-ink",
  bidi: "bg-ink text-white",
};

function Revealed({ segments }: { segments: Segment[] }) {
  return (
    <pre className="whitespace-pre-wrap break-words p-3 font-mono text-[13px] leading-relaxed text-ink">
      {segments.map((s, i) => {
        if (s.type === "text") return <span key={i}>{s.text}</span>;
        if (s.type === "eol")
          return (
            <span key={i}>
              <span className={cn("select-none rounded px-0.5 text-[10px] font-bold", s.ending === "LF" ? "text-ink-muted/70" : "bg-lilac text-ink")} title={s.ending}>
                {s.ending === "LF" ? "↵" : s.ending === "CRLF" ? "CRLF↵" : "CR"}
              </span>
              {"\n"}
            </span>
          );
        const c = s.char;
        if (c.kind === "space") return <span key={i} className={KIND_TONE.space} title={`${s.count} × Space`}>{"·".repeat(s.count)}</span>;
        if (c.kind === "tab")
          return (
            <span key={i} className={cn("inline-block min-w-[2ch] rounded-sm px-0.5", KIND_TONE.tab)} title={`${s.count} × Tab`}>
              {"→   ".repeat(s.count)}
            </span>
          );
        return (
          <span key={i} title={`${s.count} × ${c.name} (U+${c.cp.toString(16).toUpperCase().padStart(4, "0")})`} className={cn("mx-px rounded px-1 align-[1px] text-[9.5px] font-bold", KIND_TONE[c.kind])}>
            {c.short}
            {s.count > 1 ? `×${s.count}` : ""}
          </span>
        );
      })}
    </pre>
  );
}

const btn = "inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft";

/** Reveals invisible and non-standard whitespace, then cleans it. */
export default function WhitespaceVisualizer() {
  const [input, setInput] = useState("");
  const deferred = useDeferredValue(input);
  const [view, setView] = useState<"original" | "cleaned">("original");
  const [o, setO] = useState<CleanOptions>({ invisible: true, bidi: true, unicodeSpaces: true, lineEndings: "lf", trimTrailing: true, tabs: "keep", tabWidth: 4, collapse: false });
  const set = <K extends keyof CleanOptions>(k: K, v: CleanOptions[K]) => setO((p) => ({ ...p, [k]: v }));
  const fileRef = useRef<HTMLInputElement>(null);

  const report = useMemo(() => analyse(deferred), [deferred]);
  const cleaned = useMemo(() => (deferred ? clean(deferred, o) : ""), [deferred, o]);
  const shown = view === "original" ? deferred : cleaned;
  const segments = useMemo(() => segment(shown.slice(0, RENDER_LIMIT)), [shown]);

  const found = SPECIALS.filter((s) => s.kind !== "space" && report.counts.get(s.cp));
  const le = report.lineEndings;
  const endings = (["LF", "CRLF", "CR"] as const).filter((k) => le[k]);
  const changed = !!deferred && cleaned !== deferred;

  return (
    <div className="w-full space-y-3 text-left">
      <div className="flex flex-wrap items-end gap-x-4 gap-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-3">
          <Checkbox id="ws-inv" label="Remove zero-width & BOM" checked={o.invisible} onChange={(v) => set("invisible", v)} />
          <Checkbox id="ws-bidi" label="Remove bidi controls" checked={o.bidi} onChange={(v) => set("bidi", v)} />
          <Checkbox id="ws-nbsp" label="NBSP → space" checked={o.unicodeSpaces} onChange={(v) => set("unicodeSpaces", v)} />
          <Checkbox id="ws-trim" label="Trim line ends" checked={o.trimTrailing} onChange={(v) => set("trimTrailing", v)} />
          <Checkbox id="ws-coll" label="Collapse double spaces" checked={o.collapse} onChange={(v) => set("collapse", v)} />
        </div>
        <Field label="Line endings" htmlFor="ws-eol">
          <Select
            id="ws-eol"
            value={o.lineEndings}
            onChange={(v) => set("lineEndings", v)}
            options={[
              { value: "keep", label: "Keep" },
              { value: "lf", label: "LF (Unix, macOS)" },
              { value: "crlf", label: "CRLF (Windows)" },
            ]}
          />
        </Field>
        <Field label="Tabs" htmlFor="ws-tabs">
          <Select
            id="ws-tabs"
            value={o.tabs}
            onChange={(v) => set("tabs", v)}
            options={[
              { value: "keep", label: "Keep" },
              { value: "to-spaces", label: "Tabs → spaces" },
              { value: "to-tabs", label: "Indent spaces → tabs" },
            ]}
          />
        </Field>
        <Field label="Tab width" htmlFor="ws-width">
          <Select
            id="ws-width"
            value={String(o.tabWidth) as "2" | "4" | "8"}
            onChange={(v) => set("tabWidth", Number(v))}
            options={[
              { value: "2", label: "2" },
              { value: "4", label: "4" },
              { value: "8", label: "8" },
            ]}
          />
        </Field>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <Panel
          title="Text"
          bodyClassName="p-0"
          className="h-[clamp(220px,calc(100dvh-430px),560px)]"
          actions={
            <>
              <button type="button" onClick={() => setInput(SAMPLE)} className={btn}>
                <Sparkles size={13} /> Sample
              </button>
              <button type="button" onClick={() => fileRef.current?.click()} className={btn}>
                <FileUp size={13} /> Open
              </button>
              <button type="button" onClick={() => setInput("")} disabled={!input} aria-label="Clear text" className="rounded-md p-1.5 text-ink hover:bg-butter-soft disabled:opacity-30">
                <Eraser size={14} />
              </button>
            </>
          }
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={async (e) => {
              const f = e.dataTransfer.files?.[0];
              if (f) {
                e.preventDefault();
                setInput(await f.text());
              }
            }}
            placeholder="Paste text copied from a PDF, web page, Word or a code editor…"
            spellCheck={false}
            aria-label="Text to inspect"
            className="kp-scroll h-full w-full resize-none bg-white p-3 font-mono text-[13px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none"
          />
        </Panel>

        <Panel
          title={
            <span className="flex items-center gap-1.5">
              <Chip active={view === "original"} onClick={() => setView("original")}>
                Revealed
              </Chip>
              <Chip active={view === "cleaned"} onClick={() => setView("cleaned")}>
                Cleaned
              </Chip>
            </span>
          }
          bodyClassName="p-0"
          className="h-[clamp(220px,calc(100dvh-430px),560px)]"
          actions={
            <>
              <DownloadButton data={cleaned} fileName="cleaned.txt" label="Cleaned" />
              <CopyButton text={cleaned} label="Copy cleaned" />
            </>
          }
        >
          <div className="kp-scroll h-full overflow-auto" aria-live="polite">
            {shown ? <Revealed segments={segments} /> : <p className="p-3 text-[13px] text-ink-muted">Hidden characters appear here, marked and named. Hover a marker for details.</p>}
            {shown.length > RENDER_LIMIT && <p className="px-3 pb-3 text-xs text-ink-muted">Showing the first {RENDER_LIMIT.toLocaleString()} characters. Counts and cleaning cover the whole text.</p>}
          </div>
        </Panel>
      </div>

      {deferred && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-1.5 text-xs" aria-label="What was found">
            {found.length === 0 && <span className="font-semibold text-ink">No hidden or unusual whitespace characters.</span>}
            {found.map((s) => (
              <span key={s.cp} className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-white px-2 py-0.5 font-semibold text-ink" title={`U+${s.cp.toString(16).toUpperCase().padStart(4, "0")}`}>
                <span className={cn("rounded px-1 text-[9.5px] font-bold", KIND_TONE[s.kind])}>{s.short}</span>
                {s.name} × {report.counts.get(s.cp)!.toLocaleString()}
              </span>
            ))}
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">
              {report.lines.toLocaleString()} lines · {endings.length ? endings.map((k) => `${le[k].toLocaleString()} ${k}`).join(" · ") : "no line breaks"}
              {report.trailingLines ? ` · ${report.trailingLines.toLocaleString()} with trailing spaces` : ""}
              {report.mixedIndentLines ? ` · ${report.mixedIndentLines.toLocaleString()} with mixed tab/space indent` : ""}
            </span>
          </div>
          {report.mixedLineEndings && <Notice tone="warning">Mixed line endings: this text uses {endings.join(" and ")} together. Git diffs, shell scripts and CSV parsers often trip over this. Pick LF or CRLF under Line endings to make them consistent.</Notice>}
          {found.some((s) => s.kind === "bidi") && (
            <Notice tone="error">Bidirectional control characters found. They can make code display differently from how it runs (the &quot;Trojan Source&quot; attack). Remove them unless the text is intentionally right-to-left.</Notice>
          )}
          {!changed && found.length > 0 && <Notice>The current cleaning options leave this text unchanged. Tick more options above to remove what was found.</Notice>}
        </div>
      )}

      <input
        ref={fileRef}
        type="file"
        accept=".txt,.md,.csv,.json,.js,.ts,.py,.yml,.yaml,text/*"
        className="sr-only"
        tabIndex={-1}
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) setInput(await f.text());
          e.target.value = "";
        }}
      />
    </div>
  );
}
