"use client";

/**
 * Browser-side image helpers for signatures: everything ends as a trimmed
 * PNG with a transparent background, ready for pdf-lib's embedPng.
 */

export interface SignatureImage {
  png: Uint8Array;
  /** Pixel size of the PNG. */
  width: number;
  height: number;
  /** For <img> previews; revoke with URL.revokeObjectURL when replaced. */
  url: string;
}

/** Bounding box of pixels with alpha > threshold, or null if empty. */
export function alphaBounds(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  threshold = 8
): { x: number; y: number; width: number; height: number } | null {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    const row = y * width * 4;
    for (let x = 0; x < width; x++) {
      if (data[row + x * 4 + 3] > threshold) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return null;
  return { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
}

function canvasToPng(canvas: HTMLCanvasElement): Promise<Uint8Array> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => {
      if (!b) return reject(new Error("Could not create the image."));
      b.arrayBuffer().then((ab) => resolve(new Uint8Array(ab)), reject);
    }, "image/png")
  );
}

/** Crop a canvas to its visible pixels (+ padding) and encode as PNG. Null when blank. */
export async function trimToPng(source: HTMLCanvasElement, pad = 4): Promise<SignatureImage | null> {
  const ctx = source.getContext("2d");
  if (!ctx) return null;
  const { width, height } = source;
  const b = alphaBounds(ctx.getImageData(0, 0, width, height).data, width, height);
  if (!b) return null;
  const x = Math.max(0, b.x - pad);
  const y = Math.max(0, b.y - pad);
  const w = Math.min(width, b.x + b.width + pad) - x;
  const h = Math.min(height, b.y + b.height + pad) - y;
  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  out.getContext("2d")!.drawImage(source, x, y, w, h, 0, 0, w, h);
  const png = await canvasToPng(out);
  out.width = 0;
  out.height = 0;
  return { png, width: w, height: h, url: URL.createObjectURL(new Blob([png as BlobPart], { type: "image/png" })) };
}

/**
 * Make near-white pixels transparent. `threshold` (0–255) is the lightness
 * above which a pixel becomes fully transparent; a soft band below it fades,
 * which keeps anti-aliased pen edges smooth.
 */
export function removeLightBackground(data: Uint8ClampedArray, threshold: number, softness = 40): void {
  const lo = Math.max(0, threshold - softness);
  for (let i = 0; i < data.length; i += 4) {
    // Perceived lightness.
    const l = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    if (l >= threshold) data[i + 3] = 0;
    else if (l > lo) data[i + 3] = Math.round(data[i + 3] * ((threshold - l) / (threshold - lo)));
  }
}

const MAX_SIDE = 2000;

/** Decode an uploaded image (EXIF orientation applied), optionally knock out the paper, trim. */
export async function processUpload(
  file: File,
  opts: { removeBackground: boolean; threshold: number }
): Promise<SignatureImage | null> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const k = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bmp.width * k));
  canvas.height = Math.max(1, Math.round(bmp.height * k));
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  if (opts.removeBackground) {
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
    removeLightBackground(img.data, opts.threshold);
    ctx.putImageData(img, 0, 0);
  }
  const out = await trimToPng(canvas, 2);
  canvas.width = 0;
  canvas.height = 0;
  return out;
}

/**
 * Render a typed signature in one of the library handwriting styles
 * (signature-styles.ts) to a trimmed transparent PNG at print resolution.
 */
export async function renderStyledSignature(
  text: string,
  style: { font: string; slant: number; finish: "none" | "line" | "swash"; scale: number },
  color: string
): Promise<SignatureImage | null> {
  const { handFontCss, loadHandFont } = await import("./handwriting");
  await loadHandFont(style.font);
  const size = Math.round(140 * style.scale);
  const font = handFontCss(style.font, size);
  try {
    await document.fonts.load(font, text);
  } catch {
    // Falls back to the cursive stand-in; still a usable image.
  }
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  ctx.font = font;
  const textW = Math.ceil(ctx.measureText(text).width);
  const lean = Math.tan((style.slant * Math.PI) / 180);
  canvas.width = Math.min(5000, textW + size * 2);
  canvas.height = Math.round(size * 2.4);
  const x0 = size * 0.6;
  const baseline = canvas.height * 0.58;
  ctx.font = font; // reset by resizing
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.textBaseline = "alphabetic";
  // Shear around the baseline: tops lean right for a positive slant.
  ctx.setTransform(1, 0, -lean, 1, lean * baseline, 0);
  ctx.fillText(text, x0, baseline);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.lineCap = "round";
  if (style.finish === "line") {
    ctx.lineWidth = Math.max(2, size * 0.028);
    ctx.beginPath();
    ctx.moveTo(x0 - size * 0.1, baseline + size * 0.22);
    ctx.lineTo(x0 + textW + size * 0.1, baseline + size * 0.22);
    ctx.stroke();
  } else if (style.finish === "swash") {
    ctx.lineWidth = Math.max(2, size * 0.032);
    ctx.beginPath();
    ctx.moveTo(x0 + textW * 0.04, baseline + size * 0.3);
    ctx.bezierCurveTo(
      x0 + textW * 0.35,
      baseline + size * 0.52,
      x0 + textW * 0.7,
      baseline + size * 0.08,
      x0 + textW * 1.02,
      baseline + size * 0.16
    );
    ctx.stroke();
  }
  const out = await trimToPng(canvas, 8);
  canvas.width = 0;
  canvas.height = 0;
  return out;
}
