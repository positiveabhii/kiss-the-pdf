"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "@/i18n/link";
import { ExternalLink, Loader2, MapPin, ShieldAlert, ShieldCheck } from "lucide-react";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Notice, SecondaryButton } from "@/features/tools/core/ui";
import { Chip, CopyButton, DataTable, Panel, StatGrid } from "@/features/tools/kit/ui";
import { bytes as fmtBytes, num } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import { EXIFR_OPTIONS, assessPrivacy, flattenTags, mapLink, readGps, summarize, toDms, type Risk, type Segments } from "./exif-info";
import { detectImageFormat, webpMetadataAsJpeg } from "./image-metadata";

const ACCEPT = "image/*,.heic,.heif,.avif,.tif,.tiff,.webp";

type Loaded = {
  file: File;
  url: string;
  format: string;
  segments: Segments | null;
  error: string | null;
};

async function readMetadata(file: File): Promise<{ format: string; segments: Segments | null; error: string | null }> {
  const buf = new Uint8Array(await file.arrayBuffer());
  const format = detectImageFormat(buf);
  const input = format === "webp" ? webpMetadataAsJpeg(buf) : buf;
  if (!input) return { format, segments: null, error: null };
  try {
    const exifr = (await import("exifr")).default;
    const out = (await exifr.parse(input, EXIFR_OPTIONS)) as Segments | undefined;
    const segments = out && Object.values(out).some((s) => s && Object.keys(s).length) ? out : null;
    return { format, segments, error: null };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (/unknown file format|invalid input/i.test(msg)) {
      return { format, segments: null, error: "This file type isn't supported. The viewer reads JPEG, PNG, WebP, HEIC, AVIF and TIFF images." };
    }
    return { format, segments: null, error: `The metadata couldn't be read: ${msg}` };
  }
}

const RISK_TONE: Record<Risk["level"], string> = { high: "bg-coral", medium: "bg-butter", low: "bg-sky-soft" };

