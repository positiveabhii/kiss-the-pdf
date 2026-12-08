import { File } from "expo-file-system";
import type { FractionBounds } from "@web/features/tools/pages/ops/content";
import { contentBounds, inkCoverage, type Rgba } from "@web/features/tools/pages/analysis/pixels";
import { decodePng } from "./png-decode";
import { renderPdfPage } from "./pdf-render";

/**
 * Page pixels for the analysis tools (Remove Blank Pages, Remove Margins,
 * Center / Fit Content): the native renderer draws the page to a PNG and the
 * JS decoder reads it, standing in for the website's canvas getImageData.
 */
export async function renderPagePixels(uri: string, index: number, maxDim: number, pageSize?: { width: number; height: number }): Promise<Rgba> {
  // The renderer takes a width; keep the longer side near maxDim.
  const ratio = pageSize ? pageSize.height / pageSize.width : 1.414;
  const width = Math.max(16, Math.round(ratio > 1 ? maxDim / ratio : maxDim));
  const r = await renderPdfPage(uri, index, { width, format: "png" });
  const f = new File(r.uri);
  try {
    return await decodePng(await f.bytes());
  } finally {
    try {
      f.delete();
    } catch {
      // the cache folder is cleared anyway
    }
  }
}

export async function detectContentBounds(
  uri: string,
  pages: number[],
  sizes: { width: number; height: number }[],
  tolerance: number,
  onProgress?: (i: number, n: number) => void
): Promise<Map<number, FractionBounds | null>> {
  const out = new Map<number, FractionBounds | null>();
  for (let k = 0; k < pages.length; k++) {
    const img = await renderPagePixels(uri, pages[k], 800, sizes[pages[k]]);
    out.set(pages[k], contentBounds(img, tolerance));
    onProgress?.(k + 1, pages.length);
  }
  return out;
}

export async function measureInk(uri: string, sizes: { width: number; height: number }[], onProgress?: (i: number, n: number) => void): Promise<number[]> {
  const out: number[] = [];
  for (let i = 0; i < sizes.length; i++) {
    const img = await renderPagePixels(uri, i, 600, sizes[i]);
    out.push(inkCoverage(img));
    onProgress?.(i + 1, sizes.length);
  }
  return out;
}
