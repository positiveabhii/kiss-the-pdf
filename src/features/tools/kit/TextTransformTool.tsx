"use client";

import { useDeferredValue, useEffect, useRef, useState } from "react";
import { ArrowDownUp, Eraser, FileUp, Sparkles } from "lucide-react";
import { Notice } from "@/features/tools/core/ui";
import { cn } from "@/lib/utils";
import { CopyButton, DownloadButton, Panel } from "./ui";
import { useT } from "@/i18n/client";

/**
 * Input → output text tool (formatters, encoders, converters, case tools…).
 *
 * `transform` runs live as the user types (input is deferred, so typing stays
 * smooth). It may be async, and may throw: the thrown message is shown as an
 * actionable error under the panes, and the last good output is kept.
 *
 * Re-render the component with a new `transform` (closing over option state)
 * to recompute when options change.
 */
export type TransformResult = string | { output: string; note?: string; warning?: string };

export function TextTransformTool({
  transform,
  options,
  sample,
  initialInput = "",
  inputLabel: inputLabelProp,
  outputLabel: outputLabelProp,
  inputPlaceholder: inputPlaceholderProp,
  outputFileName,
  outputMime,
  acceptFile,
  swappable = false,
  mono = true,
  stats = true,
  renderOutput,
  belowOutput,
}: {
  transform: (input: string) => TransformResult | Promise<TransformResult>;
  /** Controls rendered above the panes (mode switch, indentation…). */
  options?: React.ReactNode;
  /** Example input loaded by the "Sample" button. */
  sample?: string;
  initialInput?: string;
  inputLabel?: string;
  outputLabel?: string;
  inputPlaceholder?: string;
  /** Enables Download, e.g. "formatted.json". */
  outputFileName?: string;
  outputMime?: string;
  /** Lets the user open a text file into the input, e.g. ".json,application/json". */
  acceptFile?: string;
  /** Shows a button that moves the output into the input (encode ⇄ decode). */
  swappable?: boolean;
  mono?: boolean;
  stats?: boolean;
  /** Custom rendering of the output pane (tree views, highlighted matches…). */
  renderOutput?: (output: string) => React.ReactNode;
  /** Extra content under the panes (tables, previews, explanations). */
  belowOutput?: (output: string) => React.ReactNode;
}) {
  const t = useT();
  const inputLabel = inputLabelProp ? t(inputLabelProp) : t("Input");
  const outputLabel = outputLabelProp ? t(outputLabelProp) : t("Output");
  const inputPlaceholder = inputPlaceholderProp ? t(inputPlaceholderProp) : t("Paste or type here…");
  const [input, setInput] = useState(initialInput);
  const deferred = useDeferredValue(input);
  const [output, setOutput] = useState("");
  const [note, setNote] = useState<string | undefined>();
  const [warning, setWarning] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const run = useRef(0);

  useEffect(() => {
    const id = ++run.current;
    if (!deferred) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- resetting derived output when input clears
      setOutput("");
      setNote(undefined);
      setWarning(undefined);
      setError(null);
      return;
    }
    Promise.resolve()
      .then(() => transform(deferred))
      .then((r) => {
        if (id !== run.current) return;
        const res = typeof r === "string" ? { output: r } : r;
        setOutput(res.output);
        setNote(res.note);
        setWarning(res.warning);
        setError(null);
      })
      .catch((e: unknown) => {
        if (id !== run.current) return;
        setError(e instanceof Error ? e.message : String(e));
      });
  }, [deferred, transform]);

  const lines = input ? input.split("\n").length : 0;
  const outBytes = output ? new TextEncoder().encode(output).length : 0;
  const inBytes = input ? new TextEncoder().encode(input).length : 0;
  const textClass = cn(
    "kp-scroll h-full w-full resize-none bg-white p-3 text-[13px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none",
    mono && "font-mono"
  );

  return (
    <div className="w-full space-y-3 text-left">
      {options && <div className="flex flex-wrap items-end gap-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">{options}</div>}

      <div className="grid gap-3 lg:grid-cols-2">
        <Panel
          title={inputLabel}
          bodyClassName="p-0"
          className="h-[clamp(220px,calc(100dvh-360px),620px)]"
          actions={
            <>
              {sample !== undefined && (
                <button type="button" onClick={() => setInput(sample)} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
                  <Sparkles size={13} /> {t("Sample")}
                </button>
              )}
              {acceptFile && (
                <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
                  <FileUp size={13} /> {t("Open")}
                </button>
              )}
              <button type="button" onClick={() => setInput("")} disabled={!input} aria-label={t("Clear input")} className="rounded-md p-1.5 text-ink hover:bg-butter-soft disabled:opacity-30">
                <Eraser size={14} />
              </button>
            </>
          }
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onDragOver={(e) => acceptFile && e.preventDefault()}
            onDrop={async (e) => {
              const f = e.dataTransfer.files?.[0];
              if (acceptFile && f) {
                e.preventDefault();
                setInput(await f.text());
              }
            }}
            placeholder={inputPlaceholder}
            spellCheck={false}
            aria-label={inputLabel}
            className={textClass}
          />
        </Panel>

        <Panel
          title={outputLabel}
          bodyClassName="p-0"
          className="h-[clamp(220px,calc(100dvh-360px),620px)]"
          actions={
            <>
              {swappable && (
                <button
                  type="button"
                  onClick={() => setInput(output)}
                  disabled={!output}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft disabled:opacity-30"
                >
                  <ArrowDownUp size={13} /> {t("Use as input")}
                </button>
              )}
              {outputFileName && <DownloadButton data={output} fileName={outputFileName} mime={outputMime} />}
              <CopyButton text={output} />
            </>
          }
        >
          {renderOutput && output ? (
            <div className="kp-scroll h-full overflow-auto p-3">{renderOutput(output)}</div>
          ) : (
            <textarea readOnly value={output} placeholder={t("The result appears here as you type.")} aria-label={outputLabel} className={textClass} />
          )}
        </Panel>
      </div>

      {(stats || error || note || warning) && (
        <div className="space-y-2">
          {error && <Notice tone="error">{t(error)}</Notice>}
          {warning && !error && <Notice tone="warning"><span className="whitespace-pre-line">{t(warning)}</span></Notice>}
          {note && !error && <Notice><span className="whitespace-pre-line">{t(note)}</span></Notice>}
          {stats && (
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">
              {t("{chars} chars · {lines} lines · {bytes} B in", { chars: input.length, lines, bytes: inBytes })}
              {output ? ` → ${t("{bytes} B out", { bytes: outBytes })}` : ""}
            </p>
          )}
        </div>
      )}

      {belowOutput && output && !error && belowOutput(output)}

      {acceptFile && (
        <input
          ref={fileRef}
          type="file"
          aria-label={`Open ${inputLabel} file`}
          accept={acceptFile}
          className="sr-only"
          tabIndex={-1}
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f) setInput(await f.text());
            e.target.value = "";
          }}
        />
      )}
    </div>
  );
}
