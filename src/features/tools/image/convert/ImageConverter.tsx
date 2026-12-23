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
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const isTarget = (v: string | undefined): v is TargetFormat => v === "jpg" || v === "png" || v === "webp";

/** Batch image format converter: JPG, PNG and WebP out; AVIF, GIF, BMP (and HEIC in Safari) in. */
export default function ImageConverter({ to, from }: { to?: string; from?: string }) {
  const t = useT();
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
      {preset === "image/webp" && !webp && <Notice tone="warning">{t("This browser can't write WebP, so JPG is selected. Use a current Chrome, Edge, Firefox or Safari 17+ to save WebP.")}</Notice>}
      {flattened > 0 && (
        <Warn>
          {flattened === 1
            ? t("1 image has transparent areas. JPG can't store transparency, so they will be filled with the colour above. Choose PNG or WebP to keep them see-through.")
            : t("{count} images have transparent areas. JPG can't store transparency, so they will be filled with the colour above. Choose PNG or WebP to keep them see-through.", { count: flattened })}
        </Warn>
      )}
      {toPngFromJpg && <p className="text-[11px] leading-snug text-ink-muted">{t("PNG is lossless, so a photo saved as PNG is usually several times larger than the JPG. Quality stays the same as the JPG; it can't get better.")}</p>}
      {gifs > 0 && <p className="text-[11px] leading-snug text-ink-muted">{t("Animated GIFs are saved as their first frame.")}</p>}
      {same > 0 && <p className="text-[11px] leading-snug text-ink-muted">{same === 1 ? t("1 image is already {format} and will be re-saved at the quality chosen.", { format: formatLabel(format) }) : t("{count} images are already {format} and will be re-saved at the quality chosen.", { count: same, format: formatLabel(format) })}</p>}
      <p className="text-[11px] leading-snug text-ink-muted">{t("Converted files are drawn fresh from the pixels, so camera details such as GPS location are not copied.")}</p>
      <PrimaryButton onClick={start} disabled={batch.running || !ready.length}>
        {batch.running ? t("Converting…") : batch.items.length > 1 ? t("Convert {count} images to {format}", { count: batch.items.length, format: formatLabel(format) }) : t("Convert to {format}", { format: formatLabel(format) })}
      </PrimaryButton>
    </>
  );

  return (
    <BatchFrame
      hasFiles={batch.items.length > 0}
      accept={ACCEPT}
      title={fromLabel ? t("Choose {format} images", { format: fromLabel }) : msg("Choose images to convert")}
      formatsLabel={msg("JPG · PNG · WebP · AVIF · GIF · BMP · HEIC in Safari")}
      onFiles={batch.add}
      rejectedMessage={msg("not an image this tool can open. Use JPG, PNG, WebP, AVIF, GIF, BMP, or HEIC in Safari.")}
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
              {formatLabel(it.meta.type)} <ArrowRight size={11} aria-label={t("to")} /> <strong>{formatLabel(format)}</strong> · {it.meta.width}×{it.meta.height}
              {it.meta.alpha ? ` · ${t("transparent")}` : ""}
            </span>
          ) : null
        }
      />
    </BatchFrame>
  );
}
