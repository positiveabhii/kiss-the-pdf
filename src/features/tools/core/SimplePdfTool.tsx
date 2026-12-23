"use client";

import { useT } from "@/i18n/client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { Lock } from "lucide-react";

import { PdfDocumentHeader } from "@/features/pdf/components/shared/PdfDocumentHeader";
import { ToolProcessingState } from "@/features/pdf/components/shared/ToolProcessingState";

import { describeSkipped } from "./batch";
import { BatchRunner } from "./BatchRunner";
import { FileDropZone } from "./FileDropZone";
import { oversizeReason, readPdfForTool } from "./open-pdf";
import { UserFacingError } from "./pdf-io";
import { usePdfJsDocument } from "./pdfjs";
import { ToolResultView, type ToolOutput } from "./ToolResult";
import { Notice, PrimaryButton } from "./ui";

/**
 * The standard single-PDF tool: pick a file → set options → run → download.
 *
 *   <SimplePdfTool
 *     actionLabel="Rotate PDF"
 *     processingMessage="Rotating pages…"
 *     options={(ctx) => <MyOptions … />}
 *     run={async (ctx) => ({ kind: "file", data, fileName })}
 *   />
 *
 * Options state lives in the calling component (closures over its useState);
 * `options` and `run` both receive the loaded document context.
 *
 * With `batch`, picking several PDFs at once switches to batch mode
 * (BatchRunner): the same options once, `run` once per file, a ZIP at the
 * end. Picking one file is the flow above, unchanged. See the README for
 * when a tool may opt in.
 */

export interface LoadedPdf {
  file: File;
  bytes: Uint8Array;
  pageCount: number;
  /** True when the file declares encryption. */
  encrypted: boolean;
  /** pdf.js document, only when `preview` is on (null while it opens). Always null inside a batch run. */
  pdfjs: PDFDocumentProxy | null;
  /**
   * Set only in batch mode (several files, one set of options). In `options`
   * and `validate` the document is then just a stand-in for all of them — the
   * first file that opened — so don't present its page count or contents as
   * facts about "the" file, and don't block on them. In `run` it is that
   * file's own context; `index` is its 0-based place among `total` files.
   */
  batch?: { index: number; total: number };
}

export interface BatchConfig {
  /**
   * Checked against each file when its turn comes, with that file's own page
   * count and size. Return a reason to fail just that file (shown verbatim)
   * — for settings that may not fit every document, such as a page range.
   */
  validateFile?: (doc: LoadedPdf) => string | null;
  /** Name of the "download all" archive. Default "processed-pdfs.zip". */
  zipName?: string;
}

export interface RunContext extends LoadedPdf {
  onProgress: (current: number, total: number) => void;
  signal: AbortSignal;
}

export interface SimplePdfToolProps {
  actionLabel: string;
  processingMessage?: string;
  uploadTitle?: string;
  /** Render tool options once a file is loaded. */
  options?: (doc: LoadedPdf) => React.ReactNode;
  run: (ctx: RunContext) => Promise<ToolOutput>;
  /** Return a reason to disable the action button (e.g. "Enter a password"). */
  validate?: (doc: LoadedPdf) => string | null;
  /** Open the file with pdf.js too (for page previews / placement). */
  preview?: boolean;
  /** Allow password-protected files (security tools). Otherwise they're refused with a pointer to the unlock tool. */
  acceptEncrypted?: boolean;
  /** Shown under the drop zone before a file is picked. */
  intro?: React.ReactNode;
  /** Called on "start over" so the tool can reset its own option state. */
  onReset?: () => void;
  /**
   * Opt in to batch mode: several PDFs, the same settings, one output each.
   * Only for tools whose `run` returns one file per input (`kind: "file"`, or
   * a `report` with a `download`) and whose settings mean the same thing for
   * any document. Off by default.
   */
  batch?: boolean | BatchConfig;
}

