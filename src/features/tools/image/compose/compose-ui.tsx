"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, GripVertical, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { loadImage } from "../shared/image-io";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { UserError, errorText } from "../shared/user-error";

/**
 * Pieces shared by the compose tools: a list of opened photos (decoded once,
 * with thumbnails), a reorderable photo list, and paste-from-clipboard.
 */

export type Photo = {
  id: string;
  name: string;
  width: number;
  height: number;
  bytes: number;
  bitmap: ImageBitmap;
  /** Object URL of the file, for thumbnails. */
  url: string;
};

/** Accepts everything a browser may open; HEIC is reported with a clear message where it can't be decoded. */
export const PHOTO_ACCEPT = "image/jpeg,image/png,image/webp,image/avif,image/gif,image/bmp,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.avif,.gif,.bmp,.heic,.heif";

let nextId = 1;

/** Opened photos: add (decodes each file), remove, reorder. Bitmaps and URLs are released when removed or on unmount. */
export function usePhotos(limit = 200) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const t = useT();
  const live = useRef<Photo[]>([]);

  useEffect(() => {
    live.current = photos;
  }, [photos]);
  useEffect(
    () => () => {
      for (const p of live.current) release(p);
    },
    []
  );

  const add = useCallback(
    async (files: File[]): Promise<Photo[]> => {
      setLoading(true);
      const added: Photo[] = [];
      const problems: string[] = [];
      const room = Math.max(0, limit - live.current.length);
      if (files.length > room) problems.push(t("Only {limit} images can be open at once; {count} were skipped.", { limit, count: files.length - room }));
      for (const file of files.slice(0, room)) {
        try {
          const img = await loadImage(file);
          added.push({ id: `p${nextId++}`, name: file.name, width: img.width, height: img.height, bytes: file.size, bitmap: img.bitmap, url: URL.createObjectURL(file) });
        } catch (e) {
          problems.push(e instanceof Error ? errorText(e, t) : t("{name} couldn't be opened.", { name: file.name }));
        }
      }
      live.current = [...live.current, ...added];
      setPhotos(live.current);
      setErrors(problems);
      setLoading(false);
      return added;
    },
    [limit, t]
  );

  const remove = useCallback((id: string) => {
    const p = live.current.find((x) => x.id === id);
    if (p) release(p);
    live.current = live.current.filter((x) => x.id !== id);
    setPhotos(live.current);
  }, []);

  const move = useCallback((from: number, to: number) => {
    const list = [...live.current];
    if (from < 0 || from >= list.length || to < 0 || to >= list.length || from === to) return;
    const [item] = list.splice(from, 1);
    list.splice(to, 0, item);
    live.current = list;
    setPhotos(list);
  }, []);

  const reverse = useCallback(() => {
    live.current = [...live.current].reverse();
    setPhotos(live.current);
  }, []);

  const clear = useCallback(() => {
    for (const p of live.current) release(p);
    live.current = [];
    setPhotos([]);
    setErrors([]);
  }, []);

  return { photos, errors, setErrors, loading, add, remove, move, reverse, clear };
}

function release(p: Photo) {
  try {
    p.bitmap.close();
  } catch {
    /* already closed */
  }
  URL.revokeObjectURL(p.url);
}

/** Drag type for moving a photo from a list onto something else (a collage cell). */
export const PHOTO_DRAG = "application/x-kissthepdf-photo";

/**
 * A reorderable list of photos: drag the handle (or the card) to reorder, or
 * use the arrow buttons; remove with the cross. `extra` renders per-photo
 * controls (a frame delay, for example).
 */
