/**
 * Pixel comparison of two rendered pages. Pure functions over RGBA buffers
 * (the layout of `ImageData.data`): no DOM, no canvas, so it runs in Node.
 *
 * Three steps, each one a kind of tolerance:
 *  1. Colour: a pixel differs when any channel is further apart than
 *     `threshold` (after blending transparency onto the background).
 *  2. Anti-aliasing / sub-pixel shift: a differing pixel is forgiven when each
 *     image's pixel has a look-alike within `shiftTolerance` pixels in the
 *     other image. That is what a re-rendered edge, a 1px nudge or a slightly
 *     different font hinting looks like; real edits don't have that symmetry.
 *  3. Noise: differing pixels are grouped into regions; regions smaller than
 *     `minRegionPixels` (scanner speckle) are dropped.
 */

export interface RgbaImage {
  data: Uint8ClampedArray | Uint8Array;
  width: number;
  height: number;
}

export interface VisualDiffOptions {
  /** Largest per-channel difference (0-255) still treated as "the same colour". */
  threshold: number;
  /** Radius in pixels searched for a look-alike pixel. 0 disables the anti-aliasing tolerance. */
  shiftTolerance: number;
  /** Regions with fewer changed pixels than this are ignored. 1 keeps everything. */
  minRegionPixels: number;
  /** Changed pixels closer than about this many pixels are grouped into one region. Default 8. */
  cellSize?: number;
  /** Colour assumed outside the smaller image when sizes differ, and behind transparency. Default white. */
  background?: [number, number, number];
}

export interface DiffBox {
  x: number;
  y: number;
  width: number;
  height: number;
  /** Changed pixels inside this region. */
  pixels: number;
}

export interface VisualDiffResult {
  /** Size of the common canvas both images were compared on. */
  width: number;
  height: number;
  changedPixels: number;
  totalPixels: number;
  /** changedPixels / totalPixels, 0-100. */
  percent: number;
  /** One byte per pixel of the common canvas: 1 = changed. */
  mask: Uint8Array;
  /** Bounding boxes of the changed regions, top to bottom then left to right. */
  boxes: DiffBox[];
  /** True when the inputs had different dimensions and were padded to a common canvas. */
  sizeMismatch: boolean;
}

export const MIN_SENSITIVITY = 0;
export const MAX_SENSITIVITY = 100;
export const DEFAULT_SENSITIVITY = 60;

/**
 * One 0-100 "sensitivity" knob mapped onto the three tolerances. Higher finds
 * more: a smaller colour threshold, less forgiveness for shifted edges and
 * smaller regions kept. 100 reports nearly every differing pixel.
 */
export function optionsForSensitivity(sensitivity: number): VisualDiffOptions {
  const s = Math.min(MAX_SENSITIVITY, Math.max(MIN_SENSITIVITY, Number.isFinite(sensitivity) ? sensitivity : DEFAULT_SENSITIVITY));
  return {
    threshold: Math.round(72 - 0.64 * s),
    shiftTolerance: s >= 90 ? 0 : s >= 30 ? 1 : 2,
    minRegionPixels: s >= 80 ? 1 : s >= 40 ? 3 : 6,
  };
}

type Bytes = Uint8ClampedArray | Uint8Array;

/** Largest channel difference between two pixels, transparency blended onto `bg`. */
function delta(a: Bytes, ao: number, b: Bytes, bo: number, bg: readonly number[]): number {
  let ar = a[ao], ag = a[ao + 1], ab = a[ao + 2];
  let br = b[bo], bgn = b[bo + 1], bb = b[bo + 2];
  const aa = a[ao + 3];
  const ba = b[bo + 3];
  if (aa !== 255) {
    const t = aa / 255;
    ar = ar * t + bg[0] * (1 - t);
    ag = ag * t + bg[1] * (1 - t);
    ab = ab * t + bg[2] * (1 - t);
  }
  if (ba !== 255) {
    const t = ba / 255;
    br = br * t + bg[0] * (1 - t);
    bgn = bgn * t + bg[1] * (1 - t);
    bb = bb * t + bg[2] * (1 - t);
  }
  const dr = ar > br ? ar - br : br - ar;
  const dg = ag > bgn ? ag - bgn : bgn - ag;
  const db = ab > bb ? ab - bb : bb - ab;
  return dr > dg ? (dr > db ? dr : db) : dg > db ? dg : db;
}

/** Does `other` hold a pixel like src[so] within `radius` of (x, y)? */
function hasLookAlike(
  src: Bytes,
  so: number,
  other: Bytes,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  threshold: number,
  bg: readonly number[]
): boolean {
  const y0 = y - radius < 0 ? 0 : y - radius;
  const y1 = y + radius >= height ? height - 1 : y + radius;
  const x0 = x - radius < 0 ? 0 : x - radius;
  const x1 = x + radius >= width ? width - 1 : x + radius;
  for (let ny = y0; ny <= y1; ny++) {
    for (let nx = x0; nx <= x1; nx++) {
      if (delta(src, so, other, (ny * width + nx) * 4, bg) <= threshold) return true;
    }
  }
  return false;
}

/** Copy an image onto a larger background-filled canvas, anchored top-left. */
function padTo(img: RgbaImage, width: number, height: number, bg: readonly number[]): Uint8ClampedArray {
  const out = new Uint8ClampedArray(width * height * 4);
  for (let o = 0; o < out.length; o += 4) {
    out[o] = bg[0];
    out[o + 1] = bg[1];
    out[o + 2] = bg[2];
    out[o + 3] = 255;
  }
  const rowBytes = img.width * 4;
  for (let y = 0; y < img.height; y++) {
    out.set(img.data.subarray(y * rowBytes, (y + 1) * rowBytes), y * width * 4);
  }
  return out;
}

