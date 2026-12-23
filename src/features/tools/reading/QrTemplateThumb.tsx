import type { QrTemplate } from "./qr-templates";
import { useT } from "@/i18n/client";

const N = 21;
const PAGE_W = 595.28;
const PAGE_H = 841.89;

function isFinder(x: number, y: number): boolean {
  const inBox = (bx: number, by: number) => x >= bx && x < bx + 7 && y >= by && y < by + 7;
  return inBox(0, 0) || inBox(N - 7, 0) || inBox(0, N - 7);
}

function finderDark(x: number, y: number): boolean {
  const lx = x >= N - 7 ? x - (N - 7) : x;
  const ly = y >= N - 7 ? y - (N - 7) : y;
  const ring = lx === 0 || ly === 0 || lx === 6 || ly === 6;
  const core = lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4;
  return ring || core;
}

/** A stand-in QR pattern (finder squares + seeded modules), drawn as one SVG path. */
function modulesPath(seed: string): string {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  let d = "";
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      let on: boolean;
      if (isFinder(x, y)) on = finderDark(x, y);
      else if ((x === 7 || y === 7 || x === N - 8 || y === N - 8) && (x < 8 || y < 8)) on = false;
      else {
        h = Math.imul(h ^ (h >>> 13), 1274126177);
        on = (h >>> 16) % 100 < 48;
      }
      if (on) d += `M${x} ${y}h1v1h-1z`;
    }
  }
  return d;
}

const cache = new Map<string, string>();

export function QrTemplateThumb({ tpl }: { tpl: QrTemplate }) {
  const t = useT();
  let d = cache.get(tpl.id);
  if (!d) {
    d = modulesPath(tpl.id);
    cache.set(tpl.id, d);
  }
  const size = Math.min(tpl.size, PAGE_W, PAGE_H);
  const x = Math.min(tpl.left * PAGE_W, PAGE_W - size);
  const y = Math.min(tpl.top * PAGE_H, PAGE_H - size);
  const total = N + 2 * tpl.margin;
  const lines = [120, 160, 190, 220, 250, 300, 330, 360, 390, 440, 470, 500, 530, 580, 610, 640];
  return (
    <div className="absolute inset-0 flex items-center justify-center p-2">
      <svg viewBox={`0 0 ${PAGE_W} ${PAGE_H}`} className="max-h-full max-w-full shadow-sm" role="img" aria-label={t("{name}: QR code placement", { name: tpl.name })}>
        <rect width={PAGE_W} height={PAGE_H} fill="#ffffff" stroke="#cbd5e1" strokeWidth={3} />
        <rect x={56} y={60} width={220} height={22} rx={4} fill="#94a3b8" />
        {lines.map((ly, i) => (
          <rect key={ly} x={56} y={ly} width={i % 4 === 3 ? 300 : 480} height={10} rx={3} fill="#e2e8f0" />
        ))}
        <svg x={x} y={y} width={size} height={size} viewBox={`${-tpl.margin} ${-tpl.margin} ${total} ${total}`} shapeRendering="crispEdges">
          <rect x={-tpl.margin} y={-tpl.margin} width={total} height={total} fill={tpl.light} stroke="#94a3b8" strokeWidth={0.15} />
          <path d={d} fill={tpl.dark} />
        </svg>
      </svg>
    </div>
  );
}
