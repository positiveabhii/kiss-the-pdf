"use client";

import { useState } from "react";
import { Notice, PrimaryButton } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Panel, StatGrid, downloadFile } from "@/features/tools/kit/ui";
import { FileDropArea, formatBytes } from "./FileDropArea";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

async function streamGzip(file: File, mode: "compress" | "decompress"): Promise<Blob> {
  if (mode === "compress" && typeof CompressionStream === "undefined") {
    throw new Error(msg("CompressionStream is not supported in this browser."));
  }
  if (mode === "decompress" && typeof DecompressionStream === "undefined") {
    throw new Error(msg("DecompressionStream is not supported in this browser."));
  }
  const stream =
    mode === "compress"
      ? file.stream().pipeThrough(new CompressionStream("gzip"))
      : file.stream().pipeThrough(new DecompressionStream("gzip"));
  return await new Response(stream).blob();
}

export default function GzipCompress({ mode: initialMode = "compress" }: { mode?: "compress" | "decompress" }) {
  const t = useT();
  const [mode, setMode] = useState<"compress" | "decompress">(initialMode);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [resultSize, setResultSize] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const outBlob = await streamGzip(file, mode);
      setResultSize(outBlob.size);
      const outName =
        mode === "compress"
          ? `${file.name}.gz`
          : file.name.replace(/\.gz$/i, "") || `${file.name}.decompressed`;
      downloadFile(outBlob, outName, mode === "compress" ? "application/gzip" : "application/octet-stream");
    } catch (e) {
      setError(e instanceof Error ? e.message : msg("Gzip operation failed."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
        <SegmentedControl
          size="sm"
          label={msg("Operation")}
          value={mode}
          onChange={(v) => {
            setMode(v);
            setResultSize(null);
            setError(null);
          }}
          options={[
            { value: "compress", label: msg("Compress (.gz)") },
            { value: "decompress", label: msg("Decompress (.gz)") },
          ]}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title={mode === "compress" ? msg("Select file to gzip") : msg("Select .gz file")}>
          <FileDropArea
            accept={mode === "decompress" ? ".gz,application/gzip" : undefined}
            label={file ? `${file.name} (${formatBytes(file.size)})` : mode === "compress" ? msg("Drop file to compress") : msg("Drop file to decompress")}
            hint={msg("Uses native browser GZIP CompressionStream/DecompressionStream.")}
            onFiles={(list) => {
              if (list[0]) {
                setFile(list[0]);
                setResultSize(null);
                setError(null);
              }
            }}
          />
          <PrimaryButton onClick={() => void run()} disabled={!file || busy} className="mt-4 w-full justify-center">
            {busy ? t("Processing…") : mode === "compress" ? t("Gzip & Download") : t("Decompress & Download")}
          </PrimaryButton>
          {error && <Notice tone="warning">{t(error)}</Notice>}
        </Panel>

        <StatGrid
          columns={3}
          items={[
            { label: msg("Input size"), value: file ? formatBytes(file.size) : "—" },
            { label: msg("Output size"), value: resultSize !== null ? formatBytes(resultSize) : "—" },
            {
              label: msg("Ratio"),
              value:
                file && resultSize !== null && resultSize > 0
                  ? `${((resultSize / file.size) * 100).toFixed(1)}%`
                  : "—",
            },
          ]}
        />
      </div>
    </div>
  );
}
