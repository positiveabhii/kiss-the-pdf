"use client";

import { useEffect, useRef, useState } from "react";
import { FileUp, Plus } from "lucide-react";

import { captureDrop, type DroppedFolder } from "./dropped-files";
import { matchesAccept } from "@/lib/accept";
import { takePendingFiles } from "@/lib/file-handoff";
import { ValueArt } from "@/components/brand/value-art";
import { useToolPreview } from "@/components/tools/tool-preview-context";
import { useT } from "@/i18n/client";

/** What else came with the files handed to `onFiles`. */
export interface DropInfo {
  /** Directly dropped/picked files that didn't match `accept`. */
  rejected: File[];
  /** Dropped folders that held no matching file (only with `directories`). */
  emptyFolders: string[];
}

/**
 * Drag-and-drop / click-to-browse file picker for any file type and count.
 * (`PdfUploadArea` in features/pdf is single-PDF only.)
 *
 * Files that don't match `accept` are reported through `onRejected` rather
 * than silently dropped — a drop of the wrong kind of file must say so.
 *
 * With `directories`, a dropped folder contributes every matching file inside
 * it (at any depth). Other files in the folder are ignored — nobody wants a
 * complaint per stray file — but a folder with no matching file at all is
 * reported by name through `onRejected`'s second argument.
 */
export function FileDropZone({
  onFiles,
  onRejected,
  accept,
  multiple = false,
  directories = false,
  title,
  subtitle,
  formatsLabel,
  disabled = false,
  compact = false,
}: {
  /** `info` describes what else was in the same drop, for callers that report both. */
  onFiles: (files: File[], info: DropInfo) => void;
  /** `files` is never empty unless `directories` is on and only empty folders were dropped. */
  onRejected?: (files: File[], emptyFolders: string[]) => void;
  /** Same syntax as <input accept>: "application/pdf,.pdf" or "image/*". */
  accept: string;
  multiple?: boolean;
  /** Accept dropped folders too (drag-and-drop only; needs `multiple`). */
  directories?: boolean;
  title: string;
  subtitle?: string;
  /** Footer line, e.g. "PDF · Local processing". */
  formatsLabel?: string;
  disabled?: boolean;
  /** Smaller variant for "add more files" under an existing list. */
  compact?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const preview = useToolPreview();
  const t = useT();

  // A file dropped on the home page's "Drop a file" card arrives here, once, when the tool opens.
  useEffect(() => {
    if (disabled || compact) return;
    const handed = takePendingFiles(accept, multiple);
    if (handed) onFiles(handed, { rejected: [], emptyFolders: [] });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount-only handoff
  }, []);

  const deliver = (direct: File[], folders: DroppedFolder[] = []) => {
    const files = direct.slice(0, multiple ? undefined : 1);
    const ok: File[] = [];
    const bad: File[] = [];
    for (const f of files) (matchesAccept(f, accept) ? ok : bad).push(f);
    const emptyFolders: string[] = [];
    for (const folder of folders) {
      const matching = folder.files.filter((f) => matchesAccept(f, accept));
      if (matching.length) ok.push(...matching);
      else emptyFolders.push(folder.name);
    }
    if (bad.length || emptyFolders.length) onRejected?.(bad, emptyFolders);
    if (ok.length) onFiles(ok, { rejected: bad, emptyFolders });
  };

  const handle = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    deliver(Array.from(list));
  };

  const zone = (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragging(false);
        if (disabled) return;
        if (multiple && directories) {
          // The entries must be captured before this handler returns.
          const read = captureDrop(e.dataTransfer);
          void read().then((c) => deliver(c.files, c.folders));
        } else {
          handle(e.dataTransfer.files);
        }
      }}
      className={`relative w-full overflow-hidden rounded-2xl border-2 border-ink transition-[transform,box-shadow,background-color] ${
        dragging ? "-translate-x-0.5 -translate-y-0.5 bg-butter shadow-chunky-lg" : "bg-butter-soft shadow-chunky hover:bg-butter/60"
      } ${disabled ? "pointer-events-none opacity-50" : ""}`}
    >
      <div className="kp-stripes pointer-events-none absolute inset-0" aria-hidden="true" />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={`group relative flex w-full cursor-pointer rounded-2xl focus:outline-none focus-visible:ring-4 focus-visible:ring-lilac ${
          compact ? "items-center justify-center gap-2.5 px-4 py-3.5" : "min-h-[300px] flex-col items-center justify-center px-6 py-12"
        }`}
      >
        {compact ? (
          <>
            <span className="kp-tile h-7 w-7 bg-white">
              <FileUp className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-display text-[13px] font-bold text-ink">{t(title)}</span>
          </>
        ) : (
          <>
            <span className="kp-tile mb-5 h-[72px] w-[72px] -rotate-3 rounded-2xl bg-white shadow-chunky transition-transform group-hover:rotate-0">
              <Plus className="h-9 w-9" strokeWidth={2.75} aria-hidden="true" />
            </span>
            <p className="text-center font-display text-2xl font-extrabold uppercase tracking-tight text-ink sm:text-[28px]">{t(title)}</p>
            <p className="mt-1 text-sm text-ink-soft">
              {subtitle ? t(subtitle) : multiple ? t("Drag and drop files here, or click to browse") : t("Drag and drop a file here, or click to browse")}
            </p>
            <span className="mt-4 inline-flex items-center gap-2 rounded-full border-2 border-ink bg-ink px-5 py-2 font-display text-sm font-bold text-white shadow-chunky-sm transition-transform group-hover:-translate-x-px group-hover:-translate-y-px">
              {multiple ? t("Choose files") : t("Choose file")}
            </span>
            <span className="mt-3.5 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-soft">
              <span className="h-2 w-2 rounded-full border border-ink bg-mint" aria-hidden="true" />
              {formatsLabel ? t(formatsLabel) : t("Nothing leaves this device")}
            </span>
          </>
        )}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        aria-label={multiple ? t("Choose files") : t("Choose file")}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          handle(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );

  // On a tool page, show what the tool produces next to the empty drop zone.
  if (!preview || compact) return zone;
  return (
    <div className="grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">
      {zone}
      <div className="hidden flex-col overflow-hidden rounded-2xl border-2 border-ink bg-white shadow-chunky lg:flex">
        <p className="border-b-2 border-ink px-4 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink">{t("You'll get")}</p>
        <ValueArt kind={preview.kind} tone={preview.tone} className="flex-1 rounded-none border-0" />
        <p className="border-t-2 border-ink px-4 py-3 text-sm font-semibold leading-snug text-ink">{preview.caption}</p>
      </div>
    </div>
  );
}

export { matchesAccept } from "@/lib/accept";
