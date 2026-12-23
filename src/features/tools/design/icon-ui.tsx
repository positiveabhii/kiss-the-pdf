"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Download, Loader2 } from "lucide-react";
import { Chip, CopyButton, DownloadButton, Panel, downloadFile } from "@/features/tools/kit/ui";
import { drawIcon, type IconRole, type IconSource, type IconStyle } from "./icon-render";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

/** A live canvas preview of one icon size. */
export function IconCanvas({
  size,
  display,
  src,
  iconStyle,
  role = "plain",
  className,
  label,
}: {
  size: number;
  display?: number;
  src: IconSource;
  iconStyle: IconStyle;
  role?: IconRole;
  className?: string;
  label: string;
}) {
  const t = useT();
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const out = drawIcon(size, src, iconStyle, role);
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    ctx?.clearRect(0, 0, size, size);
    ctx?.drawImage(out, 0, 0);
  }, [size, src, iconStyle, role]);
  const d = display ?? size;
  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={t(label)}
      className={cn("block shrink-0", className)}
      style={{ width: d, height: d, imageRendering: d > size ? "pixelated" : "auto" }}
    />
  );
}

/** One panel with tabbed code blocks (HTML, manifest, JSON…). */
export function CodeTabs({ items, title }: { items: { label: string; code: string; fileName?: string; mime?: string }[]; title?: string }) {
  const t = useT();
  const [tab, setTab] = useState(0);
  const cur = items[Math.min(tab, items.length - 1)];
  return (
    <Panel
      title={
        <span className="flex flex-wrap items-center gap-1.5 normal-case tracking-normal">
          {title && <span className="mr-1 uppercase tracking-[0.1em]">{t(title)}</span>}
          {items.length > 1 &&
            items.map((it, i) => (
              <Chip key={it.label} active={i === tab} onClick={() => setTab(i)}>
                {t(it.label)}
              </Chip>
            ))}
        </span>
      }
      bodyClassName="p-0"
      actions={
        <>
          {cur.fileName && <DownloadButton data={cur.code} fileName={cur.fileName} mime={cur.mime} />}
          <CopyButton text={cur.code} />
        </>
      }
    >
      <pre className="kp-scroll max-h-[22dvh] overflow-auto whitespace-pre p-3 font-mono text-[12px] leading-relaxed text-ink">{cur.code}</pre>
    </Panel>
  );
}

/** Error line shown under a control group. */
export function ErrorText({ children }: { children: React.ReactNode }) {
  const t = useT();
  if (!children) return null;
  return (
    <p role="alert" className="rounded-lg border-2 border-ink bg-coral-soft px-3 py-2 text-xs font-semibold text-ink">
      {typeof children === "string" ? t(children) : children}
    </p>
  );
}

/**
 * Download button for generated files: disabled until there is something to
 * export, shows progress, and reports failures instead of failing silently.
 */
export function ExportButton({
  label,
  fileName,
  make,
  disabled,
  primary,
  onError,
}: {
  label: string;
  fileName: string | (() => string);
  make: () => Promise<Blob | Uint8Array | string>;
  disabled?: boolean;
  primary?: boolean;
  onError?: (message: string) => void;
}) {
  const t = useT();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={disabled || busy}
      onClick={async () => {
        setBusy(true);
        try {
          const data = await make();
          downloadFile(data, typeof fileName === "function" ? fileName() : fileName, "application/octet-stream");
          onError?.("");
        } catch (e) {
          onError?.(e instanceof Error ? e.message : msg("The file couldn't be created."));
        } finally {
          setBusy(false);
        }
      }}
      className={cn(
        primary
          ? "inline-flex items-center justify-center gap-2 rounded-xl border-2 border-ink bg-violet px-4 py-2 font-display text-sm font-bold text-white shadow-chunky-sm"
          : "inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink shadow-chunky-sm",
        "transition-transform hover:-translate-x-px hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-x-0 disabled:hover:translate-y-0"
      )}
    >
      {busy ? <Loader2 size={primary ? 16 : 13} className="animate-spin" /> : <Download size={primary ? 16 : 13} />}
      {busy ? t("Working…") : label}
    </button>
  );
}
