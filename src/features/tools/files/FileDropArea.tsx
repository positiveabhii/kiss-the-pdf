"use client";

import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let u = -1;
  let val = bytes;
  do {
    val /= 1024;
    u++;
  } while (val >= 1024 && u < units.length - 1);
  return `${val.toFixed(val >= 100 ? 0 : val >= 10 ? 1 : 2)} ${units[u]}`;
}

export async function sha256Hex(data: ArrayBuffer | Uint8Array): Promise<string> {
  if (typeof crypto === "undefined" || !crypto.subtle) return msg("Unavailable (HTTPS required)");
  const view = data instanceof Uint8Array ? new Uint8Array(data) : new Uint8Array(data);
  const digest = await crypto.subtle.digest("SHA-256", view);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function FileDropArea({
  multiple = false,
  accept,
  label = msg("Drop file(s) here or click to browse"),
  hint,
  onFiles,
}: {
  multiple?: boolean;
  accept?: string;
  label?: string;
  hint?: string;
  onFiles: (files: File[]) => void;
}) {
  const t = useT();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const pick = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    onFiles(Array.from(list));
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        pick(e.dataTransfer.files);
      }}
      className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-ink p-6 text-center transition-colors ${
        dragging ? "bg-butter-soft" : "bg-cream hover:bg-butter-soft/50"
      }`}
    >
      <Upload size={22} className="text-violet" aria-hidden="true" />
      <p className="font-display text-sm font-bold text-ink">{t(label)}</p>
      {hint && <p className="text-xs text-ink-muted">{t(hint)}</p>}
      <input
        ref={inputRef}
        type="file"
        multiple={multiple}
        accept={accept}
        className="hidden"
        onChange={(e) => {
          pick(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