function checkImage(img: RgbaImage, name: string) {
  if (!Number.isInteger(img.width) || !Number.isInteger(img.height) || img.width < 0 || img.height < 0) {
    throw new Error(`Image ${name} has an invalid size (${img.width} × ${img.height}).`);
  }
  if (img.data.length < img.width * img.height * 4) {
    throw new Error(`Image ${name} has fewer bytes than its ${img.width} × ${img.height} size needs.`);
  }
}

/**
 * Compare two RGBA images. Images of different sizes are compared on a common
 * canvas (the larger width and height), each anchored top-left with the
 * missing area filled with the background colour; `sizeMismatch` reports it.
 */
export function diffImages(a: RgbaImage, b: RgbaImage, options: VisualDiffOptions): VisualDiffResult {
  checkImage(a, "A");
  checkImage(b, "B");
  const bg = options.background ?? [255, 255, 255];
  const threshold = Math.max(0, options.threshold);
  const radius = Math.max(0, Math.floor(options.shiftTolerance));
  const minRegion = Math.max(1, Math.floor(options.minRegionPixels));
  const cell = Math.max(1, Math.floor(options.cellSize ?? 8));

  const width = Math.max(a.width, b.width);
  const height = Math.max(a.height, b.height);
  const sizeMismatch = a.width !== b.width || a.height !== b.height;
  const total = width * height;
  const mask = new Uint8Array(total);
  const result: VisualDiffResult = { width, height, changedPixels: 0, totalPixels: total, percent: 0, mask, boxes: [], sizeMismatch };
  if (total === 0) return result;

  const pa = a.width === width && a.height === height ? a.data : padTo(a, width, height, bg);
  const pb = b.width === width && b.height === height ? b.data : padTo(b, width, height, bg);

  // 1 + 2: colour threshold, then the look-alike test only where colours differ.
  const cols = Math.ceil(width / cell);
  const rows = Math.ceil(height / cell);
  const cellCount = new Int32Array(cols * rows);
  let any = false;
  for (let y = 0, i = 0; y < height; y++) {
    const cellRow = Math.floor(y / cell) * cols;
    for (let x = 0; x < width; x++, i++) {
      const o = i * 4;
      if (delta(pa, o, pb, o, bg) <= threshold) continue;
      if (
        radius > 0 &&
        hasLookAlike(pa, o, pb, x, y, width, height, radius, threshold, bg) &&
        hasLookAlike(pb, o, pa, x, y, width, height, radius, threshold, bg)
      ) {
        continue;
      }
      mask[i] = 1;
      cellCount[cellRow + Math.floor(x / cell)]++;
      any = true;
    }
  }
  if (!any) return result;

  // 3: group touching cells (8-neighbourhood) into regions.
  const seen = new Uint8Array(cols * rows);
  const stack: number[] = [];
  const boxes: DiffBox[] = [];
  let changed = 0;
  for (let start = 0; start < cellCount.length; start++) {
    if (cellCount[start] === 0 || seen[start]) continue;
    const members: number[] = [];
    let pixels = 0;
    seen[start] = 1;
    stack.push(start);
    while (stack.length > 0) {
      const c = stack.pop() as number;
      members.push(c);
      pixels += cellCount[c];
      const cx = c % cols;
      const cy = (c - cx) / cols;
      for (let ny = cy - 1; ny <= cy + 1; ny++) {
        if (ny < 0 || ny >= rows) continue;
        for (let nx = cx - 1; nx <= cx + 1; nx++) {
          if (nx < 0 || nx >= cols) continue;
          const n = ny * cols + nx;
          if (cellCount[n] === 0 || seen[n]) continue;
          seen[n] = 1;
          stack.push(n);
        }
      }
    }

    const drop = pixels < minRegion;
    let minX = width, minY = height, maxX = -1, maxY = -1;
    for (const c of members) {
      const cx = c % cols;
      const cy = (c - cx) / cols;
      const xEnd = Math.min(width, (cx + 1) * cell);
      const yEnd = Math.min(height, (cy + 1) * cell);
      for (let y = cy * cell; y < yEnd; y++) {
        for (let x = cx * cell; x < xEnd; x++) {
          const i = y * width + x;
          if (!mask[i]) continue;
          if (drop) {
            mask[i] = 0;
            continue;
          }
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (drop) continue;
    changed += pixels;
    boxes.push({ x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1, pixels });
  }

  boxes.sort((p, q) => p.y - q.y || p.x - q.x);
  result.boxes = boxes;
  result.changedPixels = changed;
  result.percent = (changed / total) * 100;
  return result;
}

/**
 * An RGBA buffer the size of the mask: `color` where pixels changed,
 * transparent elsewhere. Draw it over either page to highlight the changes.
 */
export function renderDiffOverlay(
  mask: Uint8Array,
  width: number,
  height: number,
  color: [number, number, number, number] = [220, 38, 38, 190]
): Uint8ClampedArray {
  const out = new Uint8ClampedArray(width * height * 4);
  const n = Math.min(mask.length, width * height);
  for (let i = 0; i < n; i++) {
    if (!mask[i]) continue;
    const o = i * 4;
    out[o] = color[0];
    out[o + 1] = color[1];
    out[o + 2] = color[2];
    out[o + 3] = color[3];
  }
  return out;
}
