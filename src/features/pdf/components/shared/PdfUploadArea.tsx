"use client";

import { useEffect } from "react";
import { Plus } from "lucide-react";
import { takePendingFiles } from "@/lib/file-handoff";
import { useT } from "@/i18n/client";

interface PdfUploadAreaProps {
  onFileSelect: (file: File) => void;
  accept?: string;
  label?: string;
  disabled?: boolean;
}

export function PdfUploadArea({
  onFileSelect,
  accept = "application/pdf",
  label,
  disabled = false,
}: PdfUploadAreaProps) {
  const t = useT();
  // A file dropped on the home page's "Drop a file" card arrives here.
  useEffect(() => {
    if (disabled) return;
    const handed = takePendingFiles(accept, false);
    if (handed) onFileSelect(handed[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount-only handoff
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) onFileSelect(selected);
    e.target.value = "";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      onFileSelect(droppedFile);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className={`relative w-full overflow-hidden rounded-2xl border-2 border-ink bg-butter-soft shadow-chunky transition-colors ${
        disabled ? "pointer-events-none opacity-50" : "group cursor-pointer hover:bg-butter/60"
      }`}
    >
      <div className="kp-stripes pointer-events-none absolute inset-0" aria-hidden="true" />
      <label className="relative flex h-full w-full cursor-pointer flex-col items-center justify-center px-6 py-9">
        <span className="kp-tile mb-4 h-14 w-14 -rotate-3 rounded-xl bg-white shadow-chunky transition-transform group-hover:rotate-0">
          <Plus className="h-7 w-7" strokeWidth={2.75} aria-hidden="true" />
        </span>
        <p className="font-display text-xl font-extrabold tracking-tight text-ink">{label ? t(label) : t("Select PDF File")}</p>
        <p className="mt-1 text-sm text-ink-soft">{t("Drag and drop your PDF here, or click to browse")}</p>
        <span className="mt-4 inline-flex items-center rounded-full border-2 border-ink bg-ink px-5 py-2 font-display text-sm font-bold text-white shadow-chunky-sm">
          {t("Choose file")}
        </span>
        <span className="mt-3.5 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-soft">
          <span className="h-2 w-2 rounded-full border border-ink bg-mint" aria-hidden="true" />
          {t("PDF format · Local processing")}
        </span>
        <input type="file" accept={accept} onChange={handleChange} disabled={disabled} className="sr-only" />
      </label>
    </div>
  );
}
