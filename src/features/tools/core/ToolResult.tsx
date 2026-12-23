"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "@/i18n/link";
import { usePagePath, useT } from "@/i18n/client";
import { ArrowRight, Download, ExternalLink, FileText } from "lucide-react";

import { useToolIndex } from "@/components/tool-index-provider";
import { setPendingFiles } from "@/lib/file-handoff";
import { nextStepsFor, resolveToolId } from "./next-steps";

import { downloadBlob } from "@/features/pdf/utils/download-utils";
import { formatFileSize } from "@/features/pdf/utils/format-file-size";
import { createZipFromFiles } from "@/features/pdf/utils/zip-utils";
import { ToolSuccessState } from "@/features/pdf/components/shared/ToolSuccessState";

/**
 * What a tool produces. Every tool — simple or custom — ends in one of these
 * and renders it with <ToolResultView>, so results look and behave the same
 * everywhere (download, PDF preview, zip for many files, start over).
 */
export type ToolOutput =
  | {
      kind: "file";
      data: Uint8Array;
      fileName: string;
      /** Defaults from the extension (pdf/png/jpg/webp/tiff/zip/json/txt/csv/html). */
      mimeType?: string;
      title?: string;
      summary?: string;
    }
  | {
      kind: "files";
      files: { fileName: string; data: Uint8Array; mimeType?: string }[];
      /** Name of the combined download, e.g. "report-pages.zip". */
      zipName: string;
      title?: string;
      summary?: string;
    }
  | {
      /** Information rather than a new file (links found, metadata…). */
      kind: "report";
      title: string;
      summary?: string;
      content: React.ReactNode;
      download?: { data: Uint8Array; fileName: string; mimeType?: string; label?: string };
    };

const MIME_BY_EXT: Record<string, string> = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  tif: "image/tiff",
  tiff: "image/tiff",
  gif: "image/gif",
  svg: "image/svg+xml",
  zip: "application/zip",
  json: "application/json",
  txt: "text/plain",
  csv: "text/csv",
  html: "text/html",
};

export function mimeFor(fileName: string, explicit?: string): string {
  if (explicit) return explicit;
  const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
  return MIME_BY_EXT[ext] ?? "application/octet-stream";
}

function isPdfName(name: string) {
  return /\.pdf$/i.test(name);
}

/** Opens a PDF result in a new tab with the browser's own viewer. */
function PreviewLink({ data, fileName }: { data: Uint8Array; fileName: string }) {
  const t = useT();
  const url = useMemo(
    () => URL.createObjectURL(new Blob([data as unknown as BlobPart], { type: "application/pdf" })),
    [data]
  );
  useEffect(() => () => URL.revokeObjectURL(url), [url]);
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet underline-offset-2 hover:underline"
    >
      <ExternalLink size={13} /> {t("Preview {name} in a new tab", { name: fileName })}
    </a>
  );
}

type ResultFile = { fileName: string; data: Uint8Array; mimeType?: string };

/**
 * "Continue with": links to the tools that usually come next. When the next
 * tool accepts the result, clicking hands the file over in memory (nothing is
 * uploaded) and that tool opens with it already loaded.
 */
