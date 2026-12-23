"use client";

import { useCallback, useState } from "react";
import { Download, Loader2, Trash2, X } from "lucide-react";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Notice } from "@/features/tools/core/ui";
import { Panel, downloadFile } from "@/features/tools/kit/ui";
import { bytes } from "@/features/tools/kit/format";
import { downloadZip } from "./convert-browser";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { errorText } from "../shared/user-error";

/** One finished file. `key` is the settings it was made with, so a stale result is never downloaded by mistake. */
export type Output = { blob: Blob; name: string; width: number; height: number; note?: string; key: string };

export type Item<M = unknown> = {
  id: string;
  file: File;
  /** Whatever the tool reads when the file is added (pixel size, stored DPI…). */
  meta?: M;
  error?: string;
  busy?: boolean;
  out?: Output;
};

let nextId = 0;

/**
 * A list of files with per-file results. `probe` (a stable, module-level
 * function) runs once per added file, one at a time so a big batch doesn't
 * decode everything at once; throw from it to mark the file as unreadable.
 */
export function useBatch<M>(probe: (file: File) => Promise<M>) {
  const [items, setItems] = useState<Item<M>[]>([]);
  const [running, setRunning] = useState(false);
  const t = useT();

  const patch = useCallback((id: string, p: Partial<Item<M>>) => setItems((list) => list.map((it) => (it.id === id ? { ...it, ...p } : it))), []);

  const add = useCallback(
    async (files: File[]) => {
      const fresh = files.map((file) => ({ id: `f${++nextId}`, file }));
      setItems((list) => [...list, ...fresh]);
      for (const it of fresh) {
        try {
          patch(it.id, { meta: await probe(it.file) });
        } catch (e) {
          patch(it.id, { error: e instanceof Error ? errorText(e, t) : t("{name} couldn't be opened.", { name: it.file.name }) });
        }
      }
    },
    [patch, probe, t]
  );

  const remove = useCallback((id: string) => setItems((list) => list.filter((it) => it.id !== id)), []);
  const clear = useCallback(() => setItems([]), []);

  /** Process every readable file in turn. `make` returns the output for one file; names come from `taken`. */
  const run = useCallback(
    async (list: Item<M>[], make: (item: Item<M>, taken: Set<string>) => Promise<Omit<Output, "key">>, key: string) => {
      setRunning(true);
      const taken = new Set<string>();
      try {
        for (const it of list) {
          if (it.meta === undefined) continue;
          patch(it.id, { busy: true });
          try {
            const out = await make(it, taken);
            patch(it.id, { busy: false, out: { ...out, key }, error: undefined });
          } catch (e) {
            patch(it.id, { busy: false, out: undefined, error: errorText(e, t, msg("This file couldn't be processed.")) });
          }
        }
      } finally {
        setRunning(false);
      }
    },
    [patch, t]
  );

  return { items, add, remove, clear, run, running };
}

/** A thumbnail from a File, with its object URL released when it goes away. */
function Thumb({ file }: { file: File }) {
  const ref = useCallback(
    (el: HTMLImageElement | null) => {
      if (!el) return;
      const url = URL.createObjectURL(file);
      el.src = url;
      return () => URL.revokeObjectURL(url);
    },
    [file]
  );
  return (
    // eslint-disable-next-line @next/next/no-img-element -- a local object URL, not a remote asset
    <img ref={ref} alt="" className="kp-checker h-11 w-11 shrink-0 rounded-md border-2 border-ink object-cover" />
  );
}

/**
 * The file list: thumbnail, name, what will happen (`describe`), result and
 * per-file download, plus Download all as ZIP when there are several.
 */
