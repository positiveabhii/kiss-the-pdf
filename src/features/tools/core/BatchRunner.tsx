"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";
import { AlertCircle, Ban, Check, Clock, Download, FileText, Loader2, RotateCcw, ShieldCheck, Trash2, X } from "lucide-react";

import { downloadBlob } from "@/features/pdf/utils/download-utils";
import { formatFileSize } from "@/features/pdf/utils/format-file-size";
import { createZipFromFiles } from "@/features/pdf/utils/zip-utils";

import {
  batchReducer,
  batchResultFrom,
  countByStatus,
  dedupeFileNames,
  describeSkipped,
  initialBatchState,
  overallProgress,
  queuedIds,
  takeWithinLimit,
  type BatchItem,
} from "./batch";
import { FileDropZone } from "./FileDropZone";
import { openPdfFile, type OpenedPdf } from "./open-pdf";
import { UserFacingError } from "./pdf-io";
import { usePdfJsDocument } from "./pdfjs";
import type { LoadedPdf, RunContext } from "./SimplePdfTool";
import { mimeFor, type ToolOutput } from "./ToolResult";
import { Notice, PrimaryButton, SecondaryButton } from "./ui";
import { rich } from "@/i18n/rich";

/**
 * Batch mode for SimplePdfTool: several PDFs, one set of options, the tool's
 * `run` called once per file, results downloadable one by one or as a ZIP.
 * SimplePdfTool renders this instead of its single-file flow when more than
 * one file is picked and the tool passed `batch`.
 *
 * Options are rendered against a *representative* document: the first file in
 * the list that opens. `run` (and `validateFile`) get each file's own context
 * when its turn comes, with `pdfjs: null` — nothing is rendered in a batch.
 *
 * The pure parts (queue transitions, progress, ZIP names) are in batch.ts.
 */

/**
 * All that is kept of a finished file. The output is held as a Blob so the
 * browser, not the JS heap, owns the bytes (and may page them to disk).
 */
interface BatchOutput {
  blob: Blob;
  fileName: string;
  /** The tool's own one-line account of what it did. */
  note?: string;
}

type Item = BatchItem<File, BatchOutput>;

export interface BatchRunnerProps {
  initialFiles: File[];
  /** Something to say about the drop that started the batch (non-PDFs left out…). */
  initialNotice?: string | null;
  actionLabel: string;
  processingMessage: string;
  options?: (doc: LoadedPdf) => React.ReactNode;
  validate?: (doc: LoadedPdf) => string | null;
  /** Per-file check with that file's own context; a reason fails only that file. */
  validateFile?: (doc: LoadedPdf) => string | null;
  run: (ctx: RunContext) => Promise<ToolOutput>;
  preview: boolean;
  acceptEncrypted: boolean;
  zipName: string;
  /** Leave batch mode with nothing selected. */
  onExit: () => void;
  /** The list shrank to one file: hand it to the ordinary single-file flow. */
  onSingle: (file: File) => void;
}

function reasonFor(err: unknown, t: Translate): string {
  if (err instanceof UserFacingError) return t(err.message);
  // Expected, user-fixable failures aren't bugs; only log the rest.
  console.error(err);
  return t("Something went wrong: {message}", { message: err instanceof Error ? err.message : String(err) });
}

function saveBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 100);
}