function ContinueWith({ files }: { files: ResultFile[] }) {
  const pathname = usePagePath();
  const { tools } = useToolIndex();
  const t = useT();
  const steps = useMemo(() => {
    // Name and type are all the matching needs; the bytes are only copied on click.
    const probes = files.map((f) => new File([], f.fileName, { type: mimeFor(f.fileName, f.mimeType) }));
    const currentId = resolveToolId(pathname ?? "", tools);
    return nextStepsFor(currentId, probes)
      .map((step) => ({ ...step, tool: tools.find((x) => x.id === step.id) }))
      .filter((step) => !!step.tool);
  }, [files, pathname, tools]);

  if (!steps.length) return null;
  const many = files.length > 1;

  return (
    <nav aria-labelledby="continue-with-heading" className="mx-auto w-full max-w-lg px-4 pb-8 text-center">
      <p id="continue-with-heading" className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted">
        {t("Continue with")}
      </p>
      <ul className="mt-3 flex flex-wrap justify-center gap-2">
        {steps.map(({ id, handoff, tool }) => (
          <li key={id}>
            <Link
              href={tool!.href}
              onClick={() => {
                setPendingFiles(
                  handoff
                    ? files.map((f) => new File([f.data as unknown as BlobPart], f.fileName, { type: mimeFor(f.fileName, f.mimeType) }))
                    : []
                );
              }}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-white px-3 py-1.5 text-sm font-bold text-ink shadow-chunky-sm transition-transform hover:-translate-y-px focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-lilac"
            >
              {tool!.name}
              {handoff && <span className="sr-only">{many ? ` ${t("(opens with your files)")}` : ` ${t("(opens with your file)")}`}</span>}
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      {steps.every((s) => s.handoff) && (
        <p className="mt-2 text-[11px] font-semibold text-ink-muted" aria-hidden="true">
          {many ? t("Each opens with your files already loaded, still on this device.") : t("Each opens with this file already loaded, still on this device.")}
        </p>
      )}
    </nav>
  );
}

export function ToolResultView({
  output,
  onStartOver,
  startOverLabel: startOverLabelProp,
}: {
  output: ToolOutput;
  onStartOver: () => void;
  /** Defaults to "Process another file" in the page's language. */
  startOverLabel?: string;
}) {
  const [zipping, setZipping] = useState(false);
  const t = useT();
  const startOverLabel = startOverLabelProp ? t(startOverLabelProp) : t("Process another file");

  if (output.kind === "file") {
    const extension = output.fileName.split(".").pop()?.toUpperCase();
    return (
      <>
      <ToolSuccessState
        title={output.title ?? "Done!"}
        description={
          output.summary ?? `${output.fileName} · ${formatFileSize(output.data.byteLength)}`
        }
        primaryAction={{
          label: extension ? t("Download {format}", { format: extension }) : t("Download file"),
          onClick: () =>
            downloadBlob(output.data, output.fileName, mimeFor(output.fileName, output.mimeType)),
        }}
        secondaryAction={{ label: startOverLabel, onClick: onStartOver }}
      >
        {isPdfName(output.fileName) && <PreviewLink data={output.data} fileName={output.fileName} />}
      </ToolSuccessState>
      <ContinueWith files={[output]} />
      </>
    );
  }

  if (output.kind === "files") {
    const total = output.files.reduce((s, f) => s + f.data.byteLength, 0);
    const downloadZip = async () => {
      setZipping(true);
      try {
        const zip = await createZipFromFiles(
          output.files.map((f) => ({ filename: f.fileName, data: f.data }))
        );
        downloadBlob(zip, output.zipName, "application/zip");
      } finally {
        setZipping(false);
      }
    };
    return (
      <>
      <ToolSuccessState
        title={output.title ?? "Done!"}
        description={
          output.summary ??
          (output.files.length === 1 ? t("1 file · {size}", { size: formatFileSize(total) }) : t("{count} files · {size}", { count: output.files.length, size: formatFileSize(total) }))
        }
        primaryAction={{
          label: zipping ? t("Preparing ZIP…") : t("Download all (ZIP)"),
          onClick: () => void downloadZip(),
        }}
        secondaryAction={{ label: startOverLabel, onClick: onStartOver }}
      >
        <ul className="max-h-64 w-full divide-y-2 divide-ink/10 overflow-y-auto rounded-xl border-2 border-ink bg-white text-left shadow-chunky-sm">
          {output.files.map((f) => (
            <li key={f.fileName} className="flex items-center gap-2 px-3 py-2">
              <FileText size={14} className="shrink-0 text-ink-muted" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate text-xs font-medium text-ink" title={f.fileName}>
                {f.fileName}
              </span>
              <span className="font-mono text-[10px] text-ink-muted">
                {formatFileSize(f.data.byteLength)}
              </span>
              <button
                type="button"
                onClick={() => downloadBlob(f.data, f.fileName, mimeFor(f.fileName, f.mimeType))}
                aria-label={t("Download {name}", { name: f.fileName })}
                className="rounded-md border-2 border-transparent p-1 text-ink hover:border-ink hover:bg-butter"
              >
                <Download size={14} />
              </button>
            </li>
          ))}
        </ul>
      </ToolSuccessState>
      <ContinueWith files={output.files} />
      </>
    );
  }

  // report
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-extrabold tracking-tight text-ink">{t(output.title)}</h3>
          {output.summary && <p className="mt-0.5 text-xs text-ink-soft">{t(output.summary)}</p>}
        </div>
        <div className="flex gap-2">
          {output.download && (
            <button
              type="button"
              onClick={() =>
                downloadBlob(
                  output.download!.data,
                  output.download!.fileName,
                  mimeFor(output.download!.fileName, output.download!.mimeType)
                )
              }
              className="kp-btn-primary !px-4 !py-2 text-xs"
            >
              <Download size={13} /> {output.download.label ? t(output.download.label) : t("Download")}
            </button>
          )}
          <button
            type="button"
            onClick={onStartOver}
            className="kp-btn-secondary !px-4 !py-2 text-xs"
          >
            {startOverLabel}
          </button>
        </div>
      </div>
      <div>{output.content}</div>
      {output.download && <ContinueWith files={[output.download]} />}
    </div>
  );
}
