/**
 * GIF Maker timing and sizing. Pure, tested.
 *
 * GIF stores each frame's delay in hundredths of a second, and browsers show
 * delays under 20 ms as about 100 ms, so delays are kept at 20 ms or more and
 * rounded to the nearest 10 ms: what you set is what plays.
 */

import { clamp } from "./geometry";

export const MIN_DELAY = 20;
export const MAX_DELAY = 60_000;
export const MAX_FRAMES = 300;

/** A delay in ms as the GIF will actually store it. */
export const gifDelay = (ms: number) => clamp(Math.round((Number.isFinite(ms) ? ms : 100) / 10) * 10, MIN_DELAY, MAX_DELAY);

/** Delay for each frame: its own delay when set (> 0), otherwise the global one. */
export function frameDelays(perFrame: (number | undefined)[], globalMs: number, usePerFrame: boolean): number[] {
  return perFrame.map((d) => gifDelay(usePerFrame && d && d > 0 ? d : globalMs));
}

export const totalDuration = (delays: number[]) => delays.reduce((a, b) => a + b, 0);

/** Frames per second shown for a constant delay ("10 fps" for 100 ms). */
export const fpsLabel = (ms: number) => {
  const fps = 1000 / gifDelay(ms);
  return `${Number.isInteger(fps) ? fps : fps.toFixed(1)} fps`;
};

export type Loop = "forever" | "once" | "count";

/**
 * gifenc's repeat value: 0 loops forever, −1 plays once, n > 0 plays once
 * and then repeats n more times.
 */
export function repeatValue(loop: Loop, extraLoops: number): number {
  if (loop === "forever") return 0;
  if (loop === "once") return -1;
  const n = Math.round(extraLoops);
  return n >= 1 ? Math.min(n, 65535) : -1;
}

export type FrameShape = "first" | "1:1" | "4:5" | "16:9" | "9:16";
const SHAPES: Record<Exclude<FrameShape, "first">, number> = { "1:1": 1, "4:5": 4 / 5, "16:9": 16 / 9, "9:16": 9 / 16 };

/** Output frame size for a chosen width: the first image's aspect ratio, or a fixed one. Sides are kept between 16 and 2000 px (height up to 4000). */
export function frameSize(width: number, shape: FrameShape, first?: { width: number; height: number }): { width: number; height: number } {
  const w = clamp(Math.round(width), 16, 2000);
  const ratio = shape === "first" ? (first ? first.width / first.height : 1) : SHAPES[shape];
  return { width: w, height: clamp(Math.round(w / ratio), 16, 4000) };
}
