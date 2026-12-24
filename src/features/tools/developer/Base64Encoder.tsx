"use client";

import { useCallback, useMemo, useState } from "react";
import { FileUp, X } from "lucide-react";
import { Checkbox, Field, Notice, Select } from "@/features/tools/core/ui";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { CopyButton, DownloadButton, Panel, Workbench } from "@/features/tools/kit/ui";
import { bytes as fmtBytes, num } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import {
  base64ToBytes,
  bytesToBase64,
  dataUrlBytes,
  isImageMime,
  parseDataUrl,
  sniffFileType,
  utf8Bytes,
  utf8Text,
  type Base64Options,
} from "./encoding-core";
import { asDirection, clip, OptionsBar, PANE_HEIGHT, SwapButton, useSwap } from "./encoding-ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { errorText } from "./ui-error";

type Source = "text" | "file";
type Wrap = "0" | "76" | "64";

const MAX_FILE = 100 * 1024 * 1024;
const SAMPLE_TEXT = "Hello, wörld! Base64 keeps bytes safe in text: { \"id\": 42 }";

/** Bytes from pasted Base64 or a data: URL. */
function decodeInput(input: string): { bytes: Uint8Array; mime?: string } {
  const d = parseDataUrl(input);
  if (d) return { bytes: dataUrlBytes(d), mime: d.mime };
  return { bytes: base64ToBytes(input) };
}

/** Encode and decode Base64 for text and files (standard, URL-safe, MIME, data URLs). */
export default function Base64Encoder({ mode = "encode" }: { mode?: string }) {
  const t = useT();
  const { dir, setDir, seed, record, swap } = useSwap(asDirection(mode));
  const [source, setSource] = useState<Source>("text");
  const [urlSafe, setUrlSafe] = useState(false);
  const [padding, setPadding] = useState(true);
  const [wrap, setWrap] = useState<Wrap>("0");
  const [asDataUrl, setAsDataUrl] = useState(false);

  const opts: Base64Options = useMemo(() => ({ urlSafe, padding, wrap: asDataUrl ? 0 : Number(wrap) }), [urlSafe, padding, wrap, asDataUrl]);

  const transform = useCallback(
    (input: string) => {
      if (dir === "encode") {
        const raw = utf8Bytes(input);
        const b64 = bytesToBase64(raw, opts);
        const out = asDataUrl ? `data:text/plain;charset=utf-8;base64,${b64}` : b64;
        return { output: record(out), note: t("{size} of UTF-8 → {count} Base64 characters (+{percent}%).", { size: fmtBytes(raw.length), count: num(b64.length), percent: String(raw.length ? Math.round((b64.length / raw.length - 1) * 100) : 0) }) };
      }
      let bytes: Uint8Array;
      try {
        bytes = decodeInput(input).bytes;
      } catch (e) {
        throw new Error(errorText(e, t));
      }
      const { text, valid } = utf8Text(bytes);
      if (!valid) {
        const type = sniffFileType(bytes);
        return {
          output: record(text),
          warning: type
            ? t("This decodes to {size} of binary data (looks like a {type}), not UTF-8 text. Switch Input to File to preview and download it.", { size: fmtBytes(bytes.length), type: t(type.label) })
            : t("This decodes to {size} of binary data, not UTF-8 text. Switch Input to File to preview and download it.", { size: fmtBytes(bytes.length) }),
        };
      }
      return { output: record(text), note: t("Decoded {size}.", { size: fmtBytes(bytes.length) }) };
    },
    [dir, opts, asDataUrl, record, t]
  );

  const options = (
    <>
      <SegmentedControl
        label={msg("Direction")}
        size="sm"
        value={dir}
        onChange={setDir}
        options={[
          { value: "encode", label: msg("Encode") },
          { value: "decode", label: msg("Decode") },
        ]}
      />
      <SegmentedControl
        label={dir === "encode" ? msg("Input") : msg("Output")}
        size="sm"
        value={source}
        onChange={setSource}
        options={[
          { value: "text", label: msg("Text") },
          { value: "file", label: msg("File") },
        ]}
      />
      {dir === "encode" && (
        <>
          <Field label={msg("Line breaks")} htmlFor="b64-wrap">
            <Select
              id="b64-wrap"
              value={wrap}
              onChange={setWrap}
              options={[
                { value: "0", label: msg("None (one line)") },
                { value: "76", label: msg("Every 76 (MIME)") },
                { value: "64", label: msg("Every 64 (PEM)") },
              ]}
            />
          </Field>
          <div className="flex flex-wrap gap-x-4 gap-y-2 pb-2">
            <Checkbox id="b64-urlsafe" label={msg("URL-safe (- _)")} checked={urlSafe} onChange={setUrlSafe} />
            <Checkbox id="b64-pad" label={msg("= padding")} checked={padding} onChange={setPadding} />
            <Checkbox id="b64-dataurl" label={msg("Data URL")} checked={asDataUrl} onChange={setAsDataUrl} />
          </div>
        </>
      )}
      {dir === "decode" && <p className="max-w-[16rem] pb-1 text-[11px] text-ink-muted">{t("Accepts standard or URL-safe Base64, with or without padding, line breaks or a data: prefix.")}</p>}
      {source === "text" && <SwapButton onClick={swap} />}
    </>
  );

  if (source === "file") {
    return (
      <Workbench className="space-y-3">
        <OptionsBar>{options}</OptionsBar>
        {dir === "encode" ? <EncodeFile opts={opts} asDataUrl={asDataUrl} /> : <DecodeFile />}
      </Workbench>
    );
  }

  return (
    <TextTransformTool
      key={seed.key}
      initialInput={seed.input}
      transform={transform}
      sample={dir === "encode" ? SAMPLE_TEXT : bytesToBase64(utf8Bytes(SAMPLE_TEXT))}
      inputLabel={dir === "encode" ? msg("Text") : "Base64"}
      outputLabel={dir === "encode" ? (asDataUrl ? msg("Data URL") : "Base64") : msg("Text")}
      inputPlaceholder={dir === "encode" ? msg("Type or paste text…") : msg("Paste Base64 or a data: URL…")}
      outputFileName={dir === "encode" ? "base64.txt" : "decoded.txt"}
      acceptFile=".txt,.b64,.json,.csv,.xml,.html,.md,text/*"
      options={options}
    />
  );
}

