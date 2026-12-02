/**
 * Signature extraction (pure, works on raw RGBA pixels so it can be tested
 * without a browser): estimates the paper colour, turns ink into alpha,
 * recolours it and finds the bounding box for auto-crop.
 */

export type Pixels = { data: Uint8ClampedArray; width: number; height: number };
export type Box = { x: number; y: number; w: number; h: number };

export type SignatureOptions = {
  /** How much darker than the paper a pixel must be to count as ink, 0–100 (% of paper brightness). */
  threshold: number;
  /** Width of the soft edge, 0–100 (% of paper brightness). 0 = hard edges. */
  softness: number;
  /** Estimate paper brightness locally, for photos with shadows or uneven light. */
  evenLighting: boolean;
  /** Ink colour; null keeps the original colours. */
  ink: { r: number; g: number; b: number } | null;
  /** Light blur of the alpha mask to smooth jagged edges. */
  smooth: boolean;
};

const lumOf = (d: Uint8ClampedArray, i: number) => 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];

/** The p-th percentile (0–1) of a set of 0–255 values, via a histogram. */
function percentile(hist: Uint32Array, count: number, p: number): number {
  const target = Math.max(1, Math.round(count * p));
  let acc = 0;
  for (let v = 0; v < 256; v++) {
    acc += hist[v];
    if (acc >= target) return v;
  }
  return 255;
}

/**
 * Paper brightness per pixel. Global: the 90th-percentile luminance (the paper
 * is most of the photo). Local: the same per cell, bilinearly interpolated.
 */
export function paperLevels(px: Pixels, local: boolean): Float32Array {
  const { data, width: w, height: h } = px;
  const out = new Float32Array(w * h);
  if (!local) {
    const hist = new Uint32Array(256);
    for (let i = 0; i < w * h; i++) hist[Math.round(lumOf(data, i * 4))]++;
    out.fill(percentile(hist, w * h, 0.9));
    return out;
  }
  const cell = Math.max(8, Math.round(Math.max(w, h) / 12));
  const cw = Math.ceil(w / cell);
  const ch = Math.ceil(h / cell);
  const grid = new Float32Array(cw * ch);
  const hist = new Uint32Array(256);
  for (let gy = 0; gy < ch; gy++) {
    for (let gx = 0; gx < cw; gx++) {
      hist.fill(0);
      let n = 0;
      for (let y = gy * cell; y < Math.min(h, (gy + 1) * cell); y++) {
        for (let x = gx * cell; x < Math.min(w, (gx + 1) * cell); x++) {
          hist[Math.round(lumOf(data, (y * w + x) * 4))]++;
          n++;
        }
      }
      grid[gy * cw + gx] = percentile(hist, n, 0.9);
    }
  }
  for (let y = 0; y < h; y++) {
    const fy = Math.min(ch - 1, Math.max(0, (y + 0.5) / cell - 0.5));
    const y0 = Math.floor(fy);
    const y1 = Math.min(ch - 1, y0 + 1);
    const ty = fy - y0;
    for (let x = 0; x < w; x++) {
      const fx = Math.min(cw - 1, Math.max(0, (x + 0.5) / cell - 0.5));
      const x0 = Math.floor(fx);
      const x1 = Math.min(cw - 1, x0 + 1);
      const tx = fx - x0;
      const top = grid[y0 * cw + x0] * (1 - tx) + grid[y0 * cw + x1] * tx;
      const bot = grid[y1 * cw + x0] * (1 - tx) + grid[y1 * cw + x1] * tx;
      out[y * w + x] = top * (1 - ty) + bot * ty;
    }
  }
  return out;
}

/** Turns paper transparent and ink opaque. Returns new pixels plus the ink bounding box (null if no ink). */
export function extractSignature(px: Pixels, o: SignatureOptions): { pixels: Pixels; box: Box | null } {
  const { data, width: w, height: h } = px;
  const paper = paperLevels(px, o.evenLighting);
  let alpha = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const bg = Math.max(1, paper[i]);
    const dark = bg - lumOf(data, i * 4);
    const start = (o.threshold / 100) * bg;
    const soft = Math.max(0.5, (o.softness / 100) * bg);
    alpha[i] = Math.min(1, Math.max(0, (dark - start) / soft)) * (data[i * 4 + 3] / 255);
  }
  if (o.smooth) {
    const blurred = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let s = 0;
        let n = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const yy = y + dy;
          if (yy < 0 || yy >= h) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx;
            if (xx < 0 || xx >= w) continue;
            const k = dx === 0 && dy === 0 ? 4 : dx === 0 || dy === 0 ? 2 : 1;
            s += alpha[yy * w + xx] * k;
            n += k;
          }
        }
        blurred[y * w + x] = s / n;
      }
    }
    alpha = blurred;
  }

  const out = new Uint8ClampedArray(w * h * 4);
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;
  for (let i = 0; i < w * h; i++) {
    const a = alpha[i];
    const j = i * 4;
    if (o.ink) {
      out[j] = o.ink.r;
      out[j + 1] = o.ink.g;
      out[j + 2] = o.ink.b;
    } else {
      out[j] = data[j];
      out[j + 1] = data[j + 1];
      out[j + 2] = data[j + 2];
    }
    out[j + 3] = Math.round(a * 255);
    if (a > 0.1) {
      const x = i % w;
      const y = (i - x) / w;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  return { pixels: { data: out, width: w, height: h }, box: maxX < 0 ? null : { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 } };
}

/** Expands a box by `margin` px on every side, clamped to the image. */
export function padBox(box: Box, margin: number, width: number, height: number): Box {
  const x = Math.max(0, box.x - margin);
  const y = Math.max(0, box.y - margin);
  return { x, y, w: Math.min(width, box.x + box.w + margin) - x, h: Math.min(height, box.y + box.h + margin) - y };
}
