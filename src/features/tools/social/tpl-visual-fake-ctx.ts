/**
 * A stand-in for CanvasRenderingContext2D used by the template tests (vitest
 * runs in Node without a canvas). It measures text roughly from the font size
 * and records every fillText call so tests can check where text lands.
 */

export type TextHit = { text: string; left: number; right: number; top: number; bottom: number };

export function fakeCtx() {
  const hits: TextHit[] = [];
  const state: Record<string, unknown> = { font: "10px sans-serif", textAlign: "start", textBaseline: "alphabetic" };
  const stack: Record<string, unknown>[] = [];
  let tx = 0;
  let ty = 0;
  let rotated = false;
  const sizeOf = () => Number(/(\d+(?:\.\d+)?)px/.exec(String(state.font))?.[1] ?? 10);
  const widthOf = (s: string) => s.length * sizeOf() * 0.56;
  const api: Record<string, unknown> = {
    measureText: (s: string) => ({ width: widthOf(s) }),
    fillText: (s: string, x: number, y: number, maxW?: number) => {
      const wdt = Math.min(widthOf(s), maxW ?? Infinity);
      const align = state.textAlign;
      const left = align === "center" ? x - wdt / 2 : align === "right" || align === "end" ? x - wdt : x;
      if (!rotated) hits.push({ text: s, left: left + tx, right: left + wdt + tx, top: y + ty, bottom: y + sizeOf() + ty });
    },
    save: () => stack.push({ ...state, tx, ty, rotated }),
    restore: () => {
      const s = stack.pop();
      if (!s) return;
      tx = s.tx as number;
      ty = s.ty as number;
      rotated = s.rotated as boolean;
      Object.assign(state, s);
    },
    translate: (x: number, y: number) => ((tx += x), (ty += y)),
    rotate: () => (rotated = true),
    setTransform: () => ((tx = 0), (ty = 0), (rotated = false)),
    createLinearGradient: () => ({ addColorStop: () => undefined }),
    createRadialGradient: () => ({ addColorStop: () => undefined }),
    getImageData: (_x: number, _y: number, w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }),
  };
  const ctx = new Proxy(api, {
    get: (t, k: string) => (k in t ? t[k] : k in state ? state[k] : () => undefined),
    set: (_t, k: string, v) => ((state[k] = v), true),
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, hits };
}