function EncodeFile({ opts, asDataUrl }: { opts: Base64Options; asDataUrl: boolean }) {
  const t = useT();
  const [file, setFile] = useState<{ name: string; type: string; bytes: Uint8Array } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async (f: File) => {
    if (f.size > MAX_FILE) {
      setError(t("{name} is {size}. Base64 in a browser tab works best under {max}; larger files can freeze the page.", { name: f.name, size: fmtBytes(f.size), max: fmtBytes(MAX_FILE) }));
      return;
    }
    setError(null);
    setFile({ name: f.name, type: f.type || sniffFileType(new Uint8Array(await f.slice(0, 512).arrayBuffer()))?.mime || "application/octet-stream", bytes: new Uint8Array(await f.arrayBuffer()) });
  };

  const output = useMemo(() => {
    if (!file) return "";
    const b64 = bytesToBase64(file.bytes, opts);
    return asDataUrl ? `data:${file.type};base64,${b64}` : b64;
  }, [file, opts, asDataUrl]);
  const { shown, clipped } = clip(output);

  if (!file) {
    return (
      <div className="space-y-3">
        <FileDropZone accept="" onFiles={(fs) => void load(fs[0])} title={msg("Drop any file")} subtitle={msg("Images, PDFs, fonts, certificates, ZIPs…")} formatsLabel={msg("Any file type · Encoded in your browser")} />
        {error && <Notice tone="error">{error}</Notice>}
      </div>
    );
  }

  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <Panel
        title={msg("File")}
        actions={
          <button type="button" onClick={() => setFile(null)} aria-label={t("Remove file")} className="rounded-md p-1.5 text-ink hover:bg-butter-soft">
            <X size={14} />
          </button>
        }
      >
        <div className="space-y-3">
          <p className="break-all font-display text-base font-extrabold text-ink">{file.name}</p>
          <dl className="grid grid-cols-2 gap-2 text-sm">
            <Info label={t("Type")} value={file.type} />
            <Info label={t("Size")} value={fmtBytes(file.bytes.length)} />
            <Info label={t("Base64 length")} value={t("{count} chars", { count: num(output.length) })} />
            <Info label={t("Overhead")} value={file.bytes.length ? `+${Math.round((output.length / file.bytes.length - 1) * 100)}%` : "0%"} />
          </dl>
          {isImageMime(file.type) && (
            <div className="kp-checker flex h-32 items-center justify-center overflow-hidden rounded-lg border-2 border-ink">
              {/* eslint-disable-next-line @next/next/no-img-element -- local data URL preview */}
              <img src={`data:${file.type};base64,${bytesToBase64(file.bytes)}`} alt={t("Preview of {name}", { name: file.name })} className="max-h-full max-w-full object-contain" />
            </div>
          )}
          <FileDropZone compact accept="" onFiles={(fs) => void load(fs[0])} title={msg("Choose another file")} />
          {error && <Notice tone="error">{error}</Notice>}
        </div>
      </Panel>
      <Panel
        title={asDataUrl ? msg("Data URL") : "Base64"}
        bodyClassName="p-0"
        className={PANE_HEIGHT}
        actions={
          <>
            <DownloadButton data={output} fileName={`${file.name}.b64.txt`} />
            <CopyButton text={output} />
          </>
        }
      >
        <pre className="kp-scroll h-full overflow-auto whitespace-pre-wrap break-all p-3 font-mono text-[12px] leading-relaxed text-ink">
          {shown}
          {clipped && <span className="block pt-2 font-sans text-xs font-bold text-ink-muted">{t("Showing the first {shown} of {total} characters. Copy and Download include everything.", { shown: num(shown.length), total: num(output.length) })}</span>}
        </pre>
      </Panel>
    </div>
  );
}

