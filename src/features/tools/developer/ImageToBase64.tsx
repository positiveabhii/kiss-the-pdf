"use client";

import { useEffect, useMemo, useState } from "react";
import { ImageIcon, X } from "lucide-react";
import { Notice, TextInput, Field } from "@/features/tools/core/ui";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Chip, CopyButton, DownloadButton, Panel, Workbench } from "@/features/tools/kit/ui";
import { bytes as fmtBytes, num } from "@/features/tools/kit/format";
import { base64ToBytes, bytesToBase64, dataUrlBytes, isImageMime, parseDataUrl, sniffFileType } from "./encoding-core";
import { asDirection, clip, OptionsBar, PANE_HEIGHT } from "./encoding-ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { errorText } from "./ui-error";

const ACCEPT = "image/png,image/jpeg,image/gif,image/webp,image/svg+xml,image/bmp,image/x-icon,image/vnd.microsoft.icon,image/avif,.png,.jpg,.jpeg,.gif,.webp,.svg,.bmp,.ico,.avif";
const BIG = 100 * 1024;
const MAX = 25 * 1024 * 1024;

type Img = { name: string; mime: string; bytes: Uint8Array; width: number; height: number };

function measure(src: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve({ width: 0, height: 0 });
    img.src = src;
  });
}

/** Image → Base64 data URI with ready snippets; Base64 → image preview and download. */
export default function ImageToBase64({ mode = "encode" }: { mode?: string }) {
  const t = useT();
  const [dir, setDir] = useState(asDirection(mode));
  return (
    <Workbench className="space-y-3">
      <OptionsBar>
        <SegmentedControl
          label={msg("Direction")}
          size="sm"
          value={dir}
          onChange={setDir}
          options={[
            { value: "encode", label: msg("Image → Base64") },
            { value: "decode", label: msg("Base64 → Image") },
          ]}
        />
        <p className="max-w-md pb-1 text-[11px] text-ink-muted">
          {dir === "encode" ? t("PNG, JPG, GIF, WebP, SVG, BMP, ICO and AVIF. The image never leaves your device.") : t("Paste a data:image URI or bare Base64. The format is detected from the first bytes.")}
        </p>
      </OptionsBar>
      {dir === "encode" ? <Encode /> : <Decode />}
    </Workbench>
  );
}

const TABS = ["Data URI", "CSS", "HTML", "Markdown", "Base64"] as const;
type Tab = (typeof TABS)[number];

function Encode() {
  const t = useT();
  const [img, setImg] = useState<Img | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("Data URI");
  const [alt, setAlt] = useState("");

  const load = async (f: File) => {
    if (f.size > MAX) {
      setError(t("{name} is {size}. Images over {max} make data URIs too large to be useful.", { name: f.name, size: fmtBytes(f.size), max: fmtBytes(MAX) }));
      return;
    }
    const bytes = new Uint8Array(await f.arrayBuffer());
    const sniffed = sniffFileType(bytes);
    const mime = sniffed && isImageMime(sniffed.mime) ? sniffed.mime : f.type;
    if (!isImageMime(mime)) {
      setError(t("{name} doesn't look like an image this tool can embed. Use the Base64 Encoder for other files.", { name: f.name }));
      return;
    }
    const { width, height } = await measure(`data:${mime};base64,${bytesToBase64(bytes)}`);
    setError(null);
    setAlt(f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
    setImg({ name: f.name, mime, bytes, width, height });
  };

  const b64 = useMemo(() => (img ? bytesToBase64(img.bytes) : ""), [img]);
  const uri = img ? `data:${img.mime};base64,${b64}` : "";
  const code: Record<Tab, string> = {
    "Data URI": uri,
    CSS: img ? `.image {\n  background-image: url("${uri}");\n  background-size: contain;\n  background-repeat: no-repeat;${img.width ? `\n  width: ${img.width}px;\n  height: ${img.height}px;` : ""}\n}` : "",
    HTML: img ? `<img src="${uri}"${img.width ? ` width="${img.width}" height="${img.height}"` : ""} alt="${alt.replace(/"/g, "&quot;")}">` : "",
    Markdown: img ? `![${alt.replace(/[[\]]/g, "")}](${uri})` : "",
    Base64: b64,
  };
  const current = code[tab];
  const { shown, clipped } = clip(current, 12000);

  if (!img) {
    return (
      <div className="space-y-3">
        <FileDropZone accept={ACCEPT} onFiles={(fs) => void load(fs[0])} onRejected={(fs) => setError(t("{name} isn't a supported image (PNG, JPG, GIF, WebP, SVG, BMP, ICO or AVIF).", { name: fs[0]?.name ?? t("That file") }))} title={msg("Drop an image")} subtitle={msg("Get a Base64 data URI with CSS, HTML and Markdown snippets")} formatsLabel={msg("PNG · JPG · GIF · WebP · SVG · Converted locally")} />
        {error && <Notice tone="error">{error}</Notice>}
      </div>
    );
  }

  const overhead = img.bytes.length ? Math.round((uri.length / img.bytes.length - 1) * 100) : 0;

  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)]">
      <Panel
        title={msg("Image")}
        className={PANE_HEIGHT}
        bodyClassName="kp-scroll overflow-auto"
        actions={
          <button type="button" onClick={() => setImg(null)} aria-label={t("Remove image")} className="rounded-md p-1.5 text-ink hover:bg-butter-soft">
            <X size={14} />
          </button>
        }
      >
        <div className="space-y-3">
          <div className="kp-checker flex h-40 items-center justify-center overflow-hidden rounded-lg border-2 border-ink">
            {/* eslint-disable-next-line @next/next/no-img-element -- local data URI preview */}
            <img src={uri} alt={alt || img.name} className="max-h-full max-w-full object-contain" />
          </div>
          <p className="break-all text-sm font-bold text-ink">{img.name}</p>
          <dl className="grid grid-cols-2 gap-2">
            <Info label={t("Format")} value={img.mime.replace("image/", "").toUpperCase()} />
            <Info label={t("Dimensions")} value={img.width ? `${img.width} × ${img.height}` : t("Unknown")} />
            <Info label={t("File size")} value={fmtBytes(img.bytes.length)} />
            <Info label="Data URI" value={`${fmtBytes(uri.length)} (+${overhead}%)`} />
          </dl>
          <Field label={msg("Alt text")} htmlFor="img64-alt">
            <TextInput id="img64-alt" value={alt} onChange={(e) => setAlt(e.target.value)} placeholder={t("Describe the image")} />
          </Field>
          {img.bytes.length > BIG && <Notice tone="warning">{t("At {size} this image is large for inlining. Data URIs suit small icons and sprites; bigger images load faster as normal files the browser can cache.", { size: fmtBytes(img.bytes.length) })}</Notice>}
          <FileDropZone compact accept={ACCEPT} onFiles={(fs) => void load(fs[0])} title={msg("Choose another image")} />
          {error && <Notice tone="error">{error}</Notice>}
        </div>
      </Panel>
      <Panel
        className={PANE_HEIGHT}
        bodyClassName="p-0"
        title={
          <span className="flex flex-wrap gap-1.5 normal-case tracking-normal">
            {TABS.map((name) => (
              <Chip key={name} active={name === tab} onClick={() => setTab(name)}>
                {name}
              </Chip>
            ))}
          </span>
        }
        actions={<CopyButton text={current} />}
      >
        <pre className="kp-scroll h-full overflow-auto whitespace-pre-wrap break-all p-3 font-mono text-[12px] leading-relaxed text-ink">
          {shown}
          {clipped && <span className="block pt-2 font-sans text-xs font-bold text-ink-muted">{t("Showing the first {shown} of {total} characters. Copy includes everything.", { shown: num(shown.length), total: num(current.length) })}</span>}
        </pre>
      </Panel>
    </div>
  );
}