export default function ExifViewer({ initialTab = "summary" }: { initialTab?: "summary" | "tags" }) {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<"summary" | "tags">(initialTab);
  const [previewFailed, setPreviewFailed] = useState(false);

  useEffect(() => () => {
    if (loaded) URL.revokeObjectURL(loaded.url);
  }, [loaded]);

  const open = async (file: File) => {
    setBusy(true);
    setPreviewFailed(false);
    const meta = await readMetadata(file);
    setLoaded({ file, url: URL.createObjectURL(file), ...meta });
    setBusy(false);
  };

  const segments = loaded?.segments ?? null;
  const summary = useMemo(() => (segments ? summarize(segments) : []), [segments]);
  const rows = useMemo(() => (segments ? flattenTags(segments) : []), [segments]);
  const gps = segments ? readGps(segments) : null;
  const risks = useMemo(() => (segments ? assessPrivacy(segments) : []), [segments]);

  if (!loaded) {
    return (
      <div className="w-full space-y-3 text-left">
        <FileDropZone accept={ACCEPT} onFiles={(f) => void open(f[0])} title="Choose a photo" formatsLabel="JPEG · PNG · WebP · HEIC · TIFF · read on this device" disabled={busy} />
        {busy && (
          <p className="flex items-center gap-2 text-sm text-ink-soft">
            <Loader2 size={15} className="animate-spin" /> Reading metadata…
          </p>
        )}
        <Notice>The photo is read in your browser. It isn&apos;t uploaded, and no map or other service is contacted.</Notice>
      </div>
    );
  }

  const { file } = loaded;

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <div className="min-w-0 space-y-3">
        <Panel
          title="Photo"
          actions={
            <SecondaryButton onClick={() => setLoaded(null)} aria-label="Choose another photo">
              Choose another
            </SecondaryButton>
          }
        >
          <div className="kp-checker flex h-[180px] items-center justify-center overflow-hidden rounded-lg border-2 border-ink">
            {previewFailed ? (
              <p className="px-4 text-center text-xs text-ink-soft">Your browser can&apos;t display this format, but its metadata is shown here.</p>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- local object URL preview
              <img src={loaded.url} alt={`Preview of ${file.name}`} className="max-h-full max-w-full object-contain" onError={() => setPreviewFailed(true)} />
            )}
          </div>
          <p className="mt-2 truncate text-sm font-bold text-ink" title={file.name}>
            {file.name}
          </p>
          <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            {loaded.format === "unknown" ? file.type || "unknown type" : loaded.format} · {fmtBytes(file.size)} · {num(rows.length, 0)} tags
          </p>
        </Panel>

        <Panel title="Privacy check">
          {loaded.error ? (
            <Notice tone="error">{loaded.error}</Notice>
          ) : risks.length === 0 ? (
            <p className="flex items-start gap-2 text-sm text-ink">
              <ShieldCheck size={18} className="mt-0.5 shrink-0 text-teal" aria-hidden="true" />
              Nothing revealing found: no location, names, serial numbers or capture dates.
            </p>
          ) : (
            <div className="space-y-2">
              <ul className="kp-scroll max-h-[34vh] space-y-2 overflow-auto pr-1">
                {risks.map((r) => (
                  <li key={r.title} className="rounded-lg border-2 border-ink bg-white p-2.5">
                    <p className="flex items-center gap-2 text-sm font-bold text-ink">
                      <span className={cn("rounded-full border-2 border-ink px-2 py-px font-mono text-[10px] uppercase", RISK_TONE[r.level])}>{r.level}</span>
                      {r.title}
                    </p>
                    <p className="mt-1 text-xs text-ink-soft">{r.detail}</p>
                  </li>
                ))}
              </ul>
              <Link
                href="/exif-remover"
                className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-violet px-4 py-2 font-display text-sm font-bold text-white shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px"
              >
                <ShieldAlert size={16} aria-hidden="true" /> Remove this metadata
              </Link>
            </div>
          )}
        </Panel>
      </div>

      <div className="min-w-0 space-y-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="View">
          <Chip active={tab === "summary"} onClick={() => setTab("summary")}>
            Summary
          </Chip>
          <Chip active={tab === "tags"} onClick={() => setTab("tags")}>
            All tags ({num(rows.length, 0)})
          </Chip>
        </div>

        {!segments && !loaded.error && (
          <Notice>
            This image has no EXIF, XMP, IPTC or GPS metadata. Screenshots, images saved from most websites and photos sent through messaging apps usually
            have it removed already.
          </Notice>
        )}

        {segments && tab === "summary" && (
          <>
            {gps ? (
              <Panel title="Location" actions={<CopyButton text={`${gps.latitude.toFixed(6)}, ${gps.longitude.toFixed(6)}`} label="Copy" />}>
                <div className="flex items-start gap-3">
                  <span className="kp-tile h-9 w-9 shrink-0 bg-coral">
                    <MapPin size={18} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 space-y-1">
                    <p className="font-mono text-sm font-bold text-ink">
                      {gps.latitude.toFixed(6)}, {gps.longitude.toFixed(6)}
                    </p>
                    <p className="font-mono text-xs text-ink-soft">
                      {toDms(gps.latitude, true)} · {toDms(gps.longitude, false)}
                      {gps.altitude !== undefined ? ` · ${num(gps.altitude, 1)} m altitude` : ""}
                    </p>
                    <a href={mapLink(gps)} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 text-xs font-bold text-violet underline">
                      Open in OpenStreetMap <ExternalLink size={12} aria-hidden="true" />
                    </a>
                    <p className="text-[11px] text-ink-muted">Nothing is loaded until you click the link; it opens openstreetmap.org in a new tab.</p>
                  </div>
                </div>
              </Panel>
            ) : (
              <Notice>No GPS coordinates in this photo.</Notice>
            )}
            {summary.length > 0 ? (
              <div className="kp-scroll max-h-[46vh] overflow-auto pr-1">
                <StatGrid items={summary.map((s) => ({ label: s.label, value: s.value }))} />
              </div>
            ) : (
              <Notice>No camera details found. Open All tags to see what the file does contain.</Notice>
            )}
          </>
        )}

        {segments && tab === "tags" && (
          <DataTable
            columns={["Group", "Tag", "Value"]}
            rows={rows.map((r) => [r.segment, r.tag, r.value.length > 160 ? `${r.value.slice(0, 160)}…` : r.value])}
            caption={`${num(rows.length, 0)} tags`}
            csvName={`${file.name.replace(/\.[^.]+$/, "")}-metadata.csv`}
            maxHeight="min(58vh, 560px)"
          />
        )}
      </div>
    </div>
  );
}
