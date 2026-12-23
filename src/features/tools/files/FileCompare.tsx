"use client";

import { useMemo, useState } from "react";
import { Notice } from "@/features/tools/core/ui";
import { DataTable, Panel, ResultHero, StatGrid } from "@/features/tools/kit/ui";
import { compareBinaryFiles } from "./archive-core";
import { FileDropArea, formatBytes, sha256Hex } from "./FileDropArea";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type FileState = { name: string; bytes: Uint8Array; sha256: string };

const hexByte = (b: number | null) => (b === null ? "EOF" : `0x${b.toString(16).toUpperCase().padStart(2, "0")} (${b})`);

export default function FileCompare() {
  const t = useT();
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
        <Panel title={msg("File A")}>
          <FileDropArea
            label={fileA ? `${fileA.name} (${formatBytes(fileA.bytes.length)})` : msg("Drop File A here")}
            hint={fileA ? `SHA-256: ${fileA.sha256.slice(0, 20)}…` : msg("Byte-by-byte comparison stays 100% offline.")}
            onFiles={(list) => list[0] && void loadFile(list[0], setFileA)}
          />
        </Panel>
        <Panel title={msg("File B")}>
          <FileDropArea
            label={fileB ? `${fileB.name} (${formatBytes(fileB.bytes.length)})` : msg("Drop File B here")}
            hint={fileB ? `SHA-256: ${fileB.sha256.slice(0, 20)}…` : msg("Byte-by-byte comparison stays 100% offline.")}
            onFiles={(list) => list[0] && void loadFile(list[0], setFileB)}
          />
        </Panel>
      </div>

      {diff && fileA && fileB && (
        <>
          <ResultHero
            label={msg("Binary comparison verdict")}
            value={diff.identical ? t("Byte-for-byte identical") : t("{count} differing bytes", { count: diff.totalDifferingBytes })}
            sub={
              diff.identical
                ? t("Exact SHA-256 match ({hash})", { hash: t(fileA.sha256) })
                : t("Similarity: {pct}% · First difference at byte offset {offset} ({hex})", { pct: diff.similarityPct.toFixed(2), offset: String(diff.firstDiffOffset), hex: `0x${diff.firstDiffOffset?.toString(16).toUpperCase()}` })
            }
          />
          <StatGrid
            columns={4}
            items={[
              { label: msg("File A size"), value: formatBytes(diff.sizeA) },
              { label: msg("File B size"), value: formatBytes(diff.sizeB) },
              { label: msg("First diff offset"), value: diff.firstDiffOffset !== null ? `0x${diff.firstDiffOffset.toString(16).toUpperCase()}` : t("None") },
              { label: msg("SHA-256 match"), value: fileA.sha256 === fileB.sha256 ? t("Yes") : t("No") },
            ]}
          />
          {diff.sampleDiffs.length > 0 ? (
            <DataTable
              caption={t("First {count} differing byte offsets", { count: diff.sampleDiffs.length })}
              columns={[msg("Offset (Dec)"), msg("Offset (Hex)"), msg("File A"), msg("File B")]}
              rows={diff.sampleDiffs.map((d) => [d.offset, `0x${d.offset.toString(16).toUpperCase()}`, hexByte(d.byteA), hexByte(d.byteB)])}
              csvName="binary-diff.csv"
            />
          ) : (
            <Notice tone="info">{t("Both files have identical bytes from offset 0 through EOF.")}</Notice>
          )}
        </>
      )}
    </div>
  );
}