export function BatchList<M>({
  items,
  currentKey,
  describe,
  onRemove,
  onClear,
  zipName,
  title = msg("Images"),
}: {
  items: Item<M>[];
  currentKey: string;
  /** One line under the file name, e.g. "4000×3000 → 1920×1440". */
  describe: (item: Item<M>) => React.ReactNode;
  onRemove: (id: string) => void;
  onClear: () => void;
  zipName: string;
  title?: string;
}) {
  const t = useT();
  const [zipping, setZipping] = useState(false);
  const ready = items.filter((it) => it.out && it.out.key === currentKey);
  const total = ready.reduce((n, it) => n + it.out!.blob.size, 0);
  const zip = async () => {
    setZipping(true);
    try {
      await downloadZip(
        ready.map((it) => ({ name: it.out!.name, blob: it.out!.blob })),
        zipName,
        downloadFile
      );
    } finally {
      setZipping(false);
    }
  };

  return (
    <Panel
      title={`${t(title)} (${items.length})`}
      bodyClassName="p-0"
      actions={
        <>
          {ready.length > 1 && (
            <button
              type="button"
              onClick={zip}
              disabled={zipping}
              className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-violet px-2.5 py-1 text-xs font-bold text-white shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px disabled:opacity-50"
            >
              {zipping ? <Loader2 size={13} className="animate-spin" aria-hidden="true" /> : <Download size={13} aria-hidden="true" />}
              ZIP ({ready.length}, {bytes(total)})
            </button>
          )}
          <button type="button" onClick={onClear} aria-label={t("Remove all images")} className="rounded-md p-1.5 text-ink hover:bg-coral-soft">
            <Trash2 size={15} />
          </button>
        </>
      }
    >
      <ul className="kp-scroll max-h-[min(60dvh,520px)] divide-y-2 divide-ink/10 overflow-y-auto">
        {items.map((it) => {
          const fresh = it.out && it.out.key === currentKey ? it.out : undefined;
          return (
            <li key={it.id} className="flex items-center gap-3 px-3 py-2">
              <Thumb file={it.file} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold text-ink" title={it.file.name}>
                  {it.file.name}
                </p>
                {it.error ? (
                  <p className="text-[11px] leading-snug text-coral">{it.error}</p>
                ) : it.meta === undefined ? (
                  <p className="text-[11px] text-ink-muted">{t("Reading…")}</p>
                ) : (
                  <p className="text-[11px] leading-snug text-ink-soft">{describe(it)}</p>
                )}
                {fresh && (
                  <p className="truncate font-mono text-[10px] text-ink-muted" title={fresh.name}>
                    {fresh.name} · {fresh.width}×{fresh.height} · {bytes(it.file.size)} → {bytes(fresh.blob.size)}
                    {fresh.note ? ` · ${fresh.note}` : ""}
                  </p>
                )}
              </div>
              {it.busy ? (
                <Loader2 size={16} className="shrink-0 animate-spin text-ink-muted" aria-label={t("Working")} />
              ) : fresh ? (
                <button
                  type="button"
                  onClick={() => downloadFile(fresh.blob, fresh.name, fresh.blob.type)}
                  aria-label={t("Download {name}", { name: fresh.name })}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border-2 border-ink bg-white px-2 py-1 text-xs font-bold text-ink shadow-chunky-sm hover:bg-mint-soft"
                >
                  <Download size={13} aria-hidden="true" />
                  <span className="hidden sm:inline">{t("Save")}</span>
                </button>
              ) : null}
              <button type="button" onClick={() => onRemove(it.id)} aria-label={t("Remove {name}", { name: it.file.name })} className="shrink-0 rounded-md p-1 text-ink-muted hover:bg-coral-soft hover:text-ink">
                <X size={15} />
              </button>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

/**
 * Page frame shared by the batch tools: a big drop zone until there are
 * files, then options on the left and the file list on the right.
 */
export function BatchFrame({
  hasFiles,
  accept,
  title,
  formatsLabel,
  onFiles,
  rejectedMessage,
  controls,
  children,
  multiple = true,
}: {
  hasFiles: boolean;
  accept: string;
  title: string;
  formatsLabel: string;
  onFiles: (files: File[]) => void;
  rejectedMessage: string;
  controls: React.ReactNode;
  children: React.ReactNode;
  multiple?: boolean;
}) {
  const t = useT();
  const [rejected, setRejected] = useState("");
  const drop = (compact: boolean) => (
    <FileDropZone
      compact={compact}
      multiple={multiple}
      directories={multiple}
      accept={accept}
      title={compact ? msg("Add more images") : title}
      formatsLabel={formatsLabel}
      onFiles={(files) => {
        setRejected("");
        onFiles(files);
      }}
      onRejected={(files) => {
        const first = files.map((f) => f.name).slice(0, 3).join(", ");
        const names = files.length > 3 ? t("{names} and {count} more", { names: first, count: files.length - 3 }) : first;
        setRejected(files.length ? `${names}: ${t(rejectedMessage)}` : "");
      }}
    />
  );
  return (
    <div className="w-full space-y-3 text-left">
      {!hasFiles && drop(false)}
      {rejected && <Notice tone="warning">{rejected}</Notice>}
      {hasFiles && (
        <div className="grid items-start gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
          <div className="space-y-4 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">{controls}</div>
          <div className="min-w-0 space-y-3">
            {children}
            {multiple && drop(true)}
          </div>
        </div>
      )}
    </div>
  );
}