export function SimplePdfTool({
  actionLabel,
  processingMessage: processingMessageProp,
  uploadTitle: uploadTitleProp,
  options,
  run,
  validate,
  preview = false,
  acceptEncrypted = false,
  intro,
  onReset,
  batch = false,
}: SimplePdfToolProps) {
  const t = useT();
  const processingMessage = processingMessageProp ? t(processingMessageProp) : t("Processing…");
  const uploadTitle = uploadTitleProp ? t(uploadTitleProp) : t("Select a PDF file");
  const batchConfig: BatchConfig | null = batch === true ? {} : batch || null;
  /** Non-null while in batch mode: the files (and any note about the drop) it started with. */
  const [batchStart, setBatchStart] = useState<{ files: File[]; notice: string | null } | null>(null);
  /** Batch-enabled tools only: what a drop left out when one PDF was still accepted. */
  const [skipped, setSkipped] = useState<string | null>(null);
  const [loaded, setLoaded] = useState<Omit<LoadedPdf, "pdfjs"> | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [phase, setPhase] = useState<"idle" | "processing" | "done" | "error">("idle");
  const [output, setOutput] = useState<ToolOutput | null>(null);
  const [runError, setRunError] = useState<string | null>(null);
  const [progress, setProgress] = useState<{ current: number; total: number } | undefined>();
  const abortRef = useRef<AbortController | null>(null);

  const { doc: pdfjs } = usePdfJsDocument(preview && loaded && !loaded.encrypted ? loaded.bytes : null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const loadFile = useCallback(
    async (file: File) => {
      setLoadError(null);
      setRunError(null);
      setPhase("idle");
      setOutput(null);
      const tooBig = oversizeReason(file, t);
      if (tooBig) {
        setLoadError(tooBig);
        return;
      }
      setLoading(true);
      try {
        const { bytes, pageCount, encrypted } = await readPdfForTool(file, acceptEncrypted);
        // A replaced file must not inherit the previous file's options
        // (selected pages, crop rect, field names…).
        onReset?.();
        setLoaded({ file, bytes, pageCount, encrypted });
      } catch (err) {
        setLoaded(null);
        setLoadError(err instanceof Error ? t(err.message) : t("Could not open this file."));
      } finally {
        setLoading(false);
      }
    },
    [acceptEncrypted, onReset, t]
  );

  const startOver = () => {
    abortRef.current?.abort();
    setLoaded(null);
    setOutput(null);
    setRunError(null);
    setLoadError(null);
    setSkipped(null);
    setPhase("idle");
    onReset?.();
  };

  if (batchConfig && batchStart) {
    return (
      <BatchRunner
        initialFiles={batchStart.files}
        initialNotice={batchStart.notice}
        actionLabel={actionLabel}
        processingMessage={processingMessage}
        options={options}
        validate={validate}
        validateFile={batchConfig.validateFile}
        run={run}
        preview={preview}
        acceptEncrypted={acceptEncrypted}
        zipName={batchConfig.zipName ?? "processed-pdfs.zip"}
        onExit={() => {
          setBatchStart(null);
          startOver();
        }}
        onSingle={(file) => {
          setBatchStart(null);
          void loadFile(file);
        }}
      />
    );
  }

  const doc: LoadedPdf | null = loaded ? { ...loaded, pdfjs } : null;
  const blocked = doc && validate ? validate(doc) : null;

  const execute = async () => {
    if (!doc || blocked) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setPhase("processing");
    setRunError(null);
    setProgress(undefined);
    try {
      const out = await run({
        ...doc,
        signal: controller.signal,
        onProgress: (current, total) => setProgress({ current, total }),
      });
      if (controller.signal.aborted) return;
      setOutput(out);
      setPhase("done");
    } catch (err) {
      if (controller.signal.aborted) return;
      // Expected, user-fixable failures aren't bugs; only log the rest.
      if (!(err instanceof UserFacingError)) console.error(err);
      setRunError(
        err instanceof UserFacingError
          ? t(err.message)
          : t("Something went wrong: {message}", { message: err instanceof Error ? err.message : String(err) })
      );
      setPhase("error");
    }
  };

  if (phase === "processing") {
    return (
      <ToolProcessingState
        message={processingMessage}
        progress={progress}
        onCancel={() => {
          abortRef.current?.abort();
          setPhase("idle");
        }}
      />
    );
  }

  if (phase === "done" && output) {
    return (
      <ToolResultView
        output={output}
        onStartOver={startOver}
      />
    );
  }

  return (
    <div className="w-full min-w-0 max-w-3xl mx-auto space-y-5">
      {!doc ? (
        <>
          {batchConfig ? (
            <FileDropZone
              accept="application/pdf,.pdf"
              multiple
              directories
              title={loading ? t("Opening…") : uploadTitle}
              subtitle={t("Drop one PDF — or several, or a folder, to give them all the same settings")}
              formatsLabel={t("PDF · Processed locally in your browser")}
              disabled={loading}
              onFiles={(files, info) => {
                const note = describeSkipped(
                  info.rejected.map((f) => f.name),
                  info.emptyFolders,
                  0,
                  undefined,
                  t
                );
                if (files.length > 1) {
                  setLoadError(null);
                  setSkipped(null);
                  // Same as a newly loaded file: don't inherit earlier options.
                  onReset?.();
                  setBatchStart({ files, notice: note });
                } else {
                  setSkipped(note);
                  void loadFile(files[0]);
                }
              }}
              onRejected={(files, emptyFolders) =>
                setLoadError(
                  describeSkipped(
                    files.map((f) => f.name),
                    emptyFolders,
                    0,
                    undefined,
                    t
                  )
                )
              }
            />
          ) : (
            <FileDropZone
              accept="application/pdf,.pdf"
              title={loading ? t("Opening…") : uploadTitle}
              formatsLabel={t("PDF · Processed locally in your browser")}
              disabled={loading}
              onFiles={([f]) => void loadFile(f)}
              onRejected={([f]) => setLoadError(t('"{name}" isn\'t a PDF.', { name: f.name }))}
            />
          )}
          {loadError && <Notice tone="error">{loadError}</Notice>}
          {skipped && !loadError && <Notice tone="warning">{skipped}</Notice>}
          {intro}
        </>
      ) : (
        <>
          <PdfDocumentHeader
            filename={doc.file.name}
            fileSize={doc.file.size}
            pageCount={doc.pageCount}
            onReplace={(f) => {
              setSkipped(null);
              void loadFile(f);
            }}
            onRemove={startOver}
          />
          {doc.encrypted && (
            <div className="flex items-center gap-2 text-xs text-ink-soft">
              <Lock size={13} /> {t("This PDF is password-protected.")}
            </div>
          )}
          {loadError && <Notice tone="error">{loadError}</Notice>}
          {skipped && <Notice tone="warning">{skipped}</Notice>}
          {options?.(doc)}
          <PrimaryButton onClick={() => void execute()} disabled={!!blocked}>
            {t(actionLabel)}
          </PrimaryButton>
          {blocked && <p className="text-[11px] text-ink-muted text-center -mt-2">{t(blocked)}</p>}
          {phase === "error" && runError && <Notice tone="error">{runError}</Notice>}
        </>
      )}
    </div>
  );
}
