"use client";

import { useRef } from "react";
import { Eraser, FileUp, Sparkles } from "lucide-react";
import { Panel } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

/** Same height rule as TextTransformTool, so custom JSON tools line up with the shell tools. */
export const PANE_HEIGHT = "h-[clamp(220px,calc(100dvh-360px),620px)]";

/**
 * A titled JSON text pane with Sample, Open (file picker + drop) and Clear.
 * `onFile` lets a tool take over large files instead of loading them into the textarea.
 */
export function JsonInput({
  id,
  value,
  onChange,
  label = "JSON",
  sample,
  placeholder = msg('Paste JSON, e.g. {"hello":"world"}'),
  className,
  onFile,
  accept = ".json,application/json,text/plain,.txt,.jsonl,.ndjson",
  extraActions,
  invalid,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  label?: string;
  sample?: string;
  placeholder?: string;
  className?: string;
  /** Return true if the file was handled (e.g. kept out of the textarea because it's large). */
  onFile?: (file: File) => boolean | Promise<boolean>;
  accept?: string;
  extraActions?: React.ReactNode;
  invalid?: boolean;
}) {
  const t = useT();
  const fileRef = useRef<HTMLInputElement>(null);
  const load = async (f: File) => {
    if (onFile && (await onFile(f))) return;
    onChange(await f.text());
  };
  return (
    <Panel
      title={label}
      bodyClassName="p-0"
      className={cn(PANE_HEIGHT, className)}
      actions={
        <>
          {extraActions}
          {sample !== undefined && (
            <button type="button" onClick={() => onChange(sample)} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
              <Sparkles size={13} /> {t("Sample")}
            </button>
          )}
          <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
            <FileUp size={13} /> {t("Open")}
          </button>
          <button type="button" onClick={() => onChange("")} disabled={!value} aria-label={t("Clear {label}", { label: t(label) })} className="rounded-md p-1.5 text-ink hover:bg-butter-soft disabled:opacity-30">
            <Eraser size={14} />
          </button>
          <input
            ref={fileRef}
            type="file"
            accept={accept}
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) await load(f);
              e.target.value = "";
            }}
          />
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
            await load(f);
          }
        }}
        placeholder={t(placeholder)}
        spellCheck={false}
        aria-label={t(label)}
        aria-invalid={invalid || undefined}
        className="kp-scroll h-full w-full resize-none bg-white p-3 font-mono text-[13px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none"
      />
    </Panel>
  );
}

/** Small text-style button used in panel headers. */
export function HeaderButton({ onClick, children, disabled, label }: { onClick: () => void; children: React.ReactNode; disabled?: boolean; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft disabled:opacity-30"
    >
      {children}
    </button>
  );
}

/** The options strip used above the panes (matches TextTransformTool). */
export function OptionsBar({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap items-end gap-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">{children}</div>;
}