/** Lets React paint the new status before the next file starts hogging the thread. */
function pause(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

export function BatchRunner({
  initialFiles,
  initialNotice = null,
  actionLabel,
  processingMessage,
  options,
  validate,
  validateFile,
  run,
  preview,
  acceptEncrypted,
  zipName,
  onExit,
  onSingle,
}: BatchRunnerProps) {
  const t = useT();
  const [state, dispatch] = useReducer(batchReducer<File, BatchOutput>, initialFiles, (files) =>
    initialBatchState<File, BatchOutput>(files)
  );
  const [notice, setNotice] = useState<string | null>(() => {
    const overflow = describeSkipped([], [], takeWithinLimit(0, initialFiles).overflow, undefined, t);
    return [initialNotice, overflow].filter(Boolean).join(" ") || null;
  });
  const [rep, setRep] = useState<(OpenedPdf & { id: number; file: File }) | null>(null);
  const [zipping, setZipping] = useState(false);
  const [zipError, setZipError] = useState<string | null>(null);

  /** Hard stop: unmount or leaving batch mode. The file in flight is abandoned. */
  const abortRef = useRef<AbortController | null>(null);
  /** Soft stop: Cancel. The file in flight finishes; nothing new starts. */
  const stopRef = useRef(false);
  const aliveRef = useRef(true);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

  const { phase, items } = state;
  const counts = countByStatus(items);

  // The representative: the first file that opens. Files tried on the way that
  // can't be opened are marked failed right here and skipped by the run, so
  // only one file's bytes are ever held while settings are chosen.
  const activeRep =
    phase === "setup" && rep && items.some((i) => i.id === rep.id && i.status === "queued") ? rep : null;
  const candidate = phase === "setup" && !activeRep ? items.find((i) => i.status === "queued") : undefined;
  const candidateId = candidate?.id;
  const candidateFile = candidate?.input;

  useEffect(() => {
    if (candidateId === undefined || !candidateFile) return;
    let cancelled = false;
    openPdfFile(candidateFile, acceptEncrypted).then(
      (opened) => {
        if (!cancelled) setRep({ ...opened, id: candidateId, file: candidateFile });
      },
      (err: unknown) => {
        if (!cancelled) dispatch({ type: "fail", id: candidateId, reason: reasonFor(err, t) });
      }
    );
    return () => {
      cancelled = true;
    };
  }, [candidateId, candidateFile, acceptEncrypted, t]);

  const { doc: pdfjs } = usePdfJsDocument(preview && activeRep && !activeRep.encrypted ? activeRep.bytes : null);

  const repDoc: LoadedPdf | null = activeRep
    ? {
        file: activeRep.file,
        bytes: activeRep.bytes,
        pageCount: activeRep.pageCount,
        encrypted: activeRep.encrypted,
        pdfjs,
        batch: { index: 0, total: counts.queued },
      }
    : null;
  const blocked = repDoc && validate ? validate(repDoc) : null;

  /**
   * One file, start to finish.
   *
   * MEMORY: the file's bytes are read here, when its turn comes, and they —
   * along with whatever the tool builds from them (pdf-lib document, canvases,
   * the output Uint8Array) — are only reachable from this call. What survives
   * it is the returned Blob of output bytes, which has to be kept or there
   * would be nothing to download. So at any moment the batch holds: the
   * outputs so far (as Blobs) plus the working set of one file.
   */
  const processFile = async (
    file: File,
    id: number,
    index: number,
    total: number,
    signal: AbortSignal
  ): Promise<BatchOutput> => {
    const opened = await openPdfFile(file, acceptEncrypted);
    const doc: LoadedPdf = { file, ...opened, pdfjs: null, batch: { index, total } };
    const refusal = validateFile?.(doc);
    if (refusal) throw new UserFacingError(refusal);
    const output = await run({
      ...doc,
      signal,
      onProgress: (current, totalSteps) => dispatch({ type: "progress", id, current, total: totalSteps }),
    });
    const result = batchResultFrom(output);
    if (!result.ok) throw new UserFacingError(result.reason);
    return {
      blob: new Blob([result.data as unknown as BlobPart], { type: mimeFor(result.fileName, result.mimeType) }),
      fileName: result.fileName,
      note: result.note,
    };
  };

  const start = async () => {
    if (phase !== "setup" || !activeRep || blocked) return;
    const ids = queuedIds(items);
    if (ids.length === 0) return;
    const fileById = new Map(items.map((i) => [i.id, i.input]));

    const controller = new AbortController();
    abortRef.current = controller;
    stopRef.current = false;
    // The representative's bytes aren't needed any more; its file is re-read
    // when its turn comes like every other.
    setRep(null);
    setNotice(null);
    dispatch({ type: "start" });

    for (let index = 0; index < ids.length; index++) {
      if (controller.signal.aborted) return;
      if (stopRef.current) break;
      const id = ids[index];
      const file = fileById.get(id);
      if (!file) continue;
      dispatch({ type: "begin", id });
      await pause();
      try {
        const output = await processFile(file, id, index, ids.length, controller.signal);
        if (controller.signal.aborted) return;
        dispatch({ type: "succeed", id, output });
      } catch (err) {
        if (controller.signal.aborted) return;
        // One bad file must not take the rest down with it.
        dispatch({ type: "fail", id, reason: reasonFor(err, t) });
      }
      await pause();
    }
    if (!controller.signal.aborted) dispatch({ type: "finish" });
  };

  const cancel = () => {
    stopRef.current = true;
    dispatch({ type: "requestStop" });
  };

  const exit = () => {
    abortRef.current?.abort();
    onExit();
  };

  const remove = (id: number) => {
    const rest = items.filter((i) => i.id !== id);
    if (rest.length === 0) return exit();
    if (rest.length === 1 && rest[0].status === "queued") return onSingle(rest[0].input);
    if (rep?.id === id) setRep(null);
    dispatch({ type: "remove", id });
  };

  const addFiles = (files: File[], rejected: File[], emptyFolders: string[]) => {
    const { accepted, overflow } = takeWithinLimit(items.length, files);
    if (accepted.length) dispatch({ type: "add", inputs: accepted });
    setNotice(
      describeSkipped(
        rejected.map((f) => f.name),
        emptyFolders,
        overflow,
        undefined,
        t
      )
    );
  };

  const finished = items.filter((i): i is Item & { output: BatchOutput } => i.status === "done" && !!i.output);

  const downloadAll = async () => {
    setZipping(true);
    setZipError(null);
    try {
      const names = dedupeFileNames(finished.map((i) => i.output.fileName));
      const entries: { filename: string; data: Uint8Array }[] = [];
      for (let i = 0; i < finished.length; i++) {
        entries.push({ filename: names[i], data: new Uint8Array(await finished[i].output.blob.arrayBuffer()) });
      }
      const zip = await createZipFromFiles(entries);
      if (aliveRef.current) downloadBlob(zip, zipName, "application/zip");
    } catch (err) {
      console.error(err);
      if (aliveRef.current) {
        setZipError(
          t("The ZIP couldn't be built — the browser may have run out of memory. Download the files one by one instead.")
        );
      }
    } finally {
      if (aliveRef.current) setZipping(false);
    }
  };

  const list = (
    <ul
      className="max-h-80 w-full divide-y-2 divide-ink/10 overflow-y-auto rounded-xl border-2 border-ink bg-white text-left shadow-chunky-sm"
      aria-label={t("Files in this batch")}
    >
      {items.map((item) => (
        <FileRow
          key={item.id}
          item={item}
          setup={phase === "setup"}
          onRemove={() => remove(item.id)}
          onDownload={() => item.output && saveBlob(item.output.blob, item.output.fileName)}
        />
      ))}
    </ul>
  );

  if (phase === "running") {
    const overall = overallProgress(items);
    const position = Math.min(overall.total, overall.settled + (counts.working ? 1 : 0));
    return (
      <div className="mx-auto w-full min-w-0 max-w-3xl space-y-5">
        <div className="flex flex-col items-center px-4 pt-6 text-center" aria-live="polite">
          <span className="kp-tile mb-4 h-14 w-14 rounded-2xl bg-lilac shadow-chunky">
            <Loader2 className="h-7 w-7 animate-spin" aria-hidden="true" />
          </span>
          <p className="font-display text-lg font-extrabold tracking-tight text-ink">{t(processingMessage)}</p>
          <p className="mt-1.5 font-mono text-xs font-semibold text-ink-soft">
            {t("File {position} of {total}", { position, total: overall.total })}
            {counts.failed ? ` · ${t("{count} failed", { count: counts.failed })}` : ""}
          </p>
          <div
            className="mt-3 h-3 w-full max-w-sm overflow-hidden rounded-full border-2 border-ink bg-white"
            role="progressbar"
            aria-label={t("Batch progress")}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={overall.percent}
          >
            <div className="h-full bg-violet transition-[width] duration-300" style={{ width: `${overall.percent}%` }} />
          </div>
          <button
            type="button"
            onClick={cancel}
            disabled={state.stopRequested}
            className="kp-btn-secondary mt-5 !px-4 !py-2 text-xs disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={13} aria-hidden="true" />
            {state.stopRequested ? t("Stopping after this file…") : t("Cancel")}
          </button>
          {!state.stopRequested && (
            <p className="mt-2 text-[11px] text-ink-muted">
              {t("Cancel stops after the current file. Files already done stay downloadable.")}
            </p>
          )}
        </div>
        {list}
      </div>
    );
  }

  if (phase === "finished") {
    const title =
      counts.done === counts.total
        ? t("All {count} files done", { count: counts.total })
        : counts.done === 0
          ? t("No file could be processed")
          : t("{done} of {total} files done", { done: counts.done, total: counts.total });
    const totalBytes = finished.reduce((sum, i) => sum + i.output.blob.size, 0);
    const pill = [
      counts.done ? t("{size} ready", { size: formatFileSize(totalBytes) }) : null,
      counts.failed ? t("{count} failed", { count: counts.failed }) : null,
      counts.cancelled ? t("{count} cancelled", { count: counts.cancelled }) : null,
    ]
      .filter(Boolean)
      .join(" · ");
    return (
      <div className="mx-auto w-full min-w-0 max-w-3xl space-y-5">
        <div className="flex flex-col items-center px-4 pt-6 text-center">
          <span className={`kp-tile mb-4 h-14 w-14 -rotate-3 rounded-2xl shadow-chunky ${counts.done ? "bg-mint" : "bg-coral-soft"}`}>
            {counts.done ? (
              <Check className="h-7 w-7" strokeWidth={3} aria-hidden="true" />
            ) : (
              <AlertCircle className="h-7 w-7" aria-hidden="true" />
            )}
          </span>
          <h3 className="font-display text-2xl font-extrabold tracking-tight text-ink">{title}</h3>
          <p className="mt-2 inline-flex flex-wrap items-center justify-center gap-1 rounded-full border-2 border-ink bg-butter-soft px-3 py-1 font-mono text-xs font-semibold text-ink">
            {pill}
          </p>
          <div className="mt-5 flex w-full flex-wrap items-center justify-center gap-3">
            {finished.length > 1 && (
              <button type="button" onClick={() => void downloadAll()} disabled={zipping} className="kp-btn-primary disabled:opacity-60">
                <Download size={16} aria-hidden="true" />
                <span>{zipping ? t("Preparing ZIP…") : t("Download all {count} (ZIP)", { count: finished.length })}</span>
              </button>
            )}
            {finished.length === 1 && (
              <button
                type="button"
                onClick={() => saveBlob(finished[0].output.blob, finished[0].output.fileName)}
                className="kp-btn-primary"
              >
                <Download size={16} aria-hidden="true" />
                <span>{t("Download {format}", { format: finished[0].output.fileName.split(".").pop()?.toUpperCase() ?? "file" })}</span>
              </button>
            )}
            <button type="button" onClick={exit} className="kp-btn-secondary">
              <RotateCcw size={14} aria-hidden="true" />
              <span>{t("Process more files")}</span>
            </button>
          </div>
        </div>
        {zipError && <Notice tone="error">{zipError}</Notice>}
        {counts.cancelled > 0 && (
          <Notice tone="warning">
            {counts.cancelled === 1
              ? t("You cancelled the batch, so 1 file was not processed.")
              : t("You cancelled the batch, so {count} files were not processed.", { count: counts.cancelled })}
          </Notice>
        )}
        {list}
        <p className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-ink-muted">
          <ShieldCheck size={13} aria-hidden="true" /> {t("Created on your device · nothing was uploaded")}
        </p>
      </div>
    );
  }

  // setup
  const full = takeWithinLimit(items.length, [null]).overflow > 0;
  return (
    <div className="mx-auto w-full min-w-0 max-w-3xl space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">
          {items.length === 1 ? t("1 PDF selected") : t("{count} PDFs selected", { count: items.length })}
        </h3>
        <SecondaryButton onClick={exit}>
          <Trash2 size={13} aria-hidden="true" /> {t("Remove all")}
        </SecondaryButton>
      </div>
      {list}
      {!full && (
        <FileDropZone
          compact
          multiple
          directories
          accept="application/pdf,.pdf"
          title={t("Add more PDFs")}
          onFiles={(files, info) => addFiles(files, info.rejected, info.emptyFolders)}
          onRejected={(files, emptyFolders) => addFiles([], files, emptyFolders)}
        />
      )}
      {notice && <Notice tone="warning">{notice}</Notice>}

      {repDoc ? (
        <>
          {options && (
            <Notice>
              {rich(
                t("These settings are applied to every file. Anything below that describes the document itself — page count, previews — is from <b>{name}</b>.", { name: repDoc.file.name }),
                { b: (c) => <strong className="break-all">{c}</strong> }
              )}
            </Notice>
          )}
          {options?.(repDoc)}
          <PrimaryButton onClick={() => void start()} disabled={!!blocked}>
            {t(actionLabel)} · {counts.queued === 1 ? t("1 file") : t("{count} files", { count: counts.queued })}
          </PrimaryButton>
          {blocked && <p className="-mt-2 text-center text-[11px] text-ink-muted">{t(blocked)}</p>}
          {counts.failed > 0 && (
            <p className="-mt-2 text-center text-[11px] text-ink-muted">
              {counts.failed === 1
                ? t("1 file above can't be opened and will be skipped.")
                : t("{count} files above can't be opened and will be skipped.", { count: counts.failed })}
            </p>
          )}
        </>
      ) : candidate ? (
        <div className="flex items-center justify-center gap-2 py-4 text-xs text-ink-soft" aria-live="polite">
          <Loader2 size={14} className="animate-spin" aria-hidden="true" /> {t("Opening {name}…", { name: candidate.input.name })}
        </div>
      ) : (
        <Notice tone="error">{t("None of these files can be processed. Remove them, or add other PDFs.")}</Notice>
      )}
    </div>
  );
}

function FileRow({
  item,
  setup,
  onRemove,
  onDownload,
}: {
  item: Item;
  setup: boolean;
  onRemove: () => void;
  onDownload: () => void;
}) {
  const name = item.input.name;
  const t = useT();
  let icon: React.ReactNode;
  let detail: React.ReactNode;

  switch (item.status) {
    case "queued":
      icon = setup ? (
        <FileText size={14} className="text-ink-muted" aria-hidden="true" />
      ) : (
        <Clock size={14} className="text-ink-muted" aria-hidden="true" />
      );
      detail = setup ? formatFileSize(item.input.size) : t("Queued");
      break;
    case "working":
      icon = <Loader2 size={14} className="animate-spin text-violet" aria-hidden="true" />;
      detail =
        item.progress && item.progress.total > 0
          ? t("Working… {current} of {total}", { current: item.progress.current, total: item.progress.total })
          : t("Working…");
      break;
    case "done":
      icon = <Check size={14} strokeWidth={3} className="text-ink" aria-hidden="true" />;
      detail = (
        <>
          {item.output ? `${item.output.fileName} · ${formatFileSize(item.output.blob.size)}` : t("Done")}
          {item.output?.note && <span className="text-ink-muted"> — {item.output.note}</span>}
        </>
      );
      break;
    case "failed":
      icon = <AlertCircle size={14} className="text-ink" aria-hidden="true" />;
      detail = <span className="text-ink">{setup ? t("Can't be opened: {reason}", { reason: item.reason ?? "" }) : t("Failed: {reason}", { reason: item.reason ?? "" })}</span>;
      break;
    case "cancelled":
      icon = <Ban size={14} className="text-ink-muted" aria-hidden="true" />;
      detail = t("Cancelled — not processed");
      break;
  }

  const tint = item.status === "done" ? "bg-mint-soft" : item.status === "failed" ? "bg-coral-soft" : "";

  return (
    <li className={`flex items-start gap-2.5 px-3 py-2 ${tint}`}>
      <span className="mt-0.5 shrink-0">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-semibold text-ink" title={name}>
          {name}
        </p>
        <p className="mt-0.5 break-words text-[11px] text-ink-soft">{detail}</p>
      </div>
      {setup && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={t("Remove {name}", { name })}
          className="shrink-0 rounded-md border-2 border-transparent p-1 text-ink hover:border-ink hover:bg-butter focus:outline-none focus-visible:border-ink"
        >
          <X size={14} aria-hidden="true" />
        </button>
      )}
      {item.status === "done" && item.output && (
        <button
          type="button"
          onClick={onDownload}
          aria-label={t("Download {name}", { name: item.output.fileName })}
          className="shrink-0 rounded-md border-2 border-transparent p-1 text-ink hover:border-ink hover:bg-butter focus:outline-none focus-visible:border-ink"
        >
          <Download size={14} aria-hidden="true" />
        </button>
      )}
    </li>
  );
}