export function PhotoList({
  photos,
  onMove,
  onRemove,
  extra,
  layout = "grid",
  label = msg("Images"),
  highlight,
}: {
  photos: Photo[];
  onMove: (from: number, to: number) => void;
  onRemove: (id: string) => void;
  extra?: (p: Photo, index: number) => React.ReactNode;
  layout?: "grid" | "list";
  label?: string;
  /** Ids shown with a marker (e.g. already placed in a collage). */
  highlight?: Set<string>;
}) {
  const t = useT();
  const [over, setOver] = useState<number | null>(null);
  if (!photos.length) return null;
  return (
    <ol aria-label={t(label)} className={cn(layout === "grid" ? "grid grid-cols-3 gap-2 sm:grid-cols-4" : "space-y-2")}>
      {photos.map((p, i) => (
        <li
          key={p.id}
          draggable
          onDragStart={(e) => {
            e.dataTransfer.setData("text/plain", String(i));
            e.dataTransfer.setData(PHOTO_DRAG, p.id);
            e.dataTransfer.effectAllowed = "copyMove";
          }}
          onDragOver={(e) => {
            if (!e.dataTransfer.types.includes(PHOTO_DRAG)) return;
            e.preventDefault();
            setOver(i);
          }}
          onDragLeave={() => setOver((o) => (o === i ? null : o))}
          onDrop={(e) => {
            e.preventDefault();
            setOver(null);
            const from = Number(e.dataTransfer.getData("text/plain"));
            if (Number.isInteger(from)) onMove(from, i);
          }}
          className={cn(
            "relative min-w-0 rounded-lg border-2 border-ink bg-white",
            layout === "list" ? "flex items-center gap-2 p-1.5" : "p-1",
            over === i && "ring-2 ring-violet ring-offset-1"
          )}
        >
          <div className={cn("relative shrink-0 overflow-hidden rounded-md bg-cream", layout === "list" ? "h-12 w-12" : "aspect-square w-full")}>
            {/* eslint-disable-next-line @next/next/no-img-element -- local object URL thumbnail */}
            <img src={p.url} alt="" className="h-full w-full object-cover" draggable={false} />
            <span className="absolute left-0.5 top-0.5 rounded bg-ink px-1 font-mono text-[10px] font-bold text-white">{i + 1}</span>
            {highlight?.has(p.id) && <span className="absolute bottom-0.5 left-0.5 h-2 w-2 rounded-full border border-ink bg-mint" aria-label={t("In use")} />}
          </div>
          <div className={cn("min-w-0", layout === "list" ? "flex-1" : "mt-1")}>
            <p className="truncate text-[11px] font-semibold text-ink" title={p.name}>
              {p.name}
            </p>
            <p className="font-mono text-[10px] text-ink-muted">
              {p.width}×{p.height}
            </p>
            {extra?.(p, i)}
          </div>
          <div className={cn("flex items-center", layout === "list" ? "gap-0.5" : "mt-1 justify-between")}>
            <GripVertical size={14} className="hidden cursor-grab text-ink-muted sm:block" aria-hidden="true" />
            <IconBtn label={t("Move {name} earlier", { name: p.name })} disabled={i === 0} onClick={() => onMove(i, i - 1)}>
              <ArrowUp size={13} />
            </IconBtn>
            <IconBtn label={t("Move {name} later", { name: p.name })} disabled={i === photos.length - 1} onClick={() => onMove(i, i + 1)}>
              <ArrowDown size={13} />
            </IconBtn>
            <IconBtn label={t("Remove {name}", { name: p.name })} onClick={() => onRemove(p.id)} danger>
              <X size={13} />
            </IconBtn>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function IconBtn({
  label,
  onClick,
  disabled,
  danger,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn("rounded p-1 text-ink disabled:opacity-30", danger ? "hover:bg-coral-soft" : "hover:bg-butter-soft")}
    >
      {children}
    </button>
  );
}

/** Calls `onFiles` with images pasted anywhere on the page (Ctrl/Cmd+V), except into text fields. */
export function usePasteImages(onFiles: (files: File[]) => void) {
  const cb = useRef(onFiles);
  useEffect(() => {
    cb.current = onFiles;
  }, [onFiles]);
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      const files = Array.from(e.clipboardData?.items ?? [])
        .filter((it) => it.kind === "file" && it.type.startsWith("image/"))
        .map((it, i) => {
          const f = it.getAsFile();
          return f ? new File([f], f.name && f.name !== "image.png" ? f.name : `pasted-${i + 1}.${f.type.split("/")[1] || "png"}`, { type: f.type }) : null;
        })
        .filter((f): f is File => !!f);
      if (files.length) {
        e.preventDefault();
        cb.current(files);
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, []);
}

/** The preview box: keeps a canvas of `width × height` inside the panel without overflowing on mobile or desktop. */
export function previewStyle(width: number, height: number, maxVh = 58): React.CSSProperties {
  return { aspectRatio: `${width} / ${height}`, width: `min(100%, calc(${maxVh}dvh * ${(width / Math.max(1, height)).toFixed(4)}))` };
}

/** Human-readable reason a canvas can't be made, with what to do. */
export function tooBigError(width: number, height: number): UserError {
  return new UserError(msg("{width} × {height} px is larger than this browser can draw (about 16,000 px a side or 160 million pixels). Use a smaller size, fewer images or less padding."), { width: String(width), height: String(height) });
}
