"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDownUp, Pause, Play } from "lucide-react";
import { Checkbox, Field, Notice, NumberInput, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Panel, downloadFile } from "@/features/tools/kit/ui";
import { bytes } from "@/features/tools/kit/format";
import { ColorField, SmallButton, SplitTool } from "../../design/design-ui";
import { ErrorText } from "../../design/icon-ui";
import { makeCanvas } from "../shared/image-io";
import { PHOTO_ACCEPT, PhotoList, previewStyle, usePasteImages, usePhotos } from "./compose-ui";
import { containRect, coverCrop } from "./geometry";
import { MAX_FRAMES, fpsLabel, frameDelays, frameSize, gifDelay, repeatValue, totalDuration, type FrameShape, type Loop } from "./gif-timing";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { errorText } from "../shared/user-error";

type Fit = "contain" | "cover";

function drawFrame(ctx: CanvasRenderingContext2D, bmp: ImageBitmap, W: number, H: number, fit: Fit, bg: string) {
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  if (fit === "cover") {
    const c = coverCrop(bmp.width, bmp.height, W, H);
    ctx.drawImage(bmp, c.x, c.y, c.w, c.h, 0, 0, W, H);
  } else {
    const r = containRect(bmp.width, bmp.height, W, H);
    ctx.drawImage(bmp, r.x, r.y, r.w, r.h);
  }
}

const yieldToUi = () => new Promise<void>((r) => setTimeout(r, 0));

