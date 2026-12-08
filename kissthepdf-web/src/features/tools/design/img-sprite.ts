/**
 * Sprite sheet layout and output (pure, no DOM): packs rectangles, then writes
 * CSS classes and a TexturePacker-style JSON atlas for the result.
 */

export type SpriteInput = { name: string; w: number; h: number };
export type Placed = SpriteInput & { x: number; y: number };
export type SpriteLayout = "row" | "column" | "grid" | "packed";
export type Packed = { items: Placed[]; width: number; height: number };

/**
 * Places every sprite without overlap.
 * - row / column: one strip;
 * - grid: equal cells sized to the largest sprite (handy for animation frames);
 * - packed: shelf packing by height into a roughly square sheet.
 * `padding` is the gap between sprites and around the edge.
 */
export function packSprites(inputs: SpriteInput[], layout: SpriteLayout, padding = 0, columns?: number): Packed {
  const p = Math.max(0, Math.round(padding));
  if (!inputs.length) return { items: [], width: 0, height: 0 };
  const items: Placed[] = [];

  if (layout === "row" || layout === "column") {
    let cursor = p;
    for (const s of inputs) {
      items.push(layout === "row" ? { ...s, x: cursor, y: p } : { ...s, x: p, y: cursor });
      cursor += (layout === "row" ? s.w : s.h) + p;
    }
  } else if (layout === "grid") {
    const cw = Math.max(...inputs.map((s) => s.w));
    const ch = Math.max(...inputs.map((s) => s.h));
    const cols = Math.max(1, Math.min(inputs.length, Math.round(columns ?? 0) || Math.ceil(Math.sqrt(inputs.length))));
    inputs.forEach((s, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      // Centre smaller sprites in their cell.
      items.push({ ...s, x: p + col * (cw + p) + Math.floor((cw - s.w) / 2), y: p + row * (ch + p) + Math.floor((ch - s.h) / 2) });
    });
    // The sheet is whole cells, so frame n always sits at a predictable spot.
    const rows = Math.ceil(inputs.length / cols);
    return { items, width: p + cols * (cw + p), height: p + rows * (ch + p) };
  } else {
    const area = inputs.reduce((n, s) => n + (s.w + p) * (s.h + p), 0);
    const widest = Math.max(...inputs.map((s) => s.w));
    const target = Math.max(widest + 2 * p, Math.ceil(Math.sqrt(area * 1.1)));
    const order = inputs.map((s, i) => ({ s, i })).sort((a, b) => b.s.h - a.s.h || b.s.w - a.s.w);
    const placed: Placed[] = new Array(inputs.length);
    let x = p;
    let y = p;
    let shelf = 0;
    for (const { s, i } of order) {
      if (x + s.w + p > target && x > p) {
        x = p;
        y += shelf + p;
        shelf = 0;
      }
      placed[i] = { ...s, x, y };
      x += s.w + p;
      shelf = Math.max(shelf, s.h);
    }
    items.push(...placed);
  }

  const width = Math.max(...items.map((s) => s.x + s.w)) + p;
  const height = Math.max(...items.map((s) => s.y + s.h)) + p;
  return { items, width, height };
}

/** File name → safe, unique CSS class suffixes ("Icon Home@2x.png" → "icon-home"). */
export function classNames(names: string[]): string[] {
  const used = new Map<string, number>();
  return names.map((n) => {
    let base = n
      .replace(/\.[a-z0-9]+$/i, "")
      .replace(/@\dx$/i, "")
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, "-")
      .replace(/^-+|-+$/g, "");
    if (!base) base = "sprite";
    if (/^[0-9-]/.test(base)) base = `s${base}`;
    const k = used.get(base) ?? 0;
    used.set(base, k + 1);
    return k ? `${base}-${k + 1}` : base;
  });
}

/**
 * CSS for the sheet. With `retina`, the sheet is treated as @2x: every
 * size and offset is halved and background-size scales it down, so icons
 * stay sharp on high-density screens.
 */
export function spriteCss(packed: Packed, opts: { prefix: string; image: string; retina: boolean }): string {
  const k = opts.retina ? 0.5 : 1;
  const px = (v: number) => (v === 0 ? "0" : `${+(v * k).toFixed(2)}px`);
  const prefix = opts.prefix.replace(/[^a-zA-Z0-9_-]/g, "") || "sprite";
  const names = classNames(packed.items.map((s) => s.name));
  const lines = [
    `.${prefix} {`,
    `  display: inline-block;`,
    `  background-image: url("${opts.image}");`,
    `  background-repeat: no-repeat;`,
    ...(opts.retina ? [`  background-size: ${px(packed.width)} ${px(packed.height)};`] : []),
    `}`,
    "",
  ];
  packed.items.forEach((s, i) => {
    lines.push(
      `.${prefix}-${names[i]} {`,
      `  width: ${px(s.w)};`,
      `  height: ${px(s.h)};`,
      `  background-position: ${px(-s.x)} ${px(-s.y)};`,
      `}`
    );
  });
  return `${lines.join("\n")}\n`;
}

/** JSON atlas in the widely supported TexturePacker "hash" format (Phaser, PixiJS…). */
export function spriteJson(packed: Packed, opts: { image: string; retina: boolean }): string {
  const frames: Record<string, unknown> = {};
  for (const s of packed.items) {
    frames[s.name] = {
      frame: { x: s.x, y: s.y, w: s.w, h: s.h },
      rotated: false,
      trimmed: false,
      spriteSourceSize: { x: 0, y: 0, w: s.w, h: s.h },
      sourceSize: { w: s.w, h: s.h },
    };
  }
  const meta = { app: "KissThePDF Sprite Sheet Generator", version: "1.0", image: opts.image, format: "RGBA8888", size: { w: packed.width, h: packed.height }, scale: opts.retina ? "2" : "1" };
  return `${JSON.stringify({ frames, meta }, null, 2)}\n`;
}
