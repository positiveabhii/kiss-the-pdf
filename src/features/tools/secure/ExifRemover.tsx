"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Loader2, MapPinOff, Trash2, TriangleAlert } from "lucide-react";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Checkbox, Notice, SecondaryButton } from "@/features/tools/core/ui";
import { DownloadButton, Panel } from "@/features/tools/kit/ui";
import { bytes as fmtBytes, num } from "@/features/tools/kit/format";
import { cleanName, stripImageMetadata, type StripMode, type StripOptions, type StripResult } from "./image-metadata";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const ACCEPT = "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp,.heic,.heif,.avif,.tif,.tiff,.gif";
const MIME = { jpeg: "image/jpeg", png: "image/png", webp: "image/webp" } as const;

type Item = { id: number; file: File };
type Outcome =
  | { status: "working" }
  | { status: "error"; message: string }
  | { status: "done"; result: StripResult; fileName: string; gpsBefore: boolean; gpsAfter: boolean; tagsAfter: number };

async function exifrFor(data: Uint8Array) {
  const exifr = (await import("exifr")).default;
  const [gps, all] = await Promise.all([exifr.gps(data).catch(() => undefined), exifr.parse(data, { mergeOutput: true, xmp: true, iptc: true }).catch(() => undefined)]);
  return { gps: !!(gps && Number.isFinite(gps.latitude)), tags: all ? Object.keys(all).length : 0 };
}

async function processFile(file: File, opts: StripOptions): Promise<Outcome> {
  try {
    const input = new Uint8Array(await file.arrayBuffer());
    const result = stripImageMetadata(input, opts);
    // Independent check with a full metadata reader, before and after.
    const [before, after] = await Promise.all([exifrFor(input), exifrFor(result.data)]);
    return { status: "done", result, fileName: cleanName(file.name, opts.mode === "location" ? "no-location" : "clean"), gpsBefore: before.gps, gpsAfter: after.gps, tagsAfter: after.tags };
  } catch (e) {
    return { status: "error", message: e instanceof Error ? e.message : String(e) };
  }
}

/** Unique names inside one ZIP. */
function uniqueNames(names: string[]): string[] {
  const seen = new Map<string, number>();
  return names.map((n) => {
    const k = n.toLowerCase();
    const c = seen.get(k) ?? 0;
    seen.set(k, c + 1);
    if (!c) return n;
    const dot = n.lastIndexOf(".");
    return dot > 0 ? `${n.slice(0, dot)} (${c + 1})${n.slice(dot)}` : `${n} (${c + 1})`;
  });
}

