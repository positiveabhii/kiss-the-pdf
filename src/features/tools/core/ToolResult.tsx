"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, ExternalLink, FileText } from "lucide-react";

import { downloadBlob } from "@/features/pdf/utils/download-utils";
import { formatFileSize } from "@/features/pdf/utils/format-file-size";
import { createZipFromFiles } from "@/features/pdf/utils/zip-utils";
import { ToolSuccessState } from "@/features/pdf/components/shared/ToolSuccessState";
import { useI18n } from "@/i18n/client";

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
  const url = useMemo(
    () => URL.createObjectURL(new Blob([data as unknown as BlobPart], { type: "application/pdf" })),
    [data]
  );
  useEffect(() => () => URL.revokeObjectURL(url), [url]);
  const { t } = useI18n();
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet underline-offset-2 hover:underline"
    >
      <ExternalLink size={13} /> {t("result.preview", { fileName })}
    </a>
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
  const { t } = useI18n();
  const startOverLabel = startOverLabelProp ?? t("result.startOver");

  if (output.kind === "file") {
    const extension = output.fileName.split(".").pop()?.toUpperCase();
    return (
      <ToolSuccessState
        title={output.title ?? t("result.done")}
        description={
          output.summary ?? `${output.fileName} · ${formatFileSize(output.data.byteLength)}`
        }
        primaryAction={{
          label: extension ? t("result.download", { type: extension }) : t("result.downloadGeneric"),
          onClick: () =>
            downloadBlob(output.data, output.fileName, mimeFor(output.fileName, output.mimeType)),
        }}
        secondaryAction={{ label: startOverLabel, onClick: onStartOver }}
      >
        {isPdfName(output.fileName) && <PreviewLink data={output.data} fileName={output.fileName} />}
      </ToolSuccessState>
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
      <ToolSuccessState
        title={output.title ?? t("result.done")}
        description={
          output.summary ??
          t(output.files.length === 1 ? "result.filesOne" : "result.filesMany", { count: output.files.length, size: formatFileSize(total) })
        }
        primaryAction={{
          label: zipping ? t("result.preparingZip") : t("result.downloadAll"),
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
                aria-label={t("result.downloadNamed", { fileName: f.fileName })}
                className="rounded-md border-2 border-transparent p-1 text-ink hover:border-ink hover:bg-butter"
              >
                <Download size={14} />
              </button>
            </li>
          ))}
        </ul>
      </ToolSuccessState>
    );
  }

  // report
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-extrabold tracking-tight text-ink">{output.title}</h3>
          {output.summary && <p className="mt-0.5 text-xs text-ink-soft">{output.summary}</p>}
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
              <Download size={13} /> {output.download.label ?? t("result.downloadShort")}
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
    </div>
  );
}
