"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { Notice, SecondaryButton } from "@/features/tools/core/ui";
import { Panel, StatGrid, downloadFile } from "@/features/tools/kit/ui";
import { parseTarArchive, type TarExtractedEntry } from "./archive-core";
import { FileDropArea, formatBytes } from "./FileDropArea";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

export default function TarExtract() {
  const t = useT();
  const [name, setName] = useState("");
  const [entries, setEntries] = useState<TarExtractedEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const openTar = async (file: File) => {
    setBusy(true);
    setError(null);
    try {
      let bytes = new Uint8Array(await file.arrayBuffer());
      const looksGzip = bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b;
      if (looksGzip || /\.t?gz$/i.test(file.name)) {
        if (typeof DecompressionStream === "undefined") {
          throw new Error(msg("Decompressing .tar.gz requires DecompressionStream support."));
        }
        const decompressed = await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
        bytes = new Uint8Array(decompressed);
      }
      const parsed = parseTarArchive(bytes);
      setName(file.name);
      setEntries(parsed);
    } catch (e) {
      setError(e instanceof Error ? e.message : msg("Could not read TAR archive."));
      setEntries([]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <Panel title={msg("Open .tar or .tar.gz archive")}>
        <FileDropArea
          accept=".tar,.tar.gz,.tgz,application/x-tar,application/gzip"
          label={msg("Drop a .tar or .tar.gz / .tgz file here")}
          hint={msg("Auto-detects gzip-compressed tarballs locally in your browser.")}
          onFiles={(list) => list[0] && void openTar(list[0])}
        />
      </Panel>

      {error && <Notice tone="warning">{t(error)}</Notice>}
      {busy && <Notice tone="info">{t("Reading TAR archive…")}</Notice>}

      {entries.length > 0 && (
        <>
          <StatGrid
            columns={3}
            items={[
              { label: msg("Archive"), value: name },
              { label: msg("Files"), value: String(entries.length) },
              { label: msg("Total size"), value: formatBytes(entries.reduce((s, e) => s + e.size, 0)) },
            ]}
          />
          <Panel title={msg("Archive entries")}>
            <ul className="kp-scroll max-h-96 divide-y divide-ink/10 overflow-auto rounded-lg border-2 border-ink bg-white">
              {entries.map((entry, idx) => (
                <li key={`${entry.name}-${idx}`} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs">
                  <span className="min-w-0 flex-1 truncate font-mono font-bold text-ink">{entry.name}</span>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="font-mono text-ink-muted">{formatBytes(entry.size)}</span>
                    <SecondaryButton
                      onClick={() =>
                        downloadFile(new Blob([new Uint8Array(entry.data)]), entry.name.split("/").pop() || entry.name)
                      }
                    >
                      <Download size={13} /> {t("Extract")}
                    </SecondaryButton>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
        </>
      )}
    </div>
  );
}
