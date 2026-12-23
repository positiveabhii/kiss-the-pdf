"use client";

import { useState } from "react";

import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { formatFileSize } from "@/features/pdf/utils/format-file-size";
import type { CompressionMode } from "@/features/pdf/engine/operations/compress";

import { SimplePdfTool } from "../core/SimplePdfTool";
import { outputName } from "../core/pdf-io";
import { Field, Notice, NumberInput, OptionsPanel } from "../core/ui";
import { compressSafely } from "./ops/compress";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const MODES: { value: CompressionMode; label: string; hint: string }[] = [
  {
    value: "maximum-quality",
    label: msg("Best quality"),
    hint: msg("Lossless: rewrites the file structure more compactly. Images are untouched."),
  },
  {
    value: "balanced",
    label: msg("Balanced"),
    hint: msg("Re-encodes JPEG photos at high quality, keeping their resolution."),
  },
  {
    value: "smaller",
    label: msg("Smaller"),
    hint: msg("Re-encodes JPEG photos at medium quality and about 150 dpi. Text and vector graphics stay sharp."),
  },
  {
    value: "target-size",
    label: msg("Target size"),
    hint: msg("Steps image quality down until the file fits, within limits that keep it readable."),
  },
];

type Props = {
  /** Preset from a landing page such as /compress-pdf-to-100kb. */
  initialMode?: CompressionMode;
  initialTargetKb?: number;
};

export default function CompressPdf({ initialMode = "balanced", initialTargetKb = 500 }: Props = {}) {
  const [mode, setMode] = useState<CompressionMode>(initialMode);
  const [targetKb, setTargetKb] = useState(initialTargetKb);
  const t = useT();

  return (
    <SimplePdfTool
      actionLabel={msg("Compress PDF")}
      processingMessage={msg("Compressing…")}
      validate={(doc) => {
        if (mode === "target-size") {
          if (!(targetKb > 0)) return msg("Enter a target size.");
          // In a batch this is checked per file (validateFile below), not against the stand-in.
          if (!doc.batch && targetKb * 1024 >= doc.file.size)
            return t("The file is already {size}, which is under {target} KB, so it doesn't need compressing. Enter a smaller target to shrink it further.", { size: formatFileSize(doc.file.size), target: targetKb });
        }
        return null;
      }}
      batch={{
        zipName: "compressed-pdfs.zip",
        validateFile: (doc) =>
          mode === "target-size" && targetKb * 1024 >= doc.file.size
            ? t("Already {size}, which is under the {target} KB target, so it was left as it is.", { size: formatFileSize(doc.file.size), target: targetKb })
            : null,
      }}
      options={(doc) => (
        <>
          <OptionsPanel>
            <SegmentedControl
              label={msg("Compression")}
              size="sm"
              options={MODES.map((m) => ({ value: m.value, label: m.label }))}
              value={mode}
              onChange={setMode}
            />
            <p className="text-[11px] text-slate-500 -mt-2">{t(MODES.find((m) => m.value === mode)!.hint)}</p>
            {mode === "target-size" && (
              <Field label={msg("Target size")} htmlFor="cmp-target" hint={
                  doc.batch
                    ? msg("Applied to each file. Files already under this size are left out and reported.")
                    : t("The file is now {size}.", { size: formatFileSize(doc.file.size) })
                }
              >
                <NumberInput id="cmp-target" value={targetKb} onChange={(v) => setTargetKb(Math.max(1, Math.round(v)))} min={1} suffix="KB" />
              </Field>
            )}
          </OptionsPanel>
          <Notice>
            {t("Compression here works on the file's structure and its JPEG photos. PDFs that are mostly text, vector drawings, or already-optimised images may not shrink — if the result isn't smaller you'll get your original file back, not a bigger one.")}
          </Notice>
        </>
      )}
      run={async ({ file, bytes }) => {
        const r = await compressSafely(bytes, mode, mode === "target-size" ? targetKb * 1024 : undefined);
        const sizes = `${formatFileSize(r.originalSize)} → ${formatFileSize(r.newSize)}`;
        if (r.keptOriginal) {
          return {
            kind: "file",
            data: r.bytes,
            fileName: outputName(file, ""),
            title: t("Already as small as we can make it"),
            summary: `${t("Compressing didn't make this file smaller, so here is your original, unchanged ({size}).", { size: formatFileSize(r.originalSize) })}${
              mode === "maximum-quality" ? ` ${t("Try “Balanced” or “Smaller” if it has photos.")}` : ""
            }`,
          };
        }
        const target =
          mode === "target-size"
            ? r.targetAchieved
              ? ` ${t("Under your {target} KB target.", { target: targetKb })}`
              : ` ${t("Couldn't reach {target} KB without making it unreadable — this is the smallest we could get.", { target: targetKb })}`
            : "";
        return {
          kind: "file",
          data: r.bytes,
          fileName: outputName(file, "compressed"),
          title: t("{percent}% smaller", { percent: r.savedPercent }),
          summary: `${sizes}.${r.imagesOptimized ? ` ${r.imagesOptimized === 1 ? t("1 image re-encoded.") : t("{count} images re-encoded.", { count: r.imagesOptimized })}` : ""}${target}`,
        };
      }}
    />
  );
}
