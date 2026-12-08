// Copied from kissthepdf-web/src/features/tools/social/tpl-visual-patterns.ts by scripts/sync-from-web.mjs (source sha256 0195ed2fef2f).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Original decorative patterns drawn in code for the Social image templates:
 * post decorations, meme backgrounds without a photo, and profile picture
 * backgrounds. No images, no network: every shape is generated here, with a
 * seeded random so a template always looks the same.
 */

export const PATTERNS = [
  "none",
  "dots",
  "halftone",
  "grid",
  "stripes",
  "rays",
  "waves",
  "blobs",
  "confetti",
  "rings",
  "corners",
  "arches",
  "sparkles",
  "notebook",
  "stars",
  "checker",
  "mesh",
  "zigzag",
] as const;
export type Pattern = (typeof PATTERNS)[number];

export const PATTERN_LABELS: Record<Pattern, string> = {
  none: "None",
  dots: "Dot grid",
  halftone: "Halftone corner",
  grid: "Grid paper",
  stripes: "Diagonal stripes",
  rays: "Sunburst",
  waves: "Waves",
  blobs: "Soft blobs",
  confetti: "Confetti",
  rings: "Rings",
  corners: "Corner brackets",
  arches: "Arches",
  sparkles: "Sparkles",
  notebook: "Notebook paper",
  stars: "Night sky",
  checker: "Checkerboard",
  mesh: "Colour mesh",
  zigzag: "Zigzag edge",
};

type Box = { x: number; y: number; w: number; h: number };

/** Small, fast seeded random (mulberry32). */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seg(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) {
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
}

/** Open polyline from flat [x, y, x, y…] points (adds to the current path). */
function poly(ctx: CanvasRenderingContext2D, pts: number[]) {
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
}

function star(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx, cy, cx + r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy + r);
  ctx.quadraticCurveTo(cx, cy, cx - r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy - r);
  ctx.fill();
}

/**
 * Paints `kind` inside `box`, using colour `a` (main) and `b` (second).
 * `strength` scales the opacity: 1 is the template default.
 */
