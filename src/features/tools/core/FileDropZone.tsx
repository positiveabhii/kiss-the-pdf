"use client";

import { useRef, useState } from "react";
import { FileUp, Plus } from "lucide-react";

/**
 * Drag-and-drop / click-to-browse file picker for any file type and count.
 * (`PdfUploadArea` in features/pdf is single-PDF only.)
 *
 * Files that don't match `accept` are reported through `onRejected` rather
 * than silently dropped — a drop of the wrong kind of file must say so.
 */
export function FileDropZone({
  onFiles,
  onRejected,
  accept,
  multiple = false,
  title,
  subtitle,
  formatsLabel,
  disabled = false,
  compact = false,
}: {
  onFiles: (files: File[]) => void;
  onRejected?: (files: File[]) => void;
  /** Same syntax as <input accept>: "application/pdf,.pdf" or "image/*". */
  accept: string;
  multiple?: boolean;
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

  const handle = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    const files = Array.from(list).slice(0, multiple ? undefined : 1);
    const ok: File[] = [];
    const bad: File[] = [];
    for (const f of files) (matchesAccept(f, accept) ? ok : bad).push(f);
    if (bad.length) onRejected?.(bad);
    if (ok.length) onFiles(ok);
  };

  return (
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
        if (!disabled) handle(e.dataTransfer.files);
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
          compact ? "items-center justify-center gap-2.5 px-4 py-3.5" : "flex-col items-center justify-center px-6 py-9"
        }`}
      >
        {compact ? (
          <>
            <span className="kp-tile h-7 w-7 bg-white">
              <FileUp className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-display text-[13px] font-bold text-ink">{title}</span>
          </>
        ) : (
          <>
            <span className="kp-tile mb-4 h-14 w-14 -rotate-3 rounded-xl bg-white shadow-chunky transition-transform group-hover:rotate-0">
              <Plus className="h-7 w-7" strokeWidth={2.75} aria-hidden="true" />
            </span>
            <p className="font-display text-xl font-extrabold tracking-tight text-ink">{title}</p>
            <p className="mt-1 text-sm text-ink-soft">
              {subtitle ?? `Drag and drop ${multiple ? "files" : "a file"} here, or click to browse`}
            </p>
            <span className="mt-4 inline-flex items-center gap-2 rounded-full border-2 border-ink bg-ink px-5 py-2 font-display text-sm font-bold text-white shadow-chunky-sm transition-transform group-hover:-translate-x-px group-hover:-translate-y-px">
              {multiple ? "Choose files" : "Choose file"}
            </span>
            <span className="mt-3.5 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-soft">
              <span className="h-2 w-2 rounded-full border border-ink bg-mint" aria-hidden="true" />
              {formatsLabel ?? "Nothing leaves this device"}
            </span>
          </>
        )}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          handle(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}

/** Same matching rules the browser applies to <input accept>. */
export function matchesAccept(file: File, accept: string): boolean {
  const tokens = accept.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean);
  if (tokens.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = (file.type || "").toLowerCase();
  return tokens.some((t) => {
    if (t.startsWith(".")) return name.endsWith(t);
    if (t.endsWith("/*")) return type.startsWith(t.slice(0, -1));
    return type === t;
  });
}
