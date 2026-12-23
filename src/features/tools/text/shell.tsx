"use client";

import { useCallback, useRef, useState } from "react";
import { ArrowDownUp, Eraser, FileUp, Sparkles, Undo2 } from "lucide-react";
import { Notice } from "@/features/tools/core/ui";
import { CopyButton, DownloadButton, Panel } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

export const smallBtn = "inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft disabled:opacity-30";
export const textAreaClass = "kp-scroll h-full w-full resize-none bg-white p-3 text-[13px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none";
/** Panel height that fits the editor screen on desktop and stays usable on phones. */
export const paneHeight = "h-[clamp(220px,calc(100dvh-420px),600px)]";

/**
 * Input state with one level of undo, so an AI "Apply" (or any bulk replace)
 * can be taken back.
 */
export function useUndoableText(initial = "") {
  const [state, setState] = useState<{ text: string; previous: string | null }>({ text: initial, previous: null });
  const replace = useCallback((next: string) => setState((s) => ({ text: next, previous: s.text })), []);
  const undo = useCallback(() => setState((s) => (s.previous === null ? s : { text: s.previous, previous: null })), []);
  const set = useCallback((next: string) => setState({ text: next, previous: null }), []);
  return { text: state.text, set, replace, undo, canUndo: state.previous !== null };
}

/** Hidden file input + button that loads a text file. */
export function OpenFileButton({ onText, accept = ".txt,.md,.markdown,.csv,.html,.htm,.json,.log,text/*" }: { onText: (text: string) => void; accept?: string }) {
  const t = useT();
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <button type="button" onClick={() => ref.current?.click()} className={smallBtn}>
        <FileUp size={13} aria-hidden="true" />{" "}{t("Open")}
      </button>
      <input
        ref={ref}
        type="file"
        accept={accept}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) onText(await f.text());
          e.target.value = "";
        }}
      />
    </>
  );
}

/** The input panel used by the text tools: textarea + Sample / Open / Undo / Clear. */
export function InputPanel({
  title = msg("Text"),
  value,
  onChange,
  sample,
  canUndo,
  onUndo,
  placeholder = msg("Paste or type your text here…"),
  className,
  mono = false,
  accept,
  id,
}: {
  title?: string;
  value: string;
  onChange: (v: string) => void;
  sample?: string;
  canUndo?: boolean;
  onUndo?: () => void;
  placeholder?: string;
  className?: string;
  mono?: boolean;
  accept?: string;
  id?: string;
}) {
  const t = useT();
  return (
    <Panel
      title={title}
      bodyClassName="p-0"
      className={cn(paneHeight, className)}
      actions={
        <>
          {sample !== undefined && (
            <button type="button" onClick={() => onChange(sample)} className={smallBtn}>
              <Sparkles size={13} aria-hidden="true" />{" "}{t("Sample")}
            </button>
          )}
          <OpenFileButton onText={onChange} accept={accept} />
          {onUndo && canUndo && (
            <button type="button" onClick={onUndo} className={smallBtn}>
              <Undo2 size={13} aria-hidden="true" />{" "}{t("Undo")}
            </button>
          )}
          <button type="button" onClick={() => onChange("")} disabled={!value} aria-label={t("Clear {what}", { what: t(title).toLowerCase() })} className="rounded-md p-1.5 text-ink hover:bg-butter-soft disabled:opacity-30">
            <Eraser size={14} aria-hidden="true" />
          </button>
        </>
      }
    >
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onDragOver={(e) => e.preventDefault()}
        onDrop={async (e) => {
          const f = e.dataTransfer.files?.[0];
          if (f) {
            e.preventDefault();
            onChange(await f.text());
          }
        }}
        placeholder={t(placeholder)}
        spellCheck={false}
        aria-label={t(title)}
        className={cn(textAreaClass, mono && "font-mono")}
      />
    </Panel>
  );
}

/** Read-only output panel with copy, download and "Use as input". */
export function OutputPanel({
  title = msg("Result"),
  value,
  fileName = "text.txt",
  mime,
  onUseAsInput,
  children,
  className,
  mono = false,
  extraActions,
  placeholder = msg("The result appears here as you type."),
}: {
  title?: string;
  value: string;
  fileName?: string;
  mime?: string;
  onUseAsInput?: () => void;
  children?: React.ReactNode;
  className?: string;
  mono?: boolean;
  extraActions?: React.ReactNode;
  placeholder?: string;
}) {
  const t = useT();
  return (
    <Panel
      title={title}
      bodyClassName="p-0"
      className={cn(paneHeight, className)}
      actions={
        <>
          {extraActions}
          {onUseAsInput && (
            <button type="button" onClick={onUseAsInput} disabled={!value} className={cn(smallBtn, "hidden sm:inline-flex")}>
              <ArrowDownUp size={13} aria-hidden="true" />{" "}{t("Use as input")}
            </button>
          )}
          <DownloadButton data={value} fileName={fileName} mime={mime} />
          <CopyButton text={value} />
        </>
      }
    >
      {children ?? <textarea readOnly value={value} placeholder={t(placeholder)} aria-label={t(title)} className={cn(textAreaClass, mono && "font-mono")} />}
    </Panel>
  );
}

/** The options strip above the panes. */
export function OptionsBar({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex flex-wrap items-end gap-x-4 gap-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm", className)}>{children}</div>;
}

/** A one-line status under the panes. */
export function StatusLine({ children }: { children: React.ReactNode }) {
  return <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">{children}</p>;
}

export { Notice };
