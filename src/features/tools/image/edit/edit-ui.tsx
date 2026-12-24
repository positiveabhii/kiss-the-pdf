"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Download, Loader2 } from "lucide-react";
import { Field, RangeInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { downloadFile } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { RASTER_ACCEPT, canEncodeWebp, canvasToBlob, loadImage, makeCanvas, type LoadedImage } from "../shared/image-io";
import { sizeError, type OutputFormat } from "./edit-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { errorText } from "../shared/user-error";

/** Pieces shared by the edit image tools, in the kit's visual language. */

export const IMAGE_ACCEPT = `${RASTER_ACCEPT},image/heic,image/heif,.heic,.heif`;
export const REJECT_MESSAGE = msg("Use a JPG, PNG, WebP, AVIF, GIF or BMP image.");

/** Opens one image with the size guard; reports problems through `onError`. */
export function useSingleImage(onError: (m: string) => void, onLoaded?: (img: LoadedImage) => void) {
  const [img, setImg] = useState<LoadedImage | null>(null);
  const current = useRef<LoadedImage | null>(null);
  const t = useT();
  useEffect(() => () => current.current?.bitmap.close(), []);
  const open = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    try {
      const loaded = await loadImage(file);
      const problem = sizeError(loaded.width, loaded.height, "image");
      if (problem) {
        loaded.bitmap.close();
        onError(errorText(problem, t));
        return;
      }
      current.current?.bitmap.close();
      current.current = loaded;
      setImg(loaded);
      onLoaded?.(loaded);
      onError("");
    } catch (e) {
      onError(errorText(e, t, msg("This image couldn't be opened.")));
    }
  };
  return { img, open };
}

/** Big drop zone before an image is open, compact "Replace" afterwards. */
export function ImagePicker({ hasImage, name, onFiles, onError, title = msg("Choose an image"), multiple = false }: { hasImage: boolean; name?: string; onFiles: (f: File[]) => void; onError: (m: string) => void; title?: string; multiple?: boolean }) {
  const t = useT();
  return (
    <FileDropZone
      compact={hasImage}
      multiple={multiple}
      accept={IMAGE_ACCEPT}
      title={hasImage ? (multiple ? msg("Add more images") : name ? t("Replace {name}", { name }) : t("Replace image")) : title}
      subtitle={hasImage ? undefined : msg("or drop it here")}
      formatsLabel={msg("JPG, PNG, WebP, AVIF, GIF, BMP · Stays on your device")}
      onFiles={onFiles}
      onRejected={() => onError(t(REJECT_MESSAGE))}
    />
  );
}

const noSubscribe = () => () => {};
/** Whether WebP can be saved here (true while server-rendering). */
export const useWebp = () => useSyncExternalStore(noSubscribe, canEncodeWebp, () => true);

export const FORMAT_OPTIONS: { value: OutputFormat; label: string }[] = [
  { value: "image/png", label: "PNG" },
  { value: "image/jpeg", label: "JPG" },
  { value: "image/webp", label: "WebP" },
];

/** Output format + quality. WebP is hidden where the browser can't encode it; `only` limits the choice (e.g. PNG/WebP for transparency). */
export function FormatPicker({
  id,
  format,
  onFormat,
  quality,
  onQuality,
  only,
}: {
  id: string;
  format: OutputFormat;
  onFormat: (f: OutputFormat) => void;
  quality: number;
  onQuality: (q: number) => void;
  only?: OutputFormat[];
}) {
  const t = useT();
  const webp = useWebp();
  const options = FORMAT_OPTIONS.filter((o) => (!only || only.includes(o.value)) && (o.value !== "image/webp" || webp));
  return (
    <div className="space-y-3">
      <SegmentedControl label={msg("Format")} size="sm" value={format} onChange={onFormat} options={options} />
      {format !== "image/png" && (
        <Field label={msg("Quality")} htmlFor={`${id}-quality`}>
          <RangeInput id={`${id}-quality`} min={0.5} max={1} step={0.01} value={quality} onChange={onQuality} format={(v) => `${Math.round(v * 100)}%`} />
        </Field>
      )}
      {!webp && (!only || only.includes("image/webp")) && <p className="text-[11px] text-ink-muted">{t("This browser can't save WebP, so PNG and JPG are offered.")}</p>}
    </div>
  );
}

/** Encodes a canvas; JPG gets `matte` behind transparent pixels so they don't turn black. */
export async function encodeCanvas(canvas: HTMLCanvasElement, format: OutputFormat, quality: number, matte = "#ffffff"): Promise<Blob> {
  if (format === "image/jpeg") {
    const flat = makeCanvas(canvas.width, canvas.height);
    const ctx = flat.getContext("2d")!;
    ctx.fillStyle = matte;
    ctx.fillRect(0, 0, flat.width, flat.height);
    ctx.drawImage(canvas, 0, 0);
    return canvasToBlob(flat, format, quality);
  }
  return canvasToBlob(canvas, format, format === "image/png" ? undefined : quality);
}

/** Violet download button that builds the file on click and reports failures. */
export function SaveButton({ label, busyLabel, make, disabled, onError, className }: { label: string; busyLabel?: string; make: () => Promise<{ data: Blob; name: string }>; disabled?: boolean; onError: (m: string) => void; className?: string }) {
  const [busy, setBusy] = useState(false);
  const t = useT();
  return (
    <button
      type="button"
      disabled={disabled || busy}
      onClick={async () => {
        setBusy(true);
        try {
          // Let the "Working…" state paint before the heavy pixel work starts.
          await new Promise((r) => setTimeout(r, 30));
          const { data, name } = await make();
          downloadFile(data, name, data.type || "application/octet-stream");
          onError("");
        } catch (e) {
          onError(errorText(e, t, msg("The image couldn't be saved.")));
        } finally {
          setBusy(false);
        }
      }}
      className={cn(
        "inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-ink bg-violet px-4 py-2.5 font-display text-sm font-bold text-white shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-x-0 disabled:hover:translate-y-0",
        className
      )}
    >
      {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
      {busy ? busyLabel || t("Working…") : label}
    </button>
  );
}

/** Preview frame: checkerboard (or a solid colour) behind a canvas that scales down to fit. */
export function PreviewBox({ children, background = "checker", className }: { children: React.ReactNode; background?: "checker" | "white" | "dark" | "cream"; className?: string }) {
  return (
    <div
      className={cn(
        "flex min-h-[220px] items-center justify-center overflow-hidden rounded-lg border-2 border-ink p-2",
        background === "checker" && "kp-checker",
        background === "white" && "bg-white",
        background === "dark" && "bg-[#1f1d1a]",
        background === "cream" && "bg-cream",
        className
      )}
    >
      {children}
    </div>
  );
}

/** Canvas styles that keep the preview inside the panel at any width. */
export const PREVIEW_CANVAS = "block h-auto max-h-[62dvh] w-auto max-w-full";

/** Image size line under a preview. */
export const dimsLabel = (w: number, h: number) => `${w} × ${h} px`;
