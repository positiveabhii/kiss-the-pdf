"use client";

import { Notice } from "../core/ui";
import { ImagesToPdfTool } from "./ImagesToPdfTool";
import { IMAGES_TO_PDF_LIMITS, JPG_LIMITS, TIFF_LIMITS } from "./limits";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

/** Thin per-format wrappers over the shared images → PDF tool. */

export function JpgToPdf() {
  return (
    <ImagesToPdfTool
      formats={["jpg"]}
      selectTitle={msg("Select JPG images")}
      formatsLabel={msg("JPG / JPEG · Local processing")}
      skippedReason={msg("only JPG/JPEG images are supported")}
      limits={JPG_LIMITS}
      layout="basic"
    />
  );
}

export function PngToPdf() {
  return (
    <ImagesToPdfTool
      formats={["png"]}
      selectTitle={msg("Select PNG images")}
      formatsLabel={msg("PNG · Transparency kept · Local processing")}
      skippedReason={msg("only PNG images are supported")}
      limits={IMAGES_TO_PDF_LIMITS}
    />
  );
}

export function WebpToPdf() {
  return (
    <ImagesToPdfTool
      formats={["webp"]}
      selectTitle={msg("Select WebP images")}
      formatsLabel={msg("WebP · Local processing")}
      skippedReason={msg("only WebP images are supported")}
      limits={IMAGES_TO_PDF_LIMITS}
    />
  );
}

export function BmpToPdf() {
  return (
    <ImagesToPdfTool
      formats={["bmp"]}
      selectTitle={msg("Select BMP images")}
      formatsLabel={msg("BMP · Local processing")}
      skippedReason={msg("only BMP images are supported")}
      limits={IMAGES_TO_PDF_LIMITS}
    />
  );
}

export function GifToPdf() {
  return (
    <ImagesToPdfTool
      formats={["gif"]}
      selectTitle={msg("Select GIF images")}
      formatsLabel={msg("GIF · Static or animated · Local processing")}
      skippedReason={msg("only GIF images are supported")}
      limits={IMAGES_TO_PDF_LIMITS}
    />
  );
}

export function TiffToPdf() {
  return (
    <ImagesToPdfTool
      formats={["tiff"]}
      selectTitle={msg("Select TIFF images")}
      formatsLabel={msg("TIF / TIFF · Multi-page supported · Local processing")}
      skippedReason={msg("only TIFF images are supported")}
      limits={TIFF_LIMITS}
    />
  );
}

export function SvgToPdf() {
  const t = useT();
  return (
    <ImagesToPdfTool
      formats={["svg"]}
      selectTitle={msg("Select SVG files")}
      formatsLabel={msg("SVG · Local processing")}
      skippedReason={msg("only SVG files are supported")}
      limits={IMAGES_TO_PDF_LIMITS}
      notice={
        <Notice>
          {t("Each SVG is rendered to a high-resolution image (choose the DPI below) and placed on its own page. The PDF shows it sharply when printed, but it is not vector artwork: text inside the SVG won't be selectable, and fonts or images the SVG loads from the web are not included.")}
        </Notice>
      }
    />
  );
}

export function ImagesToPdf() {
  return (
    <ImagesToPdfTool
      formats={["jpg", "png", "webp", "gif", "bmp", "tiff", "svg"]}
      selectTitle={msg("Select images")}
      formatsLabel={msg("JPG · PNG · WebP · GIF · BMP · TIFF · SVG · Local processing")}
      skippedReason={msg("only JPG, PNG, WebP, GIF, BMP, TIFF and SVG images are supported")}
      limits={IMAGES_TO_PDF_LIMITS}
    />
  );
}
