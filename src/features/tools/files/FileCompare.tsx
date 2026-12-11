"use client";

import { useMemo, useState } from "react";
import { Notice } from "@/features/tools/core/ui";
import { DataTable, Panel, ResultHero, StatGrid } from "@/features/tools/kit/ui";
import { compareBinaryFiles } from "./archive-core";
import { FileDropArea, formatBytes, sha256Hex } from "./FileDropArea";

type FileState = { name: string; bytes: Uint8Array; sha256: string };

const hexByte = (b: number | null) => (b === null ? "EOF" : `0x${b.toString(16).toUpperCase().padStart(2, "0")} (${b})`);

export default function FileCompare() {
  const [fileA, setFileA] = useState<FileState | null>(null);
  const [fileB, setFileB] = useState<FileState | null>(null);

  const loadFile = async (file: File, setter: (f: FileState) => void) => {
    const buf = await file.arrayBuffer();
    const bytes = new Uint8Array(buf);
    const sha256 = await sha256Hex(bytes);
    setter({ name: file.name, bytes, sha256 });
  };

  const diff = useMemo(() => (fileA && fileB ? compareBinaryFiles(fileA.bytes, fileB.bytes, 50) : null), [fileA, fileB]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="File A">
          <FileDropArea
            label={fileA ? `${fileA.name} (${formatBytes(fileA.bytes.length)})` : "Drop File A here"}
            hint={fileA ? `SHA-256: ${fileA.sha256.slice(0, 20)}…` : "Byte-by-byte comparison stays 100% offline."}
            onFiles={(list) => list[0] && void loadFile(list[0], setFileA)}
          />
        </Panel>
        <Panel title="File B">
          <FileDropArea
            label={fileB ? `${fileB.name} (${formatBytes(fileB.bytes.length)})` : "Drop File B here"}
            hint={fileB ? `SHA-256: ${fileB.sha256.slice(0, 20)}…` : "Byte-by-byte comparison stays 100% offline."}
            onFiles={(list) => list[0] && void loadFile(list[0], setFileB)}
          />
        </Panel>
      </div>

      {diff && fileA && fileB && (
        <>
          <ResultHero
            label="Binary comparison verdict"
            value={diff.identical ? "Byte-for-byte identical" : `${diff.totalDifferingBytes.toLocaleString("en-US")} differing bytes`}
            sub={
              diff.identical
                ? `Exact SHA-256 match (${fileA.sha256})`
                : `Similarity: ${diff.similarityPct.toFixed(2)}% · First difference at byte offset ${diff.firstDiffOffset} (0x${diff.firstDiffOffset?.toString(16).toUpperCase()})`
            }
          />
          <StatGrid
            columns={4}
            items={[
              { label: "File A size", value: formatBytes(diff.sizeA) },
              { label: "File B size", value: formatBytes(diff.sizeB) },
              { label: "First diff offset", value: diff.firstDiffOffset !== null ? `0x${diff.firstDiffOffset.toString(16).toUpperCase()}` : "None" },
              { label: "SHA-256 match", value: fileA.sha256 === fileB.sha256 ? "Yes" : "No" },
            ]}
          />
          {diff.sampleDiffs.length > 0 ? (
            <DataTable
              caption={`First ${diff.sampleDiffs.length} differing byte offsets`}
              columns={["Offset (Dec)", "Offset (Hex)", "File A", "File B"]}
              rows={diff.sampleDiffs.map((d) => [d.offset, `0x${d.offset.toString(16).toUpperCase()}`, hexByte(d.byteA), hexByte(d.byteB)])}
              csvName="binary-diff.csv"
            />
          ) : (
            <Notice tone="info">Both files have identical bytes from offset 0 through EOF.</Notice>
          )}
        </>
      )}
    </div>
  );
}