export function drawPattern(ctx: CanvasRenderingContext2D, kind: Pattern | string, box: Box, a: string, b: string, strength = 1, seed = 7) {
  if (kind === "none" || box.w <= 0 || box.h <= 0) return;
  const { x, y, w, h } = box;
  const u = Math.sqrt(w * h) / 1080;
  const rnd = seeded(seed);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const alpha = (v: number) => (ctx.globalAlpha = Math.min(1, v * strength));
  switch (kind) {
    case "dots": {
      alpha(0.22);
      ctx.fillStyle = a;
      const step = 46 * u;
      for (let yy = y + step / 2; yy < y + h; yy += step) for (let xx = x + step / 2; xx < x + w; xx += step) {
        ctx.beginPath();
        ctx.arc(xx, yy, 4.5 * u, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case "halftone": {
      alpha(0.5);
      ctx.fillStyle = a;
      const step = 34 * u;
      const reach = Math.min(w, h) * 0.62;
      for (let yy = y; yy < y + reach; yy += step) for (let xx = x + w - reach; xx < x + w; xx += step) {
        const d = Math.hypot(x + w - xx, yy - y) / reach;
        if (d >= 1) continue;
        ctx.beginPath();
        ctx.arc(xx, yy, (1 - d) * step * 0.46, 0, Math.PI * 2);
        ctx.fill();
      }
      // Second, smaller corner at the lower right, away from left-aligned text and handles.
      for (let yy = y + h; yy > y + h - reach * 0.6; yy -= step) for (let xx = x + w; xx > x + w - reach * 0.6; xx -= step) {
        const d = Math.hypot(x + w - xx, y + h - yy) / (reach * 0.6);
        if (d >= 1) continue;
        ctx.beginPath();
        ctx.arc(xx, yy, (1 - d) * step * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case "grid": {
      alpha(0.16);
      ctx.strokeStyle = a;
      ctx.lineWidth = Math.max(1, 2 * u);
      const step = 60 * u;
      ctx.beginPath();
      for (let xx = x; xx <= x + w; xx += step) seg(ctx, xx, y, xx, y + h);
      for (let yy = y; yy <= y + h; yy += step) seg(ctx, x, yy, x + w, yy);
      ctx.stroke();
      break;
    }
    case "stripes": {
      alpha(0.14);
      ctx.fillStyle = a;
      const step = 70 * u;
      for (let s = -h; s < w + h; s += step) {
        ctx.beginPath();
        ctx.moveTo(x + s, y);
        ctx.lineTo(x + s + step / 2, y);
        ctx.lineTo(x + s + step / 2 - h, y + h);
        ctx.lineTo(x + s - h, y + h);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    case "rays": {
      alpha(0.16);
      ctx.fillStyle = a;
      const cx = x + w / 2;
      const cy = y + h / 2;
      const r = Math.hypot(w, h);
      const n = 24;
      for (let i = 0; i < n; i += 1) {
        const a0 = (i / n) * Math.PI * 2;
        const a1 = a0 + Math.PI / n;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a0) * r, cy + Math.sin(a0) * r);
        ctx.lineTo(cx + Math.cos(a1) * r, cy + Math.sin(a1) * r);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    case "waves": {
      alpha(0.35);
      ctx.strokeStyle = a;
      ctx.lineWidth = 7 * u;
      ctx.lineCap = "round";
      const amp = 16 * u;
      const len = 120 * u;
      for (let i = 0; i < 5; i += 1) {
        const yy = y + h - (40 + i * 34) * u;
        ctx.beginPath();
        for (let xx = x - len; xx <= x + w + len; xx += 6 * u) {
          const yv = yy + Math.sin(((xx - x) / len) * Math.PI * 2 + i) * amp;
          if (xx === x - len) ctx.moveTo(xx, yv);
          else ctx.lineTo(xx, yv);
        }
        ctx.stroke();
      }
      break;
    }
    case "blobs": {
      const spots: [number, number, number, string][] = [
        [x + w * 0.02, y + h * 0.04, Math.max(w, h) * 0.3, a],
        [x + w * 0.98, y + h * 0.96, Math.max(w, h) * 0.34, b],
        [x + w * 0.96, y + h * 0.1, Math.max(w, h) * 0.12, a],
      ];
      for (const [cx, cy, r, c] of spots) {
        alpha(0.55);
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case "confetti": {
      const colours = [a, b];
      for (let i = 0; i < 46; i += 1) {
        // Keep confetti near the edges, away from the text in the middle.
        const edge = rnd();
        const t = rnd();
        const depth = rnd() * 0.16;
        const px = edge < 0.25 ? x + depth * w : edge < 0.5 ? x + w - depth * w : x + t * w;
        const py = edge < 0.25 || edge < 0.5 ? y + t * h : edge < 0.75 ? y + depth * h : y + h - depth * h;
        const s = (10 + rnd() * 16) * u;
        alpha(0.85);
        ctx.fillStyle = colours[i % 2];
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(rnd() * Math.PI);
        if (i % 3 === 0) {
          ctx.beginPath();
          ctx.arc(0, 0, s / 2, 0, Math.PI * 2);
          ctx.fill();
        } else if (i % 3 === 1) ctx.fillRect(-s / 2, -s / 5, s, (s * 2) / 5);
        else {
          ctx.beginPath();
          ctx.moveTo(0, -s / 2);
          ctx.lineTo(s / 2, s / 2);
          ctx.lineTo(-s / 2, s / 2);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
      break;
    }
    case "rings": {
      alpha(0.3);
      ctx.strokeStyle = a;
      ctx.lineWidth = 6 * u;
      const r0 = Math.min(w, h) * 0.12;
      for (let i = 0; i < 6; i += 1) {
        ctx.beginPath();
        ctx.arc(x + w, y, r0 + i * 44 * u, 0, Math.PI * 2);
        ctx.stroke();
      }
      alpha(0.22);
      ctx.strokeStyle = b;
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.arc(x, y + h, r0 + i * 44 * u, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }
    case "corners": {
      alpha(0.9);
      ctx.strokeStyle = a;
      ctx.lineWidth = 8 * u;
      const m = 40 * u;
      const l = 110 * u;
      ctx.beginPath();
      poly(ctx, [x + m, y + m + l, x + m, y + m, x + m + l, y + m]);
      poly(ctx, [x + w - m - l, y + m, x + w - m, y + m, x + w - m, y + m + l]);
      poly(ctx, [x + w - m, y + h - m - l, x + w - m, y + h - m, x + w - m - l, y + h - m]);
      poly(ctx, [x + m + l, y + h - m, x + m, y + h - m, x + m, y + h - m - l]);
      ctx.stroke();
      break;
    }
    case "arches": {
      const cols = [a, b, a, b];
      const base = Math.min(w, h) * 0.42;
      for (let i = 0; i < 4; i += 1) {
        alpha(0.55 - i * 0.08);
        ctx.fillStyle = cols[i];
        const r = base - i * base * 0.22;
        ctx.beginPath();
        ctx.arc(x + w, y + h, r, Math.PI, Math.PI * 1.5);
        ctx.lineTo(x + w, y + h);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    case "sparkles": {
      ctx.fillStyle = a;
      for (let i = 0; i < 14; i += 1) {
        const edge = i % 2 === 0;
        const px = x + (edge ? (rnd() < 0.5 ? rnd() * 0.18 : 0.82 + rnd() * 0.18) : rnd()) * w;
        const py = y + (edge ? rnd() : rnd() < 0.5 ? rnd() * 0.14 : 0.86 + rnd() * 0.14) * h;
        alpha(0.5 + rnd() * 0.4);
        star(ctx, px, py, (12 + rnd() * 22) * u);
      }
      break;
    }
    case "notebook": {
      alpha(0.35);
      ctx.strokeStyle = a;
      ctx.lineWidth = Math.max(1, 2.5 * u);
      const step = 54 * u;
      ctx.beginPath();
      for (let yy = y + step * 2; yy < y + h; yy += step) seg(ctx, x, yy, x + w, yy);
      ctx.stroke();
      alpha(0.6);
      ctx.strokeStyle = b;
      ctx.lineWidth = Math.max(1, 3 * u);
      ctx.beginPath();
      ctx.moveTo(x + 110 * u, y);
      ctx.lineTo(x + 110 * u, y + h);
      ctx.stroke();
      break;
    }
    case "stars": {
      ctx.fillStyle = a;
      for (let i = 0; i < 160; i += 1) {
        alpha(0.25 + rnd() * 0.6);
        ctx.beginPath();
        ctx.arc(x + rnd() * w, y + rnd() * h, (1 + rnd() * 3) * u, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = b;
      for (let i = 0; i < 6; i += 1) {
        alpha(0.8);
        star(ctx, x + rnd() * w, y + rnd() * h, (8 + rnd() * 10) * u);
      }
      break;
    }
    case "checker": {
      alpha(0.12);
      ctx.fillStyle = a;
      const step = 90 * u;
      for (let yy = y, r = 0; yy < y + h; yy += step, r += 1) for (let xx = x + (r % 2) * step; xx < x + w; xx += step * 2) ctx.fillRect(xx, yy, step, step);
      break;
    }
    case "mesh": {
      const spots: [number, number, string][] = [
        [0.15, 0.2, a],
        [0.85, 0.3, b],
        [0.3, 0.85, b],
        [0.9, 0.9, a],
      ];
      for (const [fx, fy, c] of spots) {
        const g = ctx.createRadialGradient(x + fx * w, y + fy * h, 0, x + fx * w, y + fy * h, Math.max(w, h) * 0.55);
        g.addColorStop(0, c);
        g.addColorStop(1, "rgba(0,0,0,0)");
        alpha(0.55);
        ctx.fillStyle = g;
        ctx.fillRect(x, y, w, h);
      }
      break;
    }
    case "zigzag": {
      alpha(0.9);
      ctx.fillStyle = a;
      const s = 36 * u;
      const draw = (yy: number, dir: 1 | -1) => {
        ctx.beginPath();
        ctx.moveTo(x, yy);
        for (let xx = x; xx <= x + w + s; xx += s) {
          ctx.lineTo(xx + s / 2, yy + dir * s * 0.6);
          ctx.lineTo(xx + s, yy);
        }
        ctx.lineTo(x + w + s, yy - dir * s);
        ctx.lineTo(x, yy - dir * s);
        ctx.closePath();
        ctx.fill();
      };
      draw(y + s * 0.4, 1);
      draw(y + h - s * 0.4, -1);
      break;
    }
  }
  ctx.restore();
}
