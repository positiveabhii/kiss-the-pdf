/**
 * The search behind "compress to N KB", kept free of React Native so it can
 * be unit-tested with a fake encoder. `encode` must be monotonic enough that
 * lower quality / smaller scale gives a smaller file (true for JPEG in practice).
 */

export type EncodeAttempt = { quality: number; scale: number };
export type EncodeResult = { bytes: number };

/** Quality below this looks bad on photos; we'd rather shrink dimensions first. */
export const MIN_GOOD_QUALITY = 0.45;

export const SCALES = [1, 0.85, 0.72, 0.6, 0.5, 0.42, 0.35, 0.28, 0.22, 0.17, 0.13, 0.1];

/**
 * Returns the best attempt whose size is ≤ target, or null if none fits.
 * Strategy: at each scale (largest first), binary-search the highest quality
 * that fits. Accept the first scale where that quality is ≥ MIN_GOOD_QUALITY;
 * if none reach it, return the fitting result with the most pixels.
 */
export async function searchTargetSize<R extends EncodeResult>(
  encode: (a: EncodeAttempt) => Promise<R>,
  targetBytes: number,
  opts: { minSide: number; longestSide: number; allowScale: boolean }
): Promise<(R & EncodeAttempt) | null> {
  if (!(targetBytes > 0)) return null;
  const scales = opts.allowScale ? SCALES.filter((s, i) => i === 0 || s * opts.longestSide >= opts.minSide) : [1];
  let fallback: (R & EncodeAttempt) | null = null;
  for (const scale of scales) {
    // Quick reject: if the lowest quality doesn't fit, a smaller scale is needed.
    const floor = await encode({ quality: 0.05, scale });
    if (floor.bytes > targetBytes) continue;
    let lo = 0.05;
    let hi = 0.95;
    let best: (R & EncodeAttempt) = { ...floor, quality: 0.05, scale };
    const top = await encode({ quality: hi, scale });
    if (top.bytes <= targetBytes) {
      best = { ...top, quality: hi, scale };
    } else {
      for (let i = 0; i < 6; i++) {
        const mid = (lo + hi) / 2;
        const r = await encode({ quality: mid, scale });
        if (r.bytes <= targetBytes) {
          lo = mid;
          best = { ...r, quality: mid, scale };
        } else hi = mid;
      }
    }
    if (best.quality >= MIN_GOOD_QUALITY) return best;
    if (!fallback) fallback = best;
  }
  return fallback;
}

/** "300" KB in the sense most upload forms use (1 KB = 1024 bytes). */
export const kbToBytes = (kb: number) => Math.floor(kb * 1024);
