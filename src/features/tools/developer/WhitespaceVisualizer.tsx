"use client";

import { useDeferredValue, useMemo, useRef, useState } from "react";
import { Eraser, FileUp, Sparkles } from "lucide-react";
import { Checkbox, Field, Notice, Select } from "@/features/tools/core/ui";
import { CopyButton, DownloadButton, Panel, Chip } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { analyse, clean, segment, SPECIALS, type CleanOptions, type Segment } from "./whitespace-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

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
  const t = useT();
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
        if (c.kind === "space") return <span key={i} className={KIND_TONE.space} title={`${s.count} × ${t("Space")}`}>{"·".repeat(s.count)}</span>;
        if (c.kind === "tab")
          return (
            <span key={i} className={cn("inline-block min-w-[2ch] rounded-sm px-0.5", KIND_TONE.tab)} title={`${s.count} × ${t("Tab")}`}>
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
  const t = useT();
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
        <div className="grid grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-3">
          <Checkbox id="ws-inv" label={msg("Remove zero-width & BOM")} checked={o.invisible} onChange={(v) => set("invisible", v)} />
          <Checkbox id="ws-bidi" label={msg("Remove bidi controls")} checked={o.bidi} onChange={(v) => set("bidi", v)} />
          <Checkbox id="ws-nbsp" label={msg("NBSP → space")} checked={o.unicodeSpaces} onChange={(v) => set("unicodeSpaces", v)} />
          <Checkbox id="ws-trim" label={msg("Trim line ends")} checked={o.trimTrailing} onChange={(v) => set("trimTrailing", v)} />
          <Checkbox id="ws-coll" label={msg("Collapse double spaces")} checked={o.collapse} onChange={(v) => set("collapse", v)} />
        </div>
        <Field label={msg("Line endings")} htmlFor="ws-eol">
          <Select
            id="ws-eol"
            value={o.lineEndings}
            onChange={(v) => set("lineEndings", v)}
            options={[
              { value: "keep", label: msg("Keep") },
              { value: "lf", label: msg("LF (Unix, Mac)") },
              { value: "crlf", label: msg("CRLF (Windows)") },
            ]}
          />
        </Field>
        <Field label={msg("Tabs")} htmlFor="ws-tabs">
          <Select
            id="ws-tabs"
            value={o.tabs === "keep" ? "keep" : `${o.tabs}-${o.tabWidth}`}
            onChange={(v) => {
              if (v === "keep") return set("tabs", "keep");
              const [, dir, w] = v.match(/^(to-spaces|to-tabs)-(\d)$/)!;
              setO((p) => ({ ...p, tabs: dir as CleanOptions["tabs"], tabWidth: Number(w) }));
            }}
            options={[
              { value: "keep", label: msg("Keep as they are") },
              ...[2, 4, 8].map((w) => ({ value: `to-spaces-${w}`, label: t("Tabs \u2192 {count} spaces", { count: w }) })),
              ...[2, 4, 8].map((w) => ({ value: `to-tabs-${w}`, label: t("Indent of {count} spaces \u2192 tab", { count: w }) })),
            ]}
          />
        </Field>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <Panel
          title={msg("Text")}
          bodyClassName="p-0"
          className="h-[clamp(220px,calc(100dvh-480px),560px)]"
          actions={
            <>
              <button type="button" onClick={() => setInput(SAMPLE)} className={btn}>
                <Sparkles size={13} /> {t("Sample")}
              </button>
              <button type="button" onClick={() => fileRef.current?.click()} className={btn}>
                <FileUp size={13} /> {t("Open")}
              </button>
              <button type="button" onClick={() => setInput("")} disabled={!input} aria-label={t("Clear text")} className="rounded-md p-1.5 text-ink hover:bg-butter-soft disabled:opacity-30">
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
            placeholder={t("Paste text copied from a PDF, web page, Word or a code editor…")}
            spellCheck={false}
            aria-label={t("Text to inspect")}
            className="kp-scroll h-full w-full resize-none bg-white p-3 font-mono text-[13px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none"
          />
        </Panel>

        <Panel
          title={
            <span className="flex items-center gap-1.5">
              <Chip active={view === "original"} onClick={() => setView("original")}>
                {t("Revealed")}
              </Chip>
              <Chip active={view === "cleaned"} onClick={() => setView("cleaned")}>
                {t("Cleaned")}
              </Chip>
            </span>
          }
          bodyClassName="p-0"
          className="h-[clamp(220px,calc(100dvh-480px),560px)]"
          actions={
            <>
              <DownloadButton data={cleaned} fileName="cleaned.txt" label={msg("Cleaned")} />
              <CopyButton text={cleaned} label={msg("Copy cleaned")} />
            </>
          }
        >
          <div className="kp-scroll h-full overflow-auto" aria-live="polite">
            {shown ? <Revealed segments={segments} /> : <p className="p-3 text-[13px] text-ink-muted">{t("Hidden characters appear here, marked and named. Hover a marker for details.")}</p>}
            {shown.length > RENDER_LIMIT && <p className="px-3 pb-3 text-xs text-ink-muted">{t("Showing the first {count} characters. Counts and cleaning cover the whole text.", { count: RENDER_LIMIT.toLocaleString() })}</p>}
          </div>
        </Panel>
      </div>

      {deferred && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-1.5 text-xs" aria-label={t("What was found")}>
            {found.length === 0 && <span className="font-semibold text-ink">{t("No hidden or unusual whitespace characters.")}</span>}
            {found.map((s) => (
              <span key={s.cp} className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-white px-2 py-0.5 font-semibold text-ink" title={`U+${s.cp.toString(16).toUpperCase().padStart(4, "0")}`}>
                <span className={cn("rounded px-1 text-[9.5px] font-bold", KIND_TONE[s.kind])}>{s.short}</span>
                {s.name} × {report.counts.get(s.cp)!.toLocaleString()}
              </span>
            ))}
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">
              {t("{count} lines", { count: report.lines.toLocaleString() })} · {endings.length ? endings.map((k) => `${le[k].toLocaleString()} ${k}`).join(" · ") : t("no line breaks")}
              {report.trailingLines ? ` · ${t("{count} with trailing spaces", { count: report.trailingLines.toLocaleString() })}` : ""}
              {report.mixedIndentLines ? ` · ${t("{count} with mixed tab/space indent", { count: report.mixedIndentLines.toLocaleString() })}` : ""}
            </span>
          </div>
          {report.mixedLineEndings && <Notice tone="warning">{t("Mixed line endings: this text uses {endings} together. Git diffs, shell scripts and CSV parsers often trip over this. Pick LF or CRLF under Line endings to make them consistent.", { endings: endings.join(" + ") })}</Notice>}
          {found.some((s) => s.kind === "bidi") && (
            <Notice tone="error">{t("Bidirectional control characters found. They can make code display differently from how it runs (the \"Trojan Source\" attack). Remove them unless the text is intentionally right-to-left.")}</Notice>
          )}
          {!changed && found.length > 0 && <Notice>{t("The current cleaning options leave this text unchanged. Tick more options above to remove what was found.")}</Notice>}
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
