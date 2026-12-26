"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ClipboardPaste, FileText, ImageIcon, Plus, X } from "lucide-react";
import { useToolIndex } from "@/components/tool-index-provider";
import { categoryStyle } from "@/config/category-style";
import { toolIcon } from "@/components/layout/tool-icon";
import { setPendingFiles } from "@/lib/file-handoff";
import { cn } from "@/lib/utils";
import { useLocalizePath, useT } from "@/i18n/client";
import { SpriteIcon } from "@/components/icons/sprite-icon";

const PDF_TOOLS = ["compress-pdf", "edit-pdf", "draw-signature", "split-pdf", "redact-pdf", "protect-pdf", "pdf-to-jpg", "rotate-pdf", "page-numbers", "pdf-to-txt", "chat-with-pdf", "organize-pdf"];
const MULTI_PDF_TOOLS = ["merge-pdf", ...PDF_TOOLS];
const IMAGE_TOOLS = ["images-to-pdf", "photo-album-pdf", "contact-sheet-pdf"];

const isPdf = (f: File) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf");
const isImage = (f: File) => f.type.startsWith("image/") || /\.(jpe?g|png|webp|gif|tiff?|bmp|svg)$/i.test(f.name);

/**
 * "Drop anything" card: drop, pick or paste a PDF or image and get the tools
 * that fit. Choosing one opens it with the file already loaded (handed over in
 * memory, never uploaded).
 */
export function UniversalDrop() {
  const { tools } = useToolIndex();
  const router = useRouter();
  const t = useT();
  const localize = useLocalizePath();
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const accept = (list: FileList | File[] | null) => {
    const all = Array.from(list ?? []).filter((f) => isPdf(f) || isImage(f));
    setNote(list && Array.from(list).length && !all.length ? t("That file type isn't supported here. Drop a PDF or an image.") : null);
    if (all.length) setFiles(all);
  };

  const pdfs = files.filter(isPdf);
  const suggestions = (pdfs.length > 1 ? MULTI_PDF_TOOLS : pdfs.length ? PDF_TOOLS : files.length ? IMAGE_TOOLS : [])
    .map((id) => tools.find((tool) => tool.id === id))
    .filter((tool) => tool !== undefined)
    ;

  const open = (href: string) => {
    setPendingFiles(files);
    router.push(localize(href));
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        accept(e.dataTransfer.files);
      }}
      className={cn(
        "relative overflow-hidden rounded-2xl border-2 border-ink p-4 transition-[transform,box-shadow]",
        dragging ? "-translate-x-0.5 -translate-y-0.5 bg-butter shadow-chunky-lg" : "bg-butter shadow-chunky"
      )}
    >
      <div className="kp-stripes pointer-events-none absolute inset-0" aria-hidden="true" />
      {files.length === 0 ? (
        <div className="relative flex flex-wrap items-center gap-x-4 gap-y-3">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="kp-tile h-12 w-12 shrink-0 -rotate-3 rounded-xl bg-white shadow-chunky-sm transition-transform hover:rotate-0"
            aria-label={t("Choose a file")}
          >
            <Plus className="h-6 w-6" strokeWidth={2.75} />
          </button>
          <div className="min-w-0 flex-1 basis-56">
            <p className="font-display text-lg font-extrabold leading-tight tracking-tight text-ink">{t("Got a file? Drop a PDF or image here")}</p>
            <p className="mt-0.5 text-[13px] font-semibold text-ink">{t("We'll show the tools that fit. Nothing leaves this device.")}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button type="button" onClick={() => inputRef.current?.click()} className="kp-btn-ink !rounded-xl !px-4 !py-2 text-sm">
              {t("Choose file")}
            </button>
            <span className="hidden items-center gap-1 text-[13px] font-bold text-ink sm:flex" aria-hidden="true">
              <ClipboardPaste size={15} /> {t("or paste")} <kbd className="kp-kbd">⌘</kbd>
              <kbd className="kp-kbd">V</kbd>
            </span>
          </div>
          {note && <p className="basis-full text-sm font-semibold text-ink">{note}</p>}
        </div>
      ) : (
        <div className="relative">
          <div className="flex items-center gap-3">
            <span className="kp-tile h-11 w-11 shrink-0 bg-white">{pdfs.length ? <FileText size={20} /> : <ImageIcon size={20} />}</span>
            <div className="min-w-0">
              <p className="truncate font-display text-lg font-extrabold text-ink">{files.length === 1 ? files[0].name : t("{count} files", { count: files.length })}</p>
              <p className="text-sm font-semibold text-ink-soft">{files.length === 1 ? t("Pick a tool. Your file opens in it straight away.") : t("Pick a tool. Your files open in it straight away.")}</p>
            </div>
            <button type="button" onClick={() => setFiles([])} className="ml-auto rounded-lg p-1 text-ink hover:bg-white" aria-label={t("Clear file")}>
              <X size={18} />
            </button>
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {suggestions.map((tool) => {
              const Icon = toolIcon(tool.icon);
              return (
                <li key={tool.id}>
                  <button
                    type="button"
                    onClick={() => open(tool.href)}
                    className="flex w-full items-center gap-2 rounded-xl border-2 border-ink bg-white p-2 text-left shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px"
                  >
                    <span className={cn("kp-tile h-8 w-8 shrink-0 !shadow-none", categoryStyle(tool.category).tile)}>
                      <Icon size={15} strokeWidth={2.2} />
                    </span>
                    <span className="flex-1 truncate font-display text-[13px] font-extrabold text-ink">{tool.name}</span>
                    <SpriteIcon name="ArrowRight" size={14} className="shrink-0 text-ink" />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        multiple
        accept="application/pdf,.pdf,image/*"
        aria-label={t("Choose a PDF or image")}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          accept(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
