"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, ImageOff } from "lucide-react";

import { downloadBlob } from "@/features/pdf/utils/download-utils";
import { formatFileSize } from "@/features/pdf/utils/format-file-size";
import { createZipFromFiles } from "@/features/pdf/utils/zip-utils";

import { SimplePdfTool } from "../core/SimplePdfTool";
import { loadPdf, outputName } from "../core/pdf-io";
import { mimeFor } from "../core/ToolResult";
import { Checkbox, Notice } from "../core/ui";
import { extractImages, nameExtracted, type ExtractedImage } from "./ops/extract-images";
import { decodePendingWithPdfJs } from "./pdfjs-images";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const TINY = 16;

type Named = ExtractedImage & { fileName: string };

async function decodeJpeg(data: Uint8Array, width: number, height: number): Promise<Uint8Array> {
  const bitmap = await createImageBitmap(new Blob([data as BlobPart], { type: "image/jpeg" }), { imageOrientation: "none" });
  try {
    if (bitmap.width !== width || bitmap.height !== height) throw new Error("JPEG dimensions do not match");
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(bitmap, 0, 0);
    return new Uint8Array(ctx.getImageData(0, 0, width, height).data.buffer);
  } finally {
    bitmap.close();
  }
}

function Gallery({ images }: { images: Named[] }) {
  const t = useT();
  const urls = useMemo(
    () =>
      images.map((im) =>
        im.ext === "jp2" ? null : URL.createObjectURL(new Blob([im.data as unknown as BlobPart], { type: mimeFor(im.fileName) }))
      ),
    [images]
  );
  useEffect(() => () => urls.forEach((u) => u && URL.revokeObjectURL(u)), [urls]);
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
      {images.map((im, i) => (
        <div key={im.key + im.fileName} className="flex flex-col rounded-md border border-slate-200 bg-white overflow-hidden">
          <div className="aspect-[4/3] bg-[repeating-conic-gradient(#f1f5f9_0%_25%,#ffffff_0%_50%)] bg-[length:16px_16px] flex items-center justify-center">
            {urls[i] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={urls[i]!} alt={im.fileName} loading="lazy" className="max-w-full max-h-full object-contain" />
            ) : (
              <span className="flex flex-col items-center gap-1 text-[10px] text-slate-400">
                <ImageOff size={18} /> {t("No preview")}
              </span>
            )}
          </div>
          <div className="p-2 min-w-0 flex-1">
            <p className="text-[11px] font-semibold text-slate-800 truncate" title={im.fileName}>
              {im.fileName}
            </p>
            <p className="text-[10px] font-mono text-slate-500 mt-0.5">
              {im.width}×{im.height} · {formatFileSize(im.data.byteLength)}
            </p>
            <p className="text-[10px] text-slate-500 mt-0.5 truncate" title={t(im.note)}>
              {t(im.note)}
              {im.pages.length > 1 && ` · ${t("on {count} pages", { count: im.pages.length })}`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => downloadBlob(im.data, im.fileName, mimeFor(im.fileName))}
            className="inline-flex items-center justify-center gap-1 px-2 py-1.5 text-[11px] font-medium text-slate-700 border-t border-slate-100 hover:bg-slate-50"
          >
            <Download size={12} /> {t("Download")}
          </button>
        </div>
      ))}
    </div>
  );
}

export default function ExtractImagesFromPdf() {
  const t = useT();
  const [skipTiny, setSkipTiny] = useState(true);

  return (
    <SimplePdfTool
      actionLabel={msg("Extract images")}
      processingMessage={msg("Looking for images…")}
      onReset={() => setSkipTiny(true)}
      options={() => (
        <div className="space-y-3">
          <Checkbox
            id="skip-tiny"
            checked={skipTiny}
            onChange={setSkipTiny}
            label={t("Skip tiny images (smaller than {size}×{size} px — usually bullets, lines and spacers)", { size: TINY })}
          />
          <Notice>
            {t("This pulls out the pictures stored inside the PDF, at their original resolution. Ordinary JPEG photos are saved byte-for-byte. CMYK photos and images with transparency are saved as PNG. To capture whole pages instead, use PDF to JPG.")}
          </Notice>
        </div>
      )}
      run={async ({ file, bytes, onProgress, signal }) => {
        const doc = await loadPdf(bytes);
        const result = await extractImages(doc, { minSize: skipTiny ? TINY : 0, onProgress, signal, decodeJpeg });
        const { images: viaPdfJs, failed } = await decodePendingWithPdfJs(bytes, result.pending, signal);
        const raw: ExtractedImage[] = [];
        let unreadable = 0;
        for (const f of failed) {
          if (f.filters.includes("JPXDecode")) {
            raw.push({ key: f.key, pages: f.pages, width: f.width, height: f.height, ext: "jp2", data: f.stream.contents, note: msg("JPEG 2000 (original)") });
          } else unreadable++;
        }
        const all = [...result.images, ...viaPdfJs, ...raw].sort(
          (a, b) => Math.min(...a.pages) - Math.min(...b.pages)
        );
        const named = nameExtracted(all);

        if (named.length === 0) {
          const why =
            result.found === 0
              ? t("This PDF has no embedded images — its content is text and vector graphics. Use PDF to JPG if you want pictures of the pages.")
              : result.skippedTiny > 0 && unreadable === 0
                ? result.skippedTiny === 1
                  ? t("Only 1 tiny image (under {size}px) was found. Untick “Skip tiny images” to include them.", { size: TINY })
                  : t("Only {count} tiny images (under {size}px) were found. Untick “Skip tiny images” to include them.", { count: result.skippedTiny, size: TINY })
                : unreadable === 1
                  ? t("1 image was found but couldn't be decoded in the browser.")
                  : t("{count} images were found but couldn't be decoded in the browser.", { count: unreadable });
          return {
            kind: "report",
            title: msg("No images extracted"),
            summary: why,
            content: <Notice tone="info">{why}</Notice>,
          };
        }

        const zip = await createZipFromFiles(named.map((n) => ({ filename: n.fileName, data: n.data })));
        const total = named.reduce((s, n) => s + n.data.byteLength, 0);
        const extras = [
          result.duplicates > 0 && (result.duplicates === 1 ? t("1 repeated copy merged") : t("{count} repeated copies merged", { count: result.duplicates })),
          result.skippedTiny > 0 && t("{count} tiny skipped", { count: result.skippedTiny }),
          unreadable > 0 && t("{count} couldn't be decoded", { count: unreadable }),
        ].filter(Boolean);
        return {
          kind: "report",
          title: named.length === 1 ? t("1 image found") : t("{count} images found", { count: named.length }),
          summary: `${t("{size} in total", { size: formatFileSize(total) })}${extras.length ? ` · ${extras.join(" · ")}` : ""}`,
          content: <Gallery images={named} />,
          download: { data: zip, fileName: outputName(file, "images", "zip"), label: msg("Download all (ZIP)") },
        };
      }}
    />
  );
}
