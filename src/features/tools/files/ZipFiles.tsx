"use client";

import { useState } from "react";
import JSZip from "jszip";
import { Archive, Trash2 } from "lucide-react";
import { Field, Notice, PrimaryButton, SecondaryButton, Select, TextInput } from "@/features/tools/core/ui";
import { Panel, StatGrid, downloadFile } from "@/features/tools/kit/ui";
import { FileDropArea, formatBytes } from "./FileDropArea";

export default function ZipFiles() {
  const [files, setFiles] = useState<File[]>([]);
  const [archiveName, setArchiveName] = useState("archive.zip");
  const [level, setLevel] = useState("6");
  const [busy, setBusy] = useState(false);
  const [lastSize, setLastSize] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const totalRaw = files.reduce((s, f) => s + f.size, 0);

  const createZip = async () => {
    if (files.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      const zip = new JSZip();
      for (const f of files) {
        zip.file(f.webkitRelativePath || f.name, await f.arrayBuffer());
      }
      const lvl = Number(level);
      const blob = await zip.generateAsync({
        type: "blob",
        compression: lvl === 0 ? "STORE" : "DEFLATE",
        compressionOptions: lvl === 0 ? undefined : { level: lvl },
      });
      setLastSize(blob.size);
      const name = archiveName.trim().endsWith(".zip") ? archiveName.trim() : `${archiveName.trim() || "archive"}.zip`;
      downloadFile(blob, name, "application/zip");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create ZIP archive.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
      <Panel
        title="Files to compress"
        actions={files.length > 0 ? <SecondaryButton onClick={() => { setFiles([]); setLastSize(null); }}>Clear all</SecondaryButton> : undefined}
      >
        <div className="space-y-3">
          <FileDropArea
            multiple
            label="Drop files here or click to add"
            hint="Processed 100% locally in your browser — nothing leaves your device."
            onFiles={(picked) => setFiles((prev) => [...prev, ...picked])}
          />

          {files.length > 0 && (
            <ul className="kp-scroll max-h-64 divide-y divide-ink/10 overflow-auto rounded-lg border-2 border-ink bg-white">
              {files.map((f, idx) => (
                <li key={`${f.name}-${idx}`} className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
                  <span className="truncate font-mono font-bold text-ink">{f.name}</span>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-mono text-ink-muted">{formatBytes(f.size)}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${f.name}`}
                      onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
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
        <Panel title="ZIP settings">
          <div className="space-y-3">
            <Field label="Archive filename" htmlFor="zip-name">
              <TextInput id="zip-name" value={archiveName} onChange={(e) => setArchiveName(e.target.value)} />
            </Field>
            <Field label="Compression level" htmlFor="zip-lvl">
              <Select
                id="zip-lvl"
                value={level}
                onChange={setLevel}
                options={[
                  { value: "6", label: "Balanced (level 6 — recommended)" },
                  { value: "9", label: "Maximum compression (level 9)" },
                  { value: "1", label: "Fastest compression (level 1)" },
                  { value: "0", label: "Store only (no compression)" },
                ]}
              />
            </Field>
            <PrimaryButton onClick={createZip} disabled={files.length === 0 || busy} className="w-full justify-center">
              <Archive size={16} />
              {busy ? "Creating ZIP…" : "Create & Download ZIP"}
            </PrimaryButton>
          </div>
        </Panel>

        {error && <Notice tone="warning">{error}</Notice>}

        <StatGrid
          columns={3}
          items={[
            { label: "Queued files", value: String(files.length) },
            { label: "Uncompressed size", value: formatBytes(totalRaw) },
            { label: "Last ZIP size", value: lastSize !== null ? formatBytes(lastSize) : "—" },
          ]}
        />
      </div>
    </div>
  );
}