function Decode() {
  const t = useT();
  const [input, setInput] = useState("");
  const [dims, setDims] = useState<{ width: number; height: number } | null>(null);

  type Decoded = { ok: true; bytes: Uint8Array; mime: string; ext: string; uri: string } | { ok: false; error: string };
  const result = useMemo((): Decoded | null => {
    if (!input.trim()) return null;
    try {
      const d = parseDataUrl(input);
      const bytes = d ? dataUrlBytes(d) : base64ToBytes(input);
      const sniffed = sniffFileType(bytes);
      const mime = sniffed?.mime ?? d?.mime ?? "";
      if (!isImageMime(mime)) {
        return { ok: false, error: sniffed ? t("This decodes to a {type}, not an image. Use the Base64 Encoder to download it as a file.", { type: t(sniffed.label) }) : t("This decodes fine, but the data isn't a recognised image format (PNG, JPG, GIF, WebP, SVG, BMP, ICO or AVIF).") };
      }
      return { ok: true, bytes, mime, ext: sniffed?.ext ?? mime.split("/")[1].replace("svg+xml", "svg"), uri: `data:${mime};base64,${bytesToBase64(bytes)}` };
    } catch (e) {
      return { ok: false, error: errorText(e, t) };
    }
  }, [input, t]);

  const ok = result?.ok ? result : null;
  const uri = ok?.uri ?? "";
  useEffect(() => {
    let live = true;
    if (uri) void measure(uri).then((d) => live && setDims(d));
    return () => {
      live = false;
    };
  }, [uri]);

  return (
    <div className="space-y-3">
      <div className="grid gap-3 lg:grid-cols-2">
        <Panel title={msg("Base64 or data URI")} bodyClassName="p-0" className={PANE_HEIGHT} actions={<button type="button" onClick={() => setInput("")} disabled={!input} className="rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft disabled:opacity-30">{t("Clear")}</button>}>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            aria-label={t("Base64 or data URI")}
            placeholder="data:image/png;base64,iVBORw0KGgo…"
            className="kp-scroll h-full w-full resize-none bg-white p-3 font-mono text-[12px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none"
          />
        </Panel>
        <Panel
          title={msg("Image")}
          className={PANE_HEIGHT}
          actions={ok ? <DownloadButton data={() => new Blob([ok.bytes as BlobPart], { type: ok.mime })} fileName={`image.${ok.ext}`} label={t("Download .{ext}", { ext: ok.ext })} /> : undefined}
        >
          {ok ? (
            <div className="flex h-full flex-col gap-3">
              <div className="kp-checker flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-lg border-2 border-ink">
                {/* eslint-disable-next-line @next/next/no-img-element -- local data URI preview */}
                <img src={ok.uri} alt={t("Decoded image")} className="max-h-full max-w-full object-contain" />
              </div>
              <dl className="grid grid-cols-3 gap-2">
                <Info label={t("Format")} value={ok.ext.toUpperCase()} />
                <Info label={t("Size")} value={fmtBytes(ok.bytes.length)} />
                <Info label={t("Pixels")} value={dims && dims.width ? `${dims.width} × ${dims.height}` : "…"} />
              </dl>
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-sm text-ink-muted">
              <ImageIcon size={28} aria-hidden="true" />
              {t("The image appears here as soon as the data is valid.")}
            </div>
          )}
        </Panel>
      </div>
      {result && !result.ok && <Notice tone="error">{result.error}</Notice>}
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-lg border-2 border-ink bg-white px-2.5 py-1.5">
      <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-ink-muted">{label}</dt>
      <dd className="break-all text-[13px] font-bold text-ink">{value}</dd>
    </div>
  );
}
