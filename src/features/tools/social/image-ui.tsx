"use client";

import type { AiImage } from "../ai-kit/providers";
import { makeCanvas } from "../design/canvas";
import { fitWithin, safeRect } from "./image-core";
import { IMAGE_SIZES, PLATFORM_NAMES, SIZE_BY_ID, SIZE_PLATFORMS, type ImageSize } from "./platforms";
import { useT } from "@/i18n/client";

/** Browser helpers and small UI pieces shared by the Social image tools. */

/** A downscaled JPEG of the image for a vision model (never the original file). */
export async function imageForAi(img: CanvasImageSource & { naturalWidth?: number; naturalHeight?: number; width: number; height: number }, max = 1024): Promise<AiImage[]> {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const s = fitWithin(w, h, max);
  const { canvas, ctx } = makeCanvas(s.width, s.height);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, s.width, s.height);
  ctx.drawImage(img, 0, 0, s.width, s.height);
  const data = canvas.toDataURL("image/jpeg", 0.82).split(",")[1] ?? "";
  return [{ mediaType: "image/jpeg", data }];
}

/** The preset id from `?size=` in the page URL, if it is a known one. */
export function sizeFromUrl(): string | null {
  if (typeof window === "undefined") return null;
  const id = new URLSearchParams(window.location.search).get("size");
  return id && SIZE_BY_ID.has(id) ? id : null;
}

/** A <select> of every preset, grouped by platform, with a "custom" option. */
export function PresetSelect({ id, value, onChange, allowCustom = true, filter }: { id: string; value: string; onChange: (id: string) => void; allowCustom?: boolean; filter?: (s: ImageSize) => boolean }) {
  const t = useT();
  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full cursor-pointer rounded-lg border-2 border-ink bg-white px-3 py-2 text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
    >
      {SIZE_PLATFORMS.map((p) => {
        const items = IMAGE_SIZES.filter((s) => s.platform === p && (!filter || filter(s)));
        if (!items.length) return null;
        return (
          <optgroup key={p} label={t(PLATFORM_NAMES[p])}>
            {items.map((s) => (
              <option key={s.id} value={s.id}>
                {t(s.label)} · {s.width}×{s.height}
              </option>
            ))}
          </optgroup>
        );
      })}
      {allowCustom && (
        <optgroup label={t("Other")}>
          <option value="custom">{t("Custom size")}</option>
        </optgroup>
      )}
    </select>
  );
}

/**
 * SVG overlay drawn on top of a preview: dims what falls outside the safe
 * area and/or outlines the circle a platform crops profile photos to.
 */
export function GuideOverlay({ width, height, preset, showSafe, showRound }: { width: number; height: number; preset: ImageSize | undefined; showSafe: boolean; showRound: boolean }) {
  const safe = showSafe && preset?.safe ? safeRect(width, height, preset.safe, preset.width, preset.height) : null;
  const round = showRound && preset?.round;
  if (!safe && !round) return null;
  const sw = Math.max(2, Math.min(width, height) / 200);
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
      {safe && (
        <>
          <path
            fillRule="evenodd"
            fill="rgba(26,22,37,0.38)"
            d={`M0 0H${width}V${height}H0Z M${safe.x} ${safe.y}V${safe.y + safe.h}H${safe.x + safe.w}V${safe.y}Z`}
          />
          <rect x={safe.x} y={safe.y} width={safe.w} height={safe.h} fill="none" stroke="#ffd45c" strokeWidth={sw} strokeDasharray={`${sw * 4} ${sw * 3}`} />
        </>
      )}
      {round && (
        <>
          <path fillRule="evenodd" fill="rgba(26,22,37,0.45)" d={`M0 0H${width}V${height}H0Z M${width / 2} ${height / 2} m-${Math.min(width, height) / 2} 0 a${Math.min(width, height) / 2} ${Math.min(width, height) / 2} 0 1 0 ${Math.min(width, height)} 0 a${Math.min(width, height) / 2} ${Math.min(width, height) / 2} 0 1 0 -${Math.min(width, height)} 0Z`} />
          <circle cx={width / 2} cy={height / 2} r={Math.min(width, height) / 2 - sw / 2} fill="none" stroke="#ffd45c" strokeWidth={sw} />
        </>
      )}
    </svg>
  );
}
