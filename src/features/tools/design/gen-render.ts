/**
 * Canvas renderers for the generative design tools (browser-only). The maths
 * lives in gen-mesh / gen-noise / gen-pattern, which are unit-tested.
 */
import { loadSvg, makeCanvas, seeded } from "./canvas";
import { meshPixels, type MeshPoint } from "./gen-mesh";
import { fillGrain } from "./gen-noise";
import { patternSvg, type PatternOptions } from "./gen-pattern";

/** Mesh gradients are smooth, so compute at most this many px on the long side and upscale. */
const MESH_WORK = 480;

export function drawMesh(ctx: CanvasRenderingContext2D, points: MeshPoint[], w: number, h: number, softness: number) {
  const k = Math.min(1, MESH_WORK / Math.max(w, h));
  const sw = Math.max(2, Math.round(w * k));
  const sh = Math.max(2, Math.round(h * k));
  const { canvas: small, ctx: sctx } = makeCanvas(sw, sh);
  const img = sctx.createImageData(sw, sh);
  img.data.set(meshPixels(points, sw, sh, softness));
  sctx.putImageData(img, 0, 0);
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(small, 0, 0, w, h);
  ctx.restore();
}

/**
 * Overlays film grain. Grain is generated on a tile (max 512 px) and
 * repeated, which is invisible at grain scale and keeps 4K exports fast.
 */
export function drawGrain(ctx: CanvasRenderingContext2D, w: number, h: number, amount: number, seed = 1, mono = true) {
  if (amount <= 0) return;
  const t = Math.min(512, Math.max(w, h));
  const { canvas: tile, ctx: tctx } = makeCanvas(t, t);
  const img = tctx.createImageData(t, t);
  fillGrain(img.data, seeded(seed), { mono, opacity: Math.min(1, amount), amount: 1 });
  tctx.putImageData(img, 0, 0);
  const pattern = ctx.createPattern(tile, "repeat");
  if (!pattern) return;
  ctx.save();
  ctx.globalCompositeOperation = "overlay";
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

export async function drawPattern(ctx: CanvasRenderingContext2D, o: PatternOptions, w: number, h: number, alpha = 1) {
  const img = await loadSvg(patternSvg({ ...o, bg: "transparent" }, Math.round(w), Math.round(h)));
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, 0, 0, w, h);
  ctx.restore();
}

export function drawLinear(ctx: CanvasRenderingContext2D, w: number, h: number, angle: number, stops: string[]) {
  // Same geometry as CSS linear-gradient(angle): the line passes through the centre.
  const a = (angle * Math.PI) / 180;
  const len = Math.abs(w * Math.sin(a)) + Math.abs(h * Math.cos(a));
  const dx = (Math.sin(a) * len) / 2;
  const dy = (-Math.cos(a) * len) / 2;
  const g = ctx.createLinearGradient(w / 2 - dx, h / 2 - dy, w / 2 + dx, h / 2 + dy);
  stops.forEach((c, i) => g.addColorStop(stops.length === 1 ? 0 : i / (stops.length - 1), c));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function drawRadial(ctx: CanvasRenderingContext2D, w: number, h: number, stops: string[]) {
  const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.hypot(w, h) / 2);
  stops.forEach((c, i) => g.addColorStop(stops.length === 1 ? 0 : i / (stops.length - 1), c));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}