export default function ExifRemover({ mode: initialMode = "all" }: { mode?: StripMode }) {
  const t = useT();
  const [items, setItems] = useState<Item[]>([]);
  const [mode, setMode] = useState<StripMode>(initialMode);
  const [keepColorProfile, setKeepColorProfile] = useState(true);
  const [keepOrientation, setKeepOrientation] = useState(true);
  const [outcomes, setOutcomes] = useState<Record<number, Outcome>>({});
  const [rejected, setRejected] = useState<string | null>(null);
  const nextId = useRef(1);

  useEffect(() => {
    let cancelled = false;
    const opts: StripOptions = { mode, keepColorProfile, keepOrientation };
    // eslint-disable-next-line react-hooks/set-state-in-effect -- marking every file as in progress for the new options
    setOutcomes(Object.fromEntries(items.map((it) => [it.id, { status: "working" } as Outcome])));
    void (async () => {
      for (const it of items) {
        const o = await processFile(it.file, opts);
        if (cancelled) return;
        setOutcomes((prev) => ({ ...prev, [it.id]: o }));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [items, mode, keepColorProfile, keepOrientation]);

  const add = (files: File[]) => {
    setRejected(null);
    setItems((prev) => [...prev, ...files.map((file) => ({ id: nextId.current++, file }))]);
  };

  const done = items.flatMap((it) => {
    const o = outcomes[it.id];
    return o?.status === "done" ? [{ it, o }] : [];
  });

  const downloadZip = async () => {
    const JSZip = (await import("jszip")).default;
    const zip = new JSZip();
    const names = uniqueNames(done.map((d) => d.o.fileName));
    done.forEach((d, i) => zip.file(names[i], d.o.result.data));
    return zip.generateAsync({ type: "uint8array" });
  };

  const options = (
    <div className="flex flex-wrap items-end gap-x-5 gap-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
      <SegmentedControl
        label={msg("Remove")}
        size="sm"
        value={mode}
        onChange={setMode}
        options={[
          { value: "all", label: msg("All metadata") },
          { value: "location", label: msg("Location only") },
        ]}
      />
      <div className="flex flex-wrap gap-x-4 gap-y-2 pb-1">
        {mode === "all" && (
          <>
            <Checkbox id="er-icc" label={msg("Keep colour profile")} checked={keepColorProfile} onChange={setKeepColorProfile} />
            <Checkbox id="er-orient" label={msg("Keep rotation")} checked={keepOrientation} onChange={setKeepOrientation} />
          </>
        )}
        {mode === "location" && <p className="max-w-md text-xs text-ink-soft">{t("Deletes GPS coordinates plus XMP and IPTC blocks (they can hold place names). Camera, settings and dates stay.")}</p>}
      </div>
    </div>
  );

  if (!items.length) {
    return (
      <div className="w-full space-y-3 text-left">
        {options}
        <FileDropZone
          accept={ACCEPT}
          multiple
          onFiles={add}
          onRejected={(f) => setRejected(f.length === 1 ? t("{names} isn't an image.", { names: f[0].name }) : t("{names} aren't images.", { names: f.map((x) => x.name).join(", ") }))}
          title={msg("Choose photos")}
          formatsLabel={msg("JPEG · PNG · WebP · lossless · on this device")}
        />
        {rejected && <Notice tone="error">{rejected}</Notice>}
        <Notice>
          {t("Metadata is cut out of the file directly, so the picture itself is not re-compressed and keeps its exact quality. Nothing is uploaded.")}
        </Notice>
      </div>
    );
  }

  return (
    <div className="w-full space-y-3 text-left">
      {options}
      <Panel
        title={items.length === 1 ? msg("1 photo") : t("{count} photos", { count: items.length })}
        bodyClassName="p-0"
        actions={
          <>
            <SecondaryButton
              onClick={() => {
                setItems([]);
                setOutcomes({});
              }}
            >
              {t("Clear")}
            </SecondaryButton>
            {done.length > 1 && <DownloadButton data={downloadZip} fileName={mode === "location" ? "photos-no-location.zip" : "photos-clean.zip"} mime="application/zip" label={msg("Download all (ZIP)")} />}
          </>
        }
      >
        <ul className="kp-scroll max-h-[min(52vh,520px)] divide-y-2 divide-ink/10 overflow-auto">
          {items.map((it) => {
            const o = outcomes[it.id];
            return (
              <li key={it.id} className="space-y-2 px-3 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="min-w-0 flex-1 truncate text-sm font-bold text-ink" title={it.file.name}>
                    {it.file.name}
                  </p>
                  {o?.status === "done" && (
                    <span className="font-mono text-[11px] font-semibold text-ink-soft">
                      {fmtBytes(it.file.size)} → {fmtBytes(o.result.data.length)}
                    </span>
                  )}
                  {o?.status === "done" && (
                    <DownloadButton data={o.result.data} fileName={o.fileName} mime={MIME[o.result.format]} label={msg("Download")} />
                  )}
                  <button
                    type="button"
                    aria-label={t("Remove {name} from the list", { name: it.file.name })}
                    onClick={() => setItems((prev) => prev.filter((x) => x.id !== it.id))}
                    className="rounded-md p-1.5 text-ink hover:bg-coral-soft"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
                {(!o || o.status === "working") && (
                  <p className="flex items-center gap-2 text-xs text-ink-soft">
                    <Loader2 size={13} className="animate-spin" /> {t("Cleaning…")}
                  </p>
                )}
                {o?.status === "error" && <Notice tone="error">{t(o.message)}</Notice>}
                {o?.status === "done" && <OutcomeDetails o={o} mode={mode} keepOrientation={keepOrientation} />}
              </li>
            );
          })}
        </ul>
      </Panel>
      <FileDropZone accept={ACCEPT} multiple compact onFiles={add} title={msg("Add more photos")} />
      {rejected && <Notice tone="error">{rejected}</Notice>}
    </div>
  );
}

function OutcomeDetails({ o, mode, keepOrientation }: { o: Extract<Outcome, { status: "done" }>; mode: StripMode; keepOrientation: boolean }) {
  const t = useT();
  const { result } = o;
  const removed = result.removed;
  return (
    <div className="space-y-1.5">
      {removed.length ? (
        <ul className="flex flex-wrap gap-1.5" aria-label={t("Removed")}>
          {removed.map((r) => (
            <li key={r.label} className="rounded-full border-2 border-ink bg-mint-soft px-2 py-0.5 text-[11px] font-semibold text-ink">
              {t(r.label)}
              {r.bytes > 0 ? <span className="text-ink-muted"> · {fmtBytes(r.bytes)}</span> : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-ink-soft">{mode === "location" ? t("No location data found. The file is unchanged.") : t("No metadata found. The file was already clean.")}</p>
      )}
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-soft">
        {o.gpsAfter ? (
          <span className="inline-flex items-center gap-1 font-bold text-coral">
            <TriangleAlert size={13} aria-hidden="true" /> {t("GPS still readable. Please report this file type.")}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 font-semibold text-ink">
            {o.gpsBefore ? <MapPinOff size={13} aria-hidden="true" /> : <CheckCircle2 size={13} aria-hidden="true" />}
            {o.gpsBefore ? t("Location removed (checked)") : t("No location in the output (checked)")}
          </span>
        )}
        {mode === "all" && (
          <span>
            {o.tagsAfter ? (o.tagsAfter === 1 ? t("1 tag left") : t("{count} tags left", { count: num(o.tagsAfter, 0) })) : t("0 tags left")}
            {o.tagsAfter && result.orientationKept ? ` ${t("(rotation only)")}` : ""}
          </span>
        )}
      </p>
      {mode === "all" && !keepOrientation && result.orientation && result.orientation !== 1 && (
        <p className="text-[11px] text-ink-muted">
          {t("This photo relied on an EXIF rotation flag. Without it, some apps will show it sideways or upside down. Tick Keep rotation to keep just that flag.")}
        </p>
      )}
    </div>
  );
}
