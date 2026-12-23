"use client";

import { useMemo, useState } from "react";
import JSZip from "jszip";
import { Download } from "lucide-react";
import { Field, NumberInput, PrimaryButton, SecondaryButton } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Panel, StatGrid, downloadFile } from "@/features/tools/kit/ui";
import { FileDropArea, formatBytes } from "./FileDropArea";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

export default function FileSplitter() {
  const t = useT();
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<"size" | "parts">("size");
  const [chunkMb, setChunkMb] = useState(5);
  const [partsCount, setPartsCount] = useState(4);
  const [busyZip, setBusyZip] = useState(false);

  const chunks = useMemo(() => {
    if (!file) return [];
    const bytesPerChunk =
      mode === "size"
        ? Math.max(1024, Math.round(chunkMb * 1024 * 1024))
        : Math.max(1, Math.ceil(file.size / Math.max(2, Math.min(200, Math.round(partsCount)))));
    const out: { index: number; name: string; start: number; end: number; size: number }[] = [];
    let offset = 0;
    let idx = 1;
    while (offset < file.size) {
      const end = Math.min(file.size, offset + bytesPerChunk);
      out.push({
        index: idx,
        name: `${file.name}.part${String(idx).padStart(3, "0")}`,
        start: offset,
        end,
        size: end - offset,
      });
      offset = end;
      idx++;
      if (out.length >= 250) break;
    }
    return out;
  }, [file, mode, chunkMb, partsCount]);

  const downloadPart = (c: { name: string; start: number; end: number }) => {
    if (!file) return;
    downloadFile(file.slice(c.start, c.end), c.name, "application/octet-stream");
  };

  const downloadAllZip = async () => {
    if (!file || chunks.length === 0) return;
    setBusyZip(true);
    try {
      const zip = new JSZip();
      for (const c of chunks) {
        zip.file(c.name, await file.slice(c.start, c.end).arrayBuffer());
      }
      const blob = await zip.generateAsync({ type: "blob", compression: "STORE" });
      downloadFile(blob, `${file.name}.parts.zip`, "application/zip");
    } finally {
      setBusyZip(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title={msg("Source file")}>
          <FileDropArea
            label={file ? `${file.name} (${formatBytes(file.size)})` : msg("Drop a file to split into binary parts")}
            hint={msg("Zero-copy File.slice() splitting locally in your browser.")}
            onFiles={(list) => list[0] && setFile(list[0])}
          />
        </Panel>

        <Panel title={msg("Split method")}>
          <div className="space-y-3">
            <SegmentedControl
              size="sm"
              label={msg("Split by")}
              value={mode}
              onChange={setMode}
              options={[
                { value: "size", label: msg("Max chunk size (MB)") },
                { value: "parts", label: msg("Number of equal parts") },
              ]}
            />
            {mode === "size" ? (
              <Field label={msg("Max size per part (MB)")} htmlFor="fs-mb">
                <NumberInput id="fs-mb" min={0.1} step={1} value={chunkMb} onChange={(val) => setChunkMb(Math.max(0.1, val || 1))} />
              </Field>
            ) : (
              <Field label={msg("Target number of parts (2–200)")} htmlFor="fs-parts">
                <NumberInput id="fs-parts" min={2} max={200} step={1} value={partsCount} onChange={(val) => setPartsCount(Math.max(2, Math.min(200, Math.round(val) || 2)))} />
              </Field>
            )}
            <PrimaryButton onClick={() => void downloadAllZip()} disabled={!file || chunks.length === 0 || busyZip} className="w-full justify-center">
              {busyZip ? t("Bundling parts…") : chunks.length ? t("Download All {count} Parts as ZIP", { count: chunks.length }) : t("Download All Parts as ZIP")}
            </PrimaryButton>
          </div>
        </Panel>
      </div>

      {file && chunks.length > 0 && (
        <>
          <StatGrid
            columns={3}
            items={[
              { label: msg("Original file"), value: formatBytes(file.size) },
              { label: msg("Total chunks"), value: String(chunks.length) },
              { label: msg("Standard part size"), value: formatBytes(chunks[0].size) },
            ]}
          />
          <Panel title={msg("Generated file parts")}>
            <ul className="kp-scroll max-h-80 divide-y divide-ink/10 overflow-auto rounded-lg border-2 border-ink bg-white">
              {chunks.map((c) => (
                <li key={c.name} className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
                  <span className="truncate font-mono font-bold text-ink">{c.name}</span>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="font-mono text-ink-muted">{formatBytes(c.size)}</span>
                    <SecondaryButton onClick={() => downloadPart(c)}>
                      <Download size={13} /> {t("Part {index}", { index: c.index })}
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