/** Turns several images into an animated GIF in the browser, with frame order, timing, loop and size controls. */
export default function GifMaker() {
  const t = useT();
  const { photos, errors, loading, add, remove, move, reverse, clear } = usePhotos(MAX_FRAMES);
  const [delays, setDelays] = useState<Record<string, number>>({});
  const [globalDelay, setGlobalDelay] = useState(500);
  const [perFrame, setPerFrame] = useState(false);
  const [loop, setLoop] = useState<Loop>("forever");
  const [extra, setExtra] = useState(2);
  const [width, setWidth] = useState(480);
  const [shape, setShape] = useState<FrameShape>("first");
  const [fit, setFit] = useState<Fit>("contain");
  const [bg, setBg] = useState("#ffffff");
  const [colors, setColors] = useState("256");
  const [palette, setPalette] = useState<"frame" | "global">("frame");
  const [playing, setPlaying] = useState(true);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [gif, setGif] = useState<{ url: string; size: number; blob: Blob } | null>(null);
  const ref = useRef<HTMLCanvasElement>(null);
  const cancel = useRef(false);

  usePasteImages((f) => void add(f));

  const size = frameSize(width, shape, photos[0]);
  const W = size.width;
  const H = size.height;
  const frameMs = useMemo(() => frameDelays(photos.map((p) => delays[p.id]), globalDelay, perFrame), [photos, delays, globalDelay, perFrame]);
  const total = totalDuration(frameMs);
  const heavy = photos.length * W * H > 60_000_000;

  // Old result no longer matches once anything changes.
  const signature = `${photos.map((p) => p.id).join(",")}|${frameMs.join(",")}|${loop}|${extra}|${W}x${H}|${fit}|${bg}|${colors}|${palette}`;
  const [madeFor, setMadeFor] = useState("");
  const stale = !!gif && madeFor !== signature;

  useEffect(
    () => () => {
      if (gif) URL.revokeObjectURL(gif.url);
    },
    [gif]
  );

  // Animated preview straight from the decoded images.
  useEffect(() => {
    const c = ref.current;
    if (!c || !photos.length) return;
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    let i = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tick = () => {
      drawFrame(ctx, photos[i].bitmap, W, H, fit, bg);
      if (!playing || photos.length < 2) return;
      timer = setTimeout(() => {
        i = (i + 1) % photos.length;
        tick();
      }, frameMs[i]);
    };
    tick();
    return () => clearTimeout(timer);
  }, [photos, W, H, fit, bg, playing, frameMs]);

  const encode = async () => {
    if (photos.length < 2) {
      setError(t("Add at least two images to make an animation."));
      return;
    }
    setBusy(true);
    setError("");
    cancel.current = false;
    try {
      const { GIFEncoder, quantize, applyPalette } = await import("gifenc");
      const max = Number(colors);
      const canvas = makeCanvas(W, H);
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) throw new Error(t("This browser couldn't create a drawing canvas."));
      let shared: number[][] | undefined;
      if (palette === "global") {
        // One palette from a small copy of (up to 60) frames: consistent colours, smaller file.
        setProgress(t("Choosing colours…"));
        const sw = Math.min(W, 96);
        const sh = Math.max(1, Math.round((H * sw) / W));
        const sample = makeCanvas(sw, sh);
        const sctx = sample.getContext("2d", { willReadFrequently: true })!;
        const step = Math.max(1, Math.ceil(photos.length / 60));
        const parts: Uint8ClampedArray[] = [];
        for (let i = 0; i < photos.length; i += step) {
          drawFrame(sctx, photos[i].bitmap, sw, sh, fit, bg);
          parts.push(sctx.getImageData(0, 0, sw, sh).data);
        }
        const all = new Uint8ClampedArray(parts.reduce((n, p) => n + p.length, 0));
        parts.reduce((o, p) => (all.set(p, o), o + p.length), 0);
        shared = quantize(all, max);
      }
      const enc = GIFEncoder();
      const repeat = repeatValue(loop, extra);
      for (let i = 0; i < photos.length; i++) {
        if (cancel.current) throw new Error(t("Stopped."));
        setProgress(t("Frame {current} of {total}…", { current: i + 1, total: photos.length }));
        await yieldToUi();
        drawFrame(ctx, photos[i].bitmap, W, H, fit, bg);
        const data = ctx.getImageData(0, 0, W, H).data;
        const pal = shared ?? quantize(data, max);
        const index = applyPalette(data, pal);
        enc.writeFrame(index, W, H, { palette: i === 0 || !shared ? pal : undefined, delay: frameMs[i], repeat });
      }
      enc.finish();
      const blob = new Blob([enc.bytes() as BlobPart], { type: "image/gif" });
      setGif({ url: URL.createObjectURL(blob), size: blob.size, blob });
      setMadeFor(signature);
      setProgress("");
    } catch (e) {
      setProgress("");
      setError(errorText(e, t, msg("The GIF couldn't be made.")));
    } finally {
      setBusy(false);
    }
  };

  return (
    <SplitTool
      wide
      controls={
        <>
          <FileDropZone
            compact={photos.length > 0}
            multiple
            accept={PHOTO_ACCEPT}
            title={photos.length ? msg("Add more frames") : msg("Choose images for the GIF")}
            subtitle={msg("Each image becomes one frame. Drop several, click to browse, or paste.")}
            onFiles={(f) => void add(f)}
            onRejected={(f) => f.length && setError(t("{name}: not an image this tool can open.", { name: f.map((x) => x.name).join(", ") }))}
          />
          {loading && <p className="text-xs text-ink-muted">{t("Opening images…")}</p>}
          {errors.map((m) => (
            <ErrorText key={m}>{m}</ErrorText>
          ))}
          {photos.length > 0 && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-auto font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("Frames · {count}", { count: photos.length })}</span>
                <SmallButton onClick={reverse}>
                  <ArrowDownUp size={12} aria-hidden="true" /> {t("Reverse")}
                </SmallButton>
                <SmallButton onClick={() => (clear(), setDelays({}))}>{t("Clear all")}</SmallButton>
              </div>
              <div className="kp-scroll max-h-[280px] overflow-auto pr-1">
                <PhotoList
                  photos={photos}
                  onMove={move}
                  onRemove={remove}
                  layout="list"
                  label={msg("Frames in order")}
                  extra={
                    perFrame
                      ? (p, i) => (
                          <label className="mt-0.5 flex items-center gap-1 text-[10px] font-semibold text-ink-soft">
                            {t("Delay")}
                            <input
                              type="number"
                              min={20}
                              step={10}
                              aria-label={t("Delay for frame {number} in milliseconds", { number: i + 1 })}
                              value={delays[p.id] ?? globalDelay}
                              onChange={(e) => {
                                const v = parseFloat(e.target.value);
                                if (!Number.isNaN(v)) setDelays((d) => ({ ...d, [p.id]: v }));
                              }}
                              className="w-16 rounded border-2 border-ink px-1 py-0.5 font-mono text-[11px]"
                            />
                            ms
                          </label>
                        )
                      : undefined
                  }
                />
              </div>
            </div>
          )}
          <Field label={perFrame ? msg("Default delay per frame (ms)") : msg("Delay per frame (ms)")} htmlFor="gm-delay" hint={t("{fps}. GIF timing is in steps of 10 ms; 20 ms is the shortest that plays reliably.", { fps: fpsLabel(globalDelay) })}>
            <NumberInput id="gm-delay" value={globalDelay} min={20} max={60000} step={10} onChange={(v) => setGlobalDelay(gifDelay(v))} />
          </Field>
          <Checkbox id="gm-per" label={msg("Set a delay for each frame")} checked={perFrame} onChange={setPerFrame} />
          <SegmentedControl
            label={msg("Loop")}
            size="sm"
            value={loop}
            onChange={setLoop}
            options={[
              { value: "forever", label: msg("Forever") },
              { value: "once", label: msg("Play once") },
              { value: "count", label: msg("Repeat") },
            ]}
          />
          {loop === "count" && (
            <Field label={msg("Extra loops after the first play")} htmlFor="gm-extra">
              <NumberInput id="gm-extra" value={extra} min={1} max={100} onChange={(v) => setExtra(Math.max(1, Math.min(100, Math.round(v))))} />
            </Field>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Field label={msg("Width (px)")} htmlFor="gm-width">
              <NumberInput id="gm-width" value={width} min={16} max={2000} step={10} onChange={(v) => setWidth(Math.max(16, Math.min(2000, Math.round(v))))} />
            </Field>
            <Field label={msg("Shape")} htmlFor="gm-shape">
              <Select
                id="gm-shape"
                value={shape}
                onChange={setShape}
                options={[
                  { value: "first", label: msg("Like the first image") },
                  { value: "1:1", label: msg("Square 1:1") },
                  { value: "4:5", label: msg("Portrait 4:5") },
                  { value: "16:9", label: msg("Wide 16:9") },
                  { value: "9:16", label: msg("Tall 9:16") },
                ]}
              />
            </Field>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[240, 320, 480, 640, 800].map((w) => (
              <SmallButton key={w} active={width === w} onClick={() => setWidth(w)}>
                {w} px
              </SmallButton>
            ))}
          </div>
          <SegmentedControl
            label={msg("Images that don't match the shape")}
            size="sm"
            value={fit}
            onChange={setFit}
            options={[
              { value: "contain", label: msg("Fit inside (add background)") },
              { value: "cover", label: msg("Crop to fill") },
            ]}
          />
          {fit === "contain" && <ColorField id="gm-bg" label={t("Background colour")} value={bg} onChange={setBg} />}
          <div className="grid grid-cols-2 gap-3">
            <Field label={msg("Colours per frame")} htmlFor="gm-colors" hint={msg("Fewer colours, smaller file.")}>
              <Select
                id="gm-colors"
                value={colors}
                onChange={setColors}
                options={[
                  { value: "256", label: msg("256 (most)") },
                  { value: "128", label: "128" },
                  { value: "64", label: "64" },
                  { value: "32", label: "32" },
                ]}
              />
            </Field>
            <Field label={msg("Palette")} htmlFor="gm-palette">
              <Select
                id="gm-palette"
                value={palette}
                onChange={setPalette}
                options={[
                  { value: "frame", label: msg("Per frame (best colour)") },
                  { value: "global", label: msg("Shared (smaller file)") },
                ]}
              />
            </Field>
          </div>
        </>
      }
    >
      <Panel
        title={photos.length ? t("Preview · {size} · {count} frames · {seconds} s", { size: `${W}×${H}`, count: photos.length, seconds: (total / 1000).toFixed(total < 10000 ? 2 : 1) }) : msg("Preview")}
        bodyClassName="bg-cream p-2"
        actions={
          photos.length > 1 ? (
            <SmallButton onClick={() => setPlaying((p) => !p)} ariaLabel={playing ? t("Pause preview") : t("Play preview")}>
              {playing ? <Pause size={12} aria-hidden="true" /> : <Play size={12} aria-hidden="true" />} {playing ? t("Pause") : t("Play")}
            </SmallButton>
          ) : undefined
        }
      >
        {photos.length ? (
          <div className="flex justify-center">
            <div style={previewStyle(W, H, 50)}>
              <canvas ref={ref} role="img" aria-label={t("Animation preview")} className="block h-full w-full border-2 border-ink" />
            </div>
          </div>
        ) : (
          <p className="p-8 text-center text-sm text-ink-muted">{t("Add two or more images to preview the animation.")}</p>
        )}
      </Panel>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void encode()}
          disabled={busy || photos.length < 2}
          className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-ink bg-violet px-4 py-2 font-display text-sm font-bold text-white shadow-chunky-sm disabled:cursor-not-allowed disabled:opacity-40"
        >
          {busy ? t("Making GIF…") : gif && !stale ? t("Make GIF again") : t("Make GIF")}
        </button>
        {busy && <SmallButton onClick={() => (cancel.current = true)}>{t("Stop")}</SmallButton>}
        {gif && !busy && (
          <SmallButton onClick={() => downloadFile(gif.blob, `animation-${photos.length}-frames-${W}x${H}.gif`, "image/gif")}>{t("Download GIF")} · {bytes(gif.size)}</SmallButton>
        )}
        <span className="min-w-0 flex-1 text-[11px] text-ink-muted" aria-live="polite">
          {progress || (stale ? t("Settings changed since this GIF was made. Make it again to update it.") : "")}
        </span>
      </div>
      {heavy && !gif && <Notice tone="warning">{t("That is a lot of pixels ({count} frames at {size}). Encoding may take a minute; a smaller width is much faster and smaller.", { count: photos.length, size: `${W}×${H}` })}</Notice>}
      {gif && (
        <Panel title={t("Your GIF · {size}", { size: bytes(gif.size) })} bodyClassName="flex justify-center bg-cream p-2">
          {/* eslint-disable-next-line @next/next/no-img-element -- the GIF just made, from a local object URL */}
          <img src={gif.url} alt={t("The animated GIF you made")} className="max-h-[40dvh] max-w-full border-2 border-ink" />
        </Panel>
      )}
      <Notice>
        {t("GIF can hold at most 256 colours per frame and this encoder doesn't dither, so smooth photo gradients can show bands. The file grows with width × height × frames: halve the width and it is about four times smaller.")}
      </Notice>
      <ErrorText>{error}</ErrorText>
    </SplitTool>
  );
}
