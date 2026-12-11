"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Merge, Trash2 } from "lucide-react";
import { Field, Notice, PrimaryButton, SecondaryButton, TextInput } from "@/features/tools/core/ui";
import { CopyButton, Panel, StatGrid, downloadFile } from "@/features/tools/kit/ui";
import { FileDropArea, formatBytes, sha256Hex } from "./FileDropArea";

export default function FileJoiner() {
  const [files, setFiles] = useState<File[]>([]);
  const [outName, setOutName] = useState("joined-file.bin");
  const [digest, setDigest] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const addFiles = (picked: File[]) => {
    const merged = [...files, ...picked].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    setFiles(merged);
    if (merged[0]) {
      setOutName(merged[0].name.replace(/\.part\d+$/i, "").replace(/\.\d{3}$/, "") || "joined-file.bin");
    }
    setDigest(null);
  };

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= files.length) return;
    const next = [...files];
    [next[idx], next[target]] = [next[target], next[idx]];
    setFiles(next);
    setDigest(null);
  };

  const joinAndDownload = async () => {
    if (files.length < 2) return;
    setBusy(true);
    try {
      const combined = new Blob(files, { type: "application/octet-stream" });
      if (combined.size <= 250 * 1024 * 1024) {
        setDigest(await sha256Hex(await combined.arrayBuffer()));
      }
      downloadFile(combined, outName.trim() || "joined-file.bin");
    } finally {
      setBusy(false);
    }
  };

  const totalSize = files.reduce((s, f) => s + f.size, 0);

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <Panel
        title="Parts in merge order"
        actions={files.length > 0 ? <SecondaryButton onClick={() => { setFiles([]); setDigest(null); }}>Clear</SecondaryButton> : undefined}
      >
        <div className="space-y-3">
          <FileDropArea
            multiple
            label="Drop .part001, .part002… or files to concatenate"
            hint="Parts are naturally sorted by filename; reorder freely below."
            onFiles={addFiles}
          />

          {files.length > 0 && (
            <ul className="kp-scroll max-h-72 divide-y divide-ink/10 overflow-auto rounded-lg border-2 border-ink bg-white">
              {files.map((f, idx) => (
                <li key={`${f.name}-${idx}`} className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
                  <span className="w-6 font-mono text-ink-muted">#{idx + 1}</span>
                  <span className="min-w-0 flex-1 truncate font-mono font-bold text-ink">{f.name}</span>
                  <span className="font-mono text-ink-muted">{formatBytes(f.size)}</span>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} className="rounded p-1 hover:bg-cream disabled:opacity-30" aria-label="Move up">
                      <ArrowUp size={13} />
                    </button>
                    <button type="button" onClick={() => move(idx, 1)} disabled={idx === files.length - 1} className="rounded p-1 hover:bg-cream disabled:opacity-30" aria-label="Move down">
                      <ArrowDown size={13} />
                    </button>
                    <button type="button" onClick={() => setFiles((p) => p.filter((_, i) => i !== idx))} className="rounded p-1 hover:bg-coral/20" aria-label="Remove">
                      <Trash2 size={13} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Panel>

      <div className="space-y-3">
        <Panel title="Output file">
          <div className="space-y-3">
            <Field label="Combined filename" htmlFor="fj-out">
              <TextInput id="fj-out" value={outName} onChange={(e) => setOutName(e.target.value)} />
            </Field>
            <PrimaryButton onClick={() => void joinAndDownload()} disabled={files.length < 2 || busy} className="w-full justify-center">
              <Merge size={16} />
              {busy ? "Joining files…" : "Join & Download File"}
            </PrimaryButton>
          </div>
        </Panel>

        <StatGrid
          columns={2}
          items={[
            { label: "Parts queued", value: String(files.length) },
            { label: "Combined size", value: formatBytes(totalSize) },
          ]}
        />

        {digest && (
          <Notice tone="info">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
              <span className="break-all">SHA-256: {digest}</span>
              <CopyButton text={digest} label="Copy SHA-256" />
            </div>
          </Notice>
        )}
      </div>
    </div>
  );
}
