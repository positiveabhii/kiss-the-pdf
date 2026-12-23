"use client";

import { useState } from "react";
import { Archive, Trash2 } from "lucide-react";
import { Checkbox, Field, Notice, PrimaryButton, SecondaryButton, TextInput } from "@/features/tools/core/ui";
import { Panel, StatGrid, downloadFile } from "@/features/tools/kit/ui";
import { buildTarArchive } from "./archive-core";
import { FileDropArea, formatBytes } from "./FileDropArea";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

export default function TarCreate({ gzipDefault = false }: { gzipDefault?: boolean }) {
  const t = useT();
  const [files, setFiles] = useState<File[]>([]);
  const [archiveName, setArchiveName] = useState(gzipDefault ? "archive.tar.gz" : "archive.tar");
  const [compressGzip, setCompressGzip] = useState(gzipDefault);
  const [busy, setBusy] = useState(false);
  const [outSize, setOutSize] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const createTar = async () => {
    if (files.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      const entries = await Promise.all(
        files.map(async (f) => ({
          name: f.webkitRelativePath || f.name,
          data: new Uint8Array(await f.arrayBuffer()),
          mtime: Math.floor(f.lastModified / 1000),
        }))
      );
      const tarBytes = buildTarArchive(entries);
      let blob: Blob = new Blob([new Uint8Array(tarBytes)], { type: "application/x-tar" });
      if (compressGzip) {
        if (typeof CompressionStream === "undefined") throw new Error(msg("Gzip compression requires CompressionStream support."));
        blob = await new Response(blob.stream().pipeThrough(new CompressionStream("gzip"))).blob();
      }
      setOutSize(blob.size);
      const cleanName = archiveName.trim() || (compressGzip ? "archive.tar.gz" : "archive.tar");
      downloadFile(blob, cleanName);
    } catch (e) {
      setError(e instanceof Error ? e.message : msg("Failed to build TAR archive."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel
        title={msg("Files for TAR bundle")}
        actions={files.length > 0 ? <SecondaryButton onClick={() => setFiles([])}>{t("Clear")}</SecondaryButton> : undefined}
      >
        <div className="space-y-3">
          <FileDropArea
            multiple
            label={msg("Drop files here to bundle into TAR")}
            hint={msg("POSIX USTAR format created locally in your browser.")}
            onFiles={(list) => setFiles((prev) => [...prev, ...list])}
          />
          {files.length > 0 && (
            <ul className="kp-scroll max-h-60 divide-y divide-ink/10 overflow-auto rounded-lg border-2 border-ink bg-white">
              {files.map((f, i) => (
                <li key={`${f.name}-${i}`} className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
                  <span className="truncate font-mono font-bold text-ink">{f.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-ink-muted">{formatBytes(f.size)}</span>
                    <button
                      type="button"
                      aria-label={t("Remove {name}", { name: f.name })}
                      onClick={() => setFiles((prev) => prev.filter((_, idx) => idx !== i))}
                      className="rounded p-1 text-ink-muted hover:bg-coral/20 hover:text-ink"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Panel>

      <div className="space-y-3">
        <Panel title={msg("TAR options")}>
          <div className="space-y-3">
            <Field label={msg("Output filename")} htmlFor="tar-out">
              <TextInput id="tar-out" value={archiveName} onChange={(e) => setArchiveName(e.target.value)} />
            </Field>
            <Checkbox
              label={msg("Compress with Gzip (.tar.gz)")}
              checked={compressGzip}
              onChange={(checked) => {
                setCompressGzip(checked);
                setArchiveName((prev) =>
                  checked
                    ? prev.endsWith(".gz")
                      ? prev
                      : `${prev.replace(/\.tar$/i, "")}.tar.gz`
                    : prev.replace(/\.tar\.gz$/i, ".tar").replace(/\.tgz$/i, ".tar")
                );
              }}
            />
            <PrimaryButton onClick={() => void createTar()} disabled={files.length === 0 || busy} className="w-full justify-center">
              <Archive size={16} />
              {busy ? t("Building…") : compressGzip ? t("Create .tar.gz Archive") : t("Create .tar Archive")}
            </PrimaryButton>
          </div>
        </Panel>
        {error && <Notice tone="warning">{t(error)}</Notice>}
        <StatGrid
          columns={3}
          items={[
            { label: msg("Files"), value: String(files.length) },
            { label: msg("Raw total"), value: formatBytes(files.reduce((s, f) => s + f.size, 0)) },
            { label: msg("Last archive"), value: outSize !== null ? formatBytes(outSize) : "—" },
          ]}
        />
      </div>
    </div>
  );
}