function DecodeFile() {
  const t = useT();
  const [input, setInput] = useState("");
  type Decoded = { ok: true; bytes: Uint8Array; type: string; ext: string; label: string } | { ok: false; error: string };
  const result = useMemo((): Decoded | null => {
    if (!input.trim()) return null;
    try {
      const { bytes, mime } = decodeInput(input);
      const sniffed = sniffFileType(bytes);
      const type = sniffed?.mime ?? mime ?? (utf8Text(bytes).valid ? "text/plain" : "application/octet-stream");
      const ext = sniffed?.ext ?? (type === "text/plain" ? "txt" : "bin");
      return { ok: true, bytes, type, ext, label: sniffed?.label ?? (type === "text/plain" ? msg("Plain text") : mime ?? msg("Unknown binary data")) };
    } catch (e) {
      return { ok: false, error: errorText(e, t) };
    }
  }, [input, t]);

  const ok = result?.ok ? result : null;

  return (
    <div className="space-y-3">
      <div className="grid gap-3 lg:grid-cols-2">
        <Panel title="Base64" bodyClassName="p-0" className={PANE_HEIGHT}>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            aria-label={t("Base64 to decode")}
            placeholder={t("Paste Base64 or a data: URL. The file type is detected from its first bytes.")}
            className="kp-scroll h-full w-full resize-none bg-white p-3 font-mono text-[12px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none"
          />
        </Panel>
        <Panel
          title={msg("File")}
          className={PANE_HEIGHT}
          actions={ok ? <DownloadButton data={() => new Blob([ok.bytes as BlobPart], { type: ok.type })} fileName={`decoded.${ok.ext}`} label={t("Download .{ext}", { ext: ok.ext })} /> : undefined}
        >
          {ok ? (
            <div className="flex h-full flex-col gap-3">
              <dl className="grid grid-cols-2 gap-2 text-sm">
                <Info label={t("Detected")} value={t(ok.label)} />
                <Info label={t("Size")} value={fmtBytes(ok.bytes.length)} />
              </dl>
              <FilePreview bytes={ok.bytes} type={ok.type} />
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-sm text-ink-muted">
              <FileUp size={28} aria-hidden="true" />
              {t("The decoded file appears here, ready to download.")}
            </div>
          )}
        </Panel>
      </div>
      {result && !result.ok && <Notice tone="error">{result.error}</Notice>}
    </div>
  );
}

function FilePreview({ bytes, type }: { bytes: Uint8Array; type: string }) {
  const t = useT();
  if (isImageMime(type)) {
    return (
      <div className="kp-checker flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-lg border-2 border-ink">
        {/* eslint-disable-next-line @next/next/no-img-element -- local data URL preview */}
        <img src={`data:${type};base64,${bytesToBase64(bytes)}`} alt={t("Decoded image")} className="max-h-full max-w-full object-contain" />
      </div>
    );
  }
  const { text, valid } = utf8Text(bytes.subarray(0, 4000));
  if (valid || type.startsWith("text/") || type.includes("json") || type.includes("xml")) {
    return <pre className={cn("kp-scroll min-h-0 flex-1 overflow-auto whitespace-pre-wrap break-all rounded-lg border-2 border-ink bg-cream p-2 font-mono text-[12px] text-ink")}>{text}</pre>;
  }
  return <p className="text-sm text-ink-soft">{t("No preview for this file type. Download it to open it in the right app.")}</p>;
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-lg border-2 border-ink bg-white px-2.5 py-1.5">
      <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-ink-muted">{label}</dt>
      <dd className="break-all text-[13px] font-bold text-ink">{value}</dd>
    </div>
  );
}

