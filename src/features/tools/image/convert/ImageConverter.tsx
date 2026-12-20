"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Notice, PrimaryButton } from "@/features/tools/core/ui";
import { ACCEPT, type OutputFormat } from "../compress/compress-core";
import { canEncodeWebp, drawScaled } from "../shared/image-io";
import { BatchFrame, BatchList, useBatch } from "./batch-ui";
import { assertFits, encode, probeImage, withImage, type ImageMeta } from "./convert-browser";
import { TARGET_MIME, extFor, formatLabel, outName, type TargetFormat } from "./convert-core";
import { OutputControls, Warn, type OutputSettings } from "./output-ui";

const isTarget = (v: string | undefined): v is TargetFormat => v === "jpg" || v === "png" || v === "webp";

/** Batch image format converter: JPG, PNG and WebP out; AVIF, GIF, BMP (and HEIC in Safari) in. */
export default function ImageConverter({ to, from }: { to?: string; from?: string }) {
  const [webp] = useState(() => (typeof document === "undefined" ? true : canEncodeWebp()));
  const batch = useBatch<ImageMeta>(probeImage);
  const preset: OutputFormat = TARGET_MIME[isTarget(to) ? to : "jpg"];
  const [out, setOut] = useState<OutputSettings>({ format: preset === "image/webp" && !webp ? "image/jpeg" : preset, quality: 90, background: "#ffffff" });
  const format = out.format === "keep" ? "image/jpeg" : out.format;
  const key = JSON.stringify([out]);

  const ready = batch.items.filter((it) => it.meta);
  const flattened = format === "image/jpeg" ? ready.filter((it) => it.meta!.alpha).length : 0;
  const same = ready.filter((it) => it.meta!.type === format).length;
  const toPngFromJpg = format === "image/png" && ready.some((it) => it.meta!.type === "image/jpeg");
  const gifs = ready.filter((it) => it.meta!.type === "image/gif").length;
  const fromLabel = from ? formatLabel(from === "jpg" ? "image/jpeg" : `image/${from}`) : "";

  const start = () =>
    batch.run(
      batch.items,
      (it, taken) =>
        withImage(it.file, async (img) => {
          assertFits(it.file.name, img.width, img.height);
          const canvas = drawScaled(img.bitmap, img.width, img.height, format === "image/jpeg" ? out.background : undefined);
          const blob = await encode(canvas, format, out.quality);
          return { blob, name: outName(it.file.name, "", extFor(format), taken), width: img.width, height: img.height };
        }),
      key
    );

  const controls = (
    <>
      <OutputControls idPrefix="ic" value={out} onChange={setOut} webp={webp} allowKeep={false} />
      {preset === "image/webp" && !webp && <Notice tone="warning">This browser can&apos;t write WebP, so JPG is selected. Use a current Chrome, Edge, Firefox or Safari 17+ to save WebP.</Notice>}
      {flattened > 0 && (
        <Warn>
          {flattened === 1 ? "1 image has" : `${flattened} images have`} transparent areas. JPG can&apos;t store transparency, so they will be filled with the colour above. Choose PNG or WebP to keep
          them see-through.
        </Warn>
      )}
      {toPngFromJpg && <p className="text-[11px] leading-snug text-ink-muted">PNG is lossless, so a photo saved as PNG is usually several times larger than the JPG. Quality stays the same as the JPG; it can&apos;t get better.</p>}
      {gifs > 0 && <p className="text-[11px] leading-snug text-ink-muted">Animated GIFs are saved as their first frame.</p>}
      {same > 0 && <p className="text-[11px] leading-snug text-ink-muted">{same === 1 ? "1 image is" : `${same} images are`} already {formatLabel(format)} and will be re-saved at the quality chosen.</p>}
      <p className="text-[11px] leading-snug text-ink-muted">Converted files are drawn fresh from the pixels, so camera details such as GPS location are not copied.</p>
      <PrimaryButton onClick={start} disabled={batch.running || !ready.length}>
        {batch.running ? "Converting…" : `Convert ${batch.items.length > 1 ? `${batch.items.length} images ` : ""}to ${formatLabel(format)}`}
      </PrimaryButton>
    </>
  );

  return (
    <BatchFrame
      hasFiles={batch.items.length > 0}
      accept={ACCEPT}
      title={fromLabel ? `Choose ${fromLabel} images` : "Choose images to convert"}
      formatsLabel="JPG · PNG · WebP · AVIF · GIF · BMP · HEIC in Safari"
      onFiles={batch.add}
      rejectedMessage="not an image this tool can open. Use JPG, PNG, WebP, AVIF, GIF, BMP, or HEIC in Safari."
      controls={controls}
    >
      <BatchList
        items={batch.items}
        currentKey={key}
        zipName={`converted-to-${extFor(format)}.zip`}
        onRemove={batch.remove}
        onClear={batch.clear}
        describe={(it) =>
          it.meta ? (
            <span className="inline-flex items-center gap-1">
              {formatLabel(it.meta.type)} <ArrowRight size={11} aria-label="to" /> <strong>{formatLabel(format)}</strong> · {it.meta.width}×{it.meta.height}
              {it.meta.alpha ? " · transparent" : ""}
            </span>
          ) : null
        }
      />
    </BatchFrame>
  );
}
