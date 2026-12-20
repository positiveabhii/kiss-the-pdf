"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, ScanText, Square, Trash2, Undo2, X } from "lucide-react";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Checkbox, Notice, PrimaryButton, SecondaryButton } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, DownloadButton, Panel } from "@/features/tools/kit/ui";
import { bytes, num } from "@/features/tools/kit/format";
import { AiAssist } from "../../ai-kit/AiAssist";
import { cleanOcrAction, stripFences } from "../../convert/text-ai";
import { SplitTool } from "../../design/design-ui";
import { RASTER_ACCEPT, canvasFits, drawScaled, loadImage } from "../shared/image-io";
import { OCR_LANGS, binarize, confidenceLabel, joinResults, tidyOcrText, toGrayscale, txtName, upscaleFactor } from "./ocr-core";
import { OcrEngineError, explainOcrError, startImageOcr, type ImageOcrEngine, type PageMode } from "./ocr-engine";

type Status = "waiting" | "reading" | "done" | "error";
type Item = { id: number; file: File; url: string; status: Status; text: string; confidence: number; error: string; size: string };

const MAX_FILES = 30;
const plain = (t: string) => <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-ink">{t}</pre>;

let nextId = 1;

/** OCR one or many images in the browser with Tesseract. `preset` tunes the defaults for a variant page. */
export default function ImageToText({ preset }: { preset?: "jpg" | "screenshot" }) {
  const [items, setItems] = useState<Item[]>([]);
  const [languages, setLanguages] = useState<string[]>(["eng"]);
  const [upscale, setUpscale] = useState(true);
  const [gray, setGray] = useState(preset === "jpg");
  const [threshold, setThreshold] = useState(false);
  const [mode, setMode] = useState<PageMode>("auto");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [percent, setPercent] = useState(0);
  const [error, setError] = useState("");
  /** Text after the person's own edits or an applied AI clean-up; null = the OCR result. */
  const [edited, setEdited] = useState<string | null>(null);
  const engine = useRef<{ key: string; engine: ImageOcrEngine } | null>(null);
  const stop = useRef(false);
  const itemsRef = useRef(items);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(
    () => () => {
      engine.current?.engine.terminate();
      for (const i of itemsRef.current) URL.revokeObjectURL(i.url);
    },
    []
  );

  const add = useCallback((files: File[]) => {
    setError("");
    const images = files.filter((f) => f.type.startsWith("image/") || /\.(jpe?g|png|webp|avif|gif|bmp|heic|heif)$/i.test(f.name));
    if (!images.length) return;
    setItems((cur) => {
      const room = MAX_FILES - cur.length;
      if (room <= 0) {
        setError(`Up to ${MAX_FILES} images at a time. Remove some to add more.`);
        return cur;
      }
      if (images.length > room) setError(`Only the first ${room} images were added (up to ${MAX_FILES} at a time).`);
      const added = images.slice(0, room).map((file): Item => ({ id: nextId++, file, url: URL.createObjectURL(file), status: "waiting", text: "", confidence: 0, error: "", size: bytes(file.size) }));
      return [...cur, ...added];
    });
    setEdited(null);
  }, []);

  // Paste screenshots straight from the clipboard (Ctrl/Cmd + V anywhere on the page).
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "TEXTAREA" || target.tagName === "INPUT")) return;
      const files = [...(e.clipboardData?.files ?? [])].filter((f) => f.type.startsWith("image/"));
      if (!files.length) return;
      e.preventDefault();
      const stamp = new Date().toTimeString().slice(0, 8).replace(/:/g, "-");
      add(files.map((f, i) => new File([f], `pasted-${stamp}${files.length > 1 ? `-${i + 1}` : ""}.${f.type.split("/")[1] || "png"}`, { type: f.type })));
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [add]);

  const patch = (id: number, p: Partial<Item>) => setItems((cur) => cur.map((i) => (i.id === id ? { ...i, ...p } : i)));

  const remove = (id: number) =>
    setItems((cur) => {
      const gone = cur.find((i) => i.id === id);
      if (gone) URL.revokeObjectURL(gone.url);
      return cur.filter((i) => i.id !== id);
    });

  const clear = () => {
    for (const i of items) URL.revokeObjectURL(i.url);
    setItems([]);
    setEdited(null);
    setError("");
  };

  const toggleLang = (code: string, on: boolean) => {
    // Keep the list's order: Tesseract treats the first language as the main one.
    const next = OCR_LANGS.map((l) => l.code as string).filter((c) => (c === code ? on : languages.includes(c)));
    if (next.length) setLanguages(next);
  };

  /** Draw the image, enlarged and cleaned up as chosen, ready for the engine. */
  async function prepare(file: File): Promise<HTMLCanvasElement> {
    const img = await loadImage(file);
    try {
      if (!canvasFits(img.width, img.height)) throw new Error(`${file.name} is ${img.width} × ${img.height} px, too large for this browser to read. Crop or resize it first.`);
      let f = upscale ? upscaleFactor(img.width, img.height) : 1;
      while (f > 1 && !canvasFits(img.width * f, img.height * f)) f--;
      const canvas = drawScaled(img.bitmap, img.width * f, img.height * f, "#ffffff");
      if (gray || threshold) {
        const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
        if (threshold) binarize(data.data);
        else toGrayscale(data.data);
        ctx.putImageData(data, 0, 0);
      }
      return canvas;
    } finally {
      img.bitmap.close();
    }
  }

  async function run(onlyWaiting: boolean) {
    const queue = items.filter((i) => !onlyWaiting || i.status === "waiting" || i.status === "error");
    if (!queue.length) return;
    setBusy(true);
    setError("");
    setEdited(null);
    stop.current = false;
    try {
      const key = languages.join("+");
      if (engine.current?.key !== key) {
        engine.current?.engine.terminate();
        engine.current = null;
        engine.current = { key, engine: await startImageOcr(languages, setStatus) };
      }
      const e = engine.current.engine;
      for (let n = 0; n < queue.length; n++) {
        if (stop.current) break;
        const item = queue[n];
        patch(item.id, { status: "reading", error: "" });
        setStatus(`Reading image ${n + 1} of ${queue.length}…`);
        setPercent(0);
        let canvas: HTMLCanvasElement;
        try {
          canvas = await prepare(item.file);
        } catch (err) {
          // A file that can't be opened is reported on its own row; the others still run.
          patch(item.id, { status: "error", error: err instanceof Error ? err.message : String(err) });
          continue;
        }
        const r = await e.recognize(canvas, mode, setPercent);
        canvas.width = canvas.height = 0;
        patch(item.id, { status: "done", text: tidyOcrText(r.text), confidence: r.confidence });
      }
    } catch (err) {
      engine.current?.engine.terminate();
      engine.current = null;
      if (!stop.current) setError(err instanceof OcrEngineError ? err.message : explainOcrError(err).message);
      setItems((cur) => cur.map((i) => (i.status === "reading" ? { ...i, status: "waiting" } : i)));
    } finally {
      setBusy(false);
      setStatus("");
    }
  }

  const cancel = () => {
    stop.current = true;
    engine.current?.engine.terminate();
    engine.current = null;
    setItems((cur) => cur.map((i) => (i.status === "reading" ? { ...i, status: "waiting" } : i)));
  };

  const done = items.filter((i) => i.status === "done");
  const ocrText = joinResults(done.map((i) => ({ name: i.file.name, text: i.text })));
  const text = edited ?? ocrText;
  const pending = items.some((i) => i.status === "waiting" || i.status === "error");
  const low = done.filter((i) => i.text && confidenceLabel(i.confidence).low);
  const empty = done.filter((i) => !i.text.trim());
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  const dropTitle = preset === "screenshot" ? "Drop or paste screenshots" : preset === "jpg" ? "Drop JPG photos or scans" : "Drop images or paste a screenshot";

  return (
    <SplitTool
      wide
      title="Images and options"
      controls={
        <>
          <FileDropZone
            multiple
            compact={items.length > 0}
            accept={`${RASTER_ACCEPT},.heic,.heif,image/heic,image/heif`}
            title={items.length ? "Add more images" : dropTitle}
            subtitle="Or press Ctrl+V / Cmd+V to paste from the clipboard"
            formatsLabel="JPG · PNG · WebP · AVIF · GIF · BMP · Read on your device"
            onFiles={add}
            onRejected={() => setError("Only image files can be read: JPG, PNG, WebP, AVIF, GIF or BMP.")}
          />
          {items.length > 0 && (
            <ul className="kp-scroll max-h-56 space-y-1.5 overflow-auto" aria-label="Images to read">
              {items.map((i) => (
                <li key={i.id} className="flex items-center gap-2 rounded-lg border-2 border-ink bg-cream px-2 py-1.5">
                  {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
                  <img src={i.url} alt="" className="h-9 w-9 shrink-0 rounded border border-ink/30 bg-white object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-ink">{i.file.name}</p>
                    <p className="truncate text-[11px] text-ink-muted">
                      {i.size} ·{" "}
                      {i.status === "waiting"
                        ? "Not read yet"
                        : i.status === "reading"
                          ? "Reading…"
                          : i.status === "error"
                            ? i.error
                            : i.text
                              ? `${num(i.confidence, 0)}% confidence`
                              : "No text found"}
                    </p>
                  </div>
                  {i.status === "reading" ? (
                    <Loader2 size={15} className="shrink-0 animate-spin" aria-label="Reading" />
                  ) : (
                    <button type="button" aria-label={`Remove ${i.file.name}`} disabled={busy} onClick={() => remove(i.id)} className="shrink-0 rounded-md p-1 hover:bg-coral-soft disabled:opacity-40">
                      <X size={14} />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}

          <fieldset className="space-y-1.5">
            <legend className="font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">Language of the text</legend>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1">
              {OCR_LANGS.map((l) => (
                <Checkbox key={l.code} id={`itt-lang-${l.code}`} label={l.label} checked={languages.includes(l.code)} onChange={(on) => toggleLang(l.code, on)} />
              ))}
            </div>
            <p className="text-[11px] text-ink-muted">Pick only the languages in the image: each extra one is slower and can add mistakes. The first time a language is used its data (2–15 MB) is downloaded once and kept by your browser.</p>
          </fieldset>

          <SegmentedControl<PageMode>
            label="Layout"
            size="sm"
            value={mode}
            onChange={setMode}
            options={[
              { value: "auto", label: "Auto (columns, blocks)" },
              { value: "block", label: "One block" },
              { value: "line", label: "Single line" },
            ]}
          />

          <fieldset className="space-y-1.5">
            <legend className="font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">Clean up before reading</legend>
            <div className="flex flex-col gap-1">
              <Checkbox id="itt-upscale" label="Enlarge small images (2× or 3×)" checked={upscale} onChange={setUpscale} />
              <Checkbox id="itt-gray" label="Greyscale" checked={gray} onChange={setGray} />
              <Checkbox id="itt-threshold" label="Black and white (high contrast)" checked={threshold} onChange={setThreshold} />
            </div>
            <p className="text-[11px] text-ink-muted">Enlarging helps screenshots and small crops. Black and white helps faded scans and dark-mode screenshots; turn it off for photos with shadows.</p>
          </fieldset>

          <div className="flex flex-wrap gap-2">
            {busy ? (
              <SecondaryButton onClick={cancel}>
                <Square size={13} /> Stop
              </SecondaryButton>
            ) : (
              <>
                <PrimaryButton disabled={!items.length} onClick={() => void run(pending)}>
                  <ScanText size={16} /> {pending || !done.length ? "Extract text" : "Read again with these options"}
                </PrimaryButton>
                {items.length > 0 && (
                  <SecondaryButton onClick={clear}>
                    <Trash2 size={13} /> Clear all
                  </SecondaryButton>
                )}
              </>
            )}
          </div>
          {!busy && done.length > 0 && pending && (
            <button type="button" className="text-xs font-bold text-violet underline" onClick={() => void run(false)}>
              Read every image again
            </button>
          )}
        </>
      }
    >
      {error && <Notice tone="error">{error}</Notice>}
      {busy && (
        <Notice>
          <span className="inline-flex items-center gap-2">
            <Loader2 size={13} className="animate-spin" aria-hidden="true" />
            {status} {percent > 0 && percent < 100 ? `${percent}%` : ""}
          </span>
        </Notice>
      )}
      <Panel
        title={done.length ? `Recognised text · ${words.toLocaleString()} words` : "Recognised text"}
        bodyClassName="space-y-2"
        actions={
          text ? (
            <>
              <CopyButton text={text} label="Copy text" />
              <DownloadButton data={text} fileName={txtName(done.map((i) => i.file.name))} label=".txt" />
            </>
          ) : undefined
        }
      >
        {done.length === 0 ? (
          <p className="py-10 text-center text-sm text-ink-muted">
            {items.length ? "Choose the language and click Extract text." : "Add a photo, scan or screenshot. The text appears here, ready to copy or download."}
          </p>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <AiAssist
                title="AI for recognised text"
                actions={[{ ...cleanOcrAction(text, languages), apply: (t: string) => setEdited(stripFences(t)), applyLabel: "Use the cleaned text", render: plain }]}
              />
              {edited !== null && (
                <SecondaryButton onClick={() => setEdited(null)}>
                  <Undo2 size={13} /> Back to the OCR result
                </SecondaryButton>
              )}
              <span className="text-[11px] text-ink-muted">
                {done.length} of {items.length} {items.length === 1 ? "image" : "images"} read · {text.length.toLocaleString()} characters{edited !== null ? " · edited" : ""}
              </span>
            </div>
            <label htmlFor="itt-text" className="sr-only">
              Recognised text (you can edit it)
            </label>
            <textarea
              id="itt-text"
              value={text}
              onChange={(e) => setEdited(e.target.value)}
              spellCheck={false}
              className="kp-scroll h-[min(52vh,460px)] w-full resize-y rounded-lg border-2 border-ink bg-white p-3 font-mono text-xs leading-relaxed text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
            />
            {low.length > 0 && (
              <Notice tone="warning">
                {low.map((i) => i.file.name).join(", ")} {low.length === 1 ? "was" : "were"} hard to read ({confidenceLabel(Math.min(...low.map((i) => i.confidence))).label}). A sharper, straight-on image, the right language or the Black and white option usually helps.
              </Notice>
            )}
            {empty.length > 0 && (
              <Notice tone="warning">
                No text was found in {empty.map((i) => i.file.name).join(", ")}. Check the language, try the Black and white option, or crop to the area with text.
              </Notice>
            )}
            <p className="text-[11px] text-ink-muted">OCR can misread characters such as 0 and O or 1 and l. Check names, amounts and IDs against the image before relying on them. You can edit the text above before copying.</p>
          </>
        )}
      </Panel>
    </SplitTool>
  );
}
