"use client";

import { useState } from "react";
import JSZip from "jszip";
import { Download } from "lucide-react";
import { Notice, SecondaryButton } from "@/features/tools/core/ui";
import { Panel, StatGrid, downloadFile } from "@/features/tools/kit/ui";
import { FileDropArea, formatBytes } from "./FileDropArea";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type ZipEntryRow = { name: string; dir: boolean; compressedSize: number; rawSize: number; entry: JSZip.JSZipObject };

export default function UnzipFiles() {
  const t = useT();
  const [archiveName, setArchiveName] = useState("");
  const [entries, setEntries] = useState<ZipEntryRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const inspectZip = async (file: File) => {
    setBusy(true);
    setError(null);
    try {
      const zip = await JSZip.loadAsync(await file.arrayBuffer());
      const rows: ZipEntryRow[] = [];
      for (const name of Object.keys(zip.files)) {
        const entry = zip.files[name];
        const internal = entry as unknown as { _data?: { uncompressedSize?: number; compressedSize?: number } };
        let rawSize = internal._data?.uncompressedSize ?? 0;
        const compressedSize = internal._data?.compressedSize ?? 0;
        if (!entry.dir && rawSize === 0) {
          const u8 = await entry.async("uint8array");
          rawSize = u8.length;
        }
        rows.push({ name, dir: entry.dir, compressedSize, rawSize, entry });
      }
      setArchiveName(file.name);
      setEntries(rows);
    } catch (e) {
      setError(e instanceof Error ? e.message : msg("Could not read ZIP archive."));
      setEntries([]);
    } finally {
      setBusy(false);
    }
  };

  const fileEntries = entries.filter((e) => !e.dir);
  const totalRaw = fileEntries.reduce((s, e) => s + e.rawSize, 0);

  const extractOne = async (row: ZipEntryRow) => {
    const blob = await row.entry.async("blob");
    const shortName = row.name.split("/").pop() || row.name;
    downloadFile(blob, shortName);
  };

  return (
    <div className="space-y-4">
      <Panel title={msg("Open ZIP archive")}>
        <FileDropArea
          accept=".zip,application/zip"
          label={msg("Drop a .zip file here or click to inspect and extract")}
          hint={msg("Inspect archive contents or extract individual files privately without uploading.")}
          onFiles={(list) => list[0] && void inspectZip(list[0])}
        />
      </Panel>

      {error && <Notice tone="warning">{t(error)}</Notice>}
      {busy && <Notice tone="info">{t("Reading archive entries…")}</Notice>}

      {entries.length > 0 && (
        <>
          <StatGrid
            columns={3}
            items={[
              { label: msg("Archive"), value: archiveName },
              { label: msg("Files inside"), value: String(fileEntries.length) },
              { label: msg("Total uncompressed"), value: formatBytes(totalRaw) },
            ]}
          />

          <Panel title={msg("Archive contents")}>
            <ul className="kp-scroll max-h-96 divide-y divide-ink/10 overflow-auto rounded-lg border-2 border-ink bg-white">
              {fileEntries.map((row) => (
                <li key={row.name} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs">
                  <span className="min-w-0 flex-1 truncate font-mono font-bold text-ink">{row.name}</span>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="font-mono text-ink-muted">{formatBytes(row.rawSize)}</span>
                    <SecondaryButton onClick={() => void extractOne(row)}>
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
