"use client";

import { formatFileSize } from "../../utils/format-file-size";
import { FileText, RefreshCw, Trash2 } from "lucide-react";
import { useT } from "@/i18n/client";

interface PdfDocumentHeaderProps {
  filename: string;
  fileSize: number;
  pageCount: number;
  onReplace: (file: File) => void;
  onRemove: () => void;
}

export function PdfDocumentHeader({
  filename,
  fileSize,
  pageCount,
  onReplace,
  onRemove,
}: PdfDocumentHeaderProps) {
  const t = useT();
  const handleReplace = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onReplace(file);
    e.target.value = "";
  };

  return (
    <div className="flex items-center justify-between gap-3 p-3 bg-cream border-2 border-ink rounded-md">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="p-2 bg-white border-2 border-ink rounded text-ink-soft shrink-0 shadow-chunky-sm">
          <FileText className="w-4 h-4" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-ink truncate">{filename}</p>
          <p className="text-[11px] font-mono text-ink-muted mt-0.5">
            {pageCount > 0 ? (pageCount === 1 ? t("{size} · 1 page", { size: formatFileSize(fileSize) }) : t("{size} · {count} pages", { size: formatFileSize(fileSize), count: pageCount })) : formatFileSize(fileSize)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <label className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-ink-soft bg-white border-2 border-ink hover:bg-paper hover:border-ink/20 rounded cursor-pointer transition-colors shadow-chunky-sm">
          <RefreshCw className="w-3.5 h-3.5 text-ink-muted" aria-hidden="true" />
          <span>{t("Replace")}</span>
          <input type="file" accept="application/pdf" onChange={handleReplace} className="sr-only" />
        </label>
        <button
          type="button"
          onClick={onRemove}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-ink-soft hover:text-red-700 hover:bg-red-50 rounded transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5 text-ink-muted hover:text-red-600" aria-hidden="true" />
          <span>{t("Remove")}</span>
        </button>
      </div>
    </div>
  );
}
