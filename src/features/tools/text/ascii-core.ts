/** Image → ASCII / Unicode art from raw RGBA pixels (canvas ImageData). Pure. */

export type AsciiCharset = "standard" | "detailed" | "blocks" | "braille" | "binary" | "custom";

export const CHARSETS: Record<Exclude<AsciiCharset, "braille" | "custom">, string> = {
  standard: " .:-=+*#%@",
  detailed: " .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$",
  blocks: " ░▒▓█",
  binary: " 01",
};

export type AsciiOptions = {
  /** Output width in characters. */
  columns: number;
  charset: AsciiCharset;
  custom: string;
  /** Light text on a dark background (dark pixels become dense characters when false). */
  invert: boolean;
  /** −100…100 */
  brightness: number;
  /** −100…100 */
  contrast: number;
  /** Character cell height ÷ width (most monospace fonts ≈ 2). */
  aspect: number;
  /** Floyd–Steinberg dithering (braille / binary look much better with it). */
  dither: boolean;
};

export const DEFAULT_ASCII: AsciiOptions = { columns: 100, charset: "standard", custom: " .oO@", invert: false, brightness: 0, contrast: 0, aspect: 2, dither: false };

export type AsciiResult = { text: string; columns: number; rows: number; colors: string[][] };

/** Grid size (in source-sample cells) for an image and options. */
export function gridSize(width: number, height: number, o: AsciiOptions): { cols: number; rows: number; cellW: number; cellH: number } {
  const cols = Math.max(4, Math.min(400, Math.round(o.columns)));
  if (o.charset === "braille") {
    // Each braille character is 2×4 dots; dots are square.
    const dotsX = cols * 2;
    const dotW = width / dotsX;
    const dotsY = Math.max(4, Math.round(height / dotW / 4) * 4);
    return { cols, rows: dotsY / 4, cellW: width / cols, cellH: height / (dotsY / 4) };
  }
  const cellW = width / cols;
  const rows = Math.max(1, Math.round(height / (cellW * o.aspect)));
  return { cols, rows, cellW, cellH: height / rows };
}

/** Rec. 709 luma, 0 (black) … 1 (white); transparent pixels count as white. */
const luma = (r: number, g: number, b: number, a: number) => {
  const l = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  const al = a / 255;
  return l * al + (1 - al);
};

function adjust(v: number, o: AsciiOptions): number {
  let x = v + o.brightness / 200;
  const c = o.contrast / 100;
  const f = (1.015 * (c + 1)) / (1.015 - c);
  x = f * (x - 0.5) + 0.5;
  return Math.min(1, Math.max(0, x));
}

/** Average luminance and colour of a rectangle of pixels. */
function sample(data: Uint8ClampedArray, w: number, h: number, x0: number, y0: number, x1: number, y1: number) {
  const xa = Math.max(0, Math.floor(x0));
  const ya = Math.max(0, Math.floor(y0));
  const xb = Math.min(w, Math.max(xa + 1, Math.ceil(x1)));
  const yb = Math.min(h, Math.max(ya + 1, Math.ceil(y1)));
  let l = 0;
  let r = 0;
  let g = 0;
  let b = 0;
  let n = 0;
  // Sample at most ~16 points per cell so big images stay fast.
  const sx = Math.max(1, Math.floor((xb - xa) / 4));
  const sy = Math.max(1, Math.floor((yb - ya) / 4));
  for (let y = ya; y < yb; y += sy) {
    for (let x = xa; x < xb; x += sx) {
      const i = (y * w + x) * 4;
      l += luma(data[i], data[i + 1], data[i + 2], data[i + 3]);
      r += data[i];
      g += data[i + 1];
      b += data[i + 2];
      n++;
    }
  }
  return { l: n ? l / n : 1, r: n ? r / n : 255, g: n ? g / n : 255, b: n ? b / n : 255 };
}

const hex = (v: number) => Math.round(v).toString(16).padStart(2, "0");

export function imageToAscii(data: Uint8ClampedArray, width: number, height: number, o: AsciiOptions): AsciiResult {
  const { cols, rows, cellW, cellH } = gridSize(width, height, o);
  if (o.charset === "braille") return braille(data, width, height, cols, rows, o);
  const ramp = Array.from(o.charset === "custom" ? o.custom || " #" : CHARSETS[o.charset]);
  // Density ramps go light → dark; on a light background dark pixels need dense characters.
  const levels = ramp.length;
  const grid: number[][] = [];
  const colors: string[][] = [];
  for (let y = 0; y < rows; y++) {
    const row: number[] = [];
    const crow: string[] = [];
    for (let x = 0; x < cols; x++) {
      const s = sample(data, width, height, x * cellW, y * cellH, (x + 1) * cellW, (y + 1) * cellH);
      const v = adjust(s.l, o);
      row.push(o.invert ? v : 1 - v);
      crow.push(`#${hex(s.r)}${hex(s.g)}${hex(s.b)}`);
    }
    grid.push(row);
    colors.push(crow);
  }
  if (o.dither) ditherGrid(grid, levels);
  const text = grid.map((row) => row.map((d) => ramp[Math.min(levels - 1, Math.max(0, Math.round(d * (levels - 1))))]).join("").replace(/\s+$/, "")).join("\n");
  return { text, columns: cols, rows, colors };
}

/** Floyd–Steinberg error diffusion over a 0…1 density grid quantised to `levels`. */
function ditherGrid(grid: number[][], levels: number) {
  const q = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * (levels - 1)) / (levels - 1);
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      const old = grid[y][x];
      const nv = q(old);
      grid[y][x] = nv;
      const err = old - nv;
      if (x + 1 < grid[y].length) grid[y][x + 1] += (err * 7) / 16;
      if (y + 1 < grid.length) {
        if (x > 0) grid[y + 1][x - 1] += (err * 3) / 16;
        grid[y + 1][x] += (err * 5) / 16;
        if (x + 1 < grid[y].length) grid[y + 1][x + 1] += err / 16;
      }
    }
  }
}

/** Braille: 2×4 dots per character, a dot is "on" where the image is dark (or light when inverted). */
function braille(data: Uint8ClampedArray, width: number, height: number, cols: number, rows: number, o: AsciiOptions): AsciiResult {
  const dx = cols * 2;
  const dy = rows * 4;
  const dw = width / dx;
  const dh = height / dy;
  const grid: number[][] = [];
  for (let y = 0; y < dy; y++) {
    const row: number[] = [];
    for (let x = 0; x < dx; x++) {
      const v = adjust(sample(data, width, height, x * dw, y * dh, (x + 1) * dw, (y + 1) * dh).l, o);
      row.push(o.invert ? v : 1 - v);
    }
    grid.push(row);
  }
  if (o.dither) ditherGrid(grid, 2);
  const BITS = [
    [0x01, 0x08],
    [0x02, 0x10],
    [0x04, 0x20],
    [0x40, 0x80],
  ];
  const lines: string[] = [];
  const colors: string[][] = [];
  for (let r = 0; r < rows; r++) {
    let line = "";
    const crow: string[] = [];
    for (let c = 0; c < cols; c++) {
      let bits = 0;
      for (let yy = 0; yy < 4; yy++) for (let xx = 0; xx < 2; xx++) if (grid[r * 4 + yy][c * 2 + xx] >= 0.5) bits |= BITS[yy][xx];
      // U+2800 (blank braille) keeps columns aligned where a space might be collapsed.
      line += String.fromCodePoint(0x2800 + bits);
      const s = sample(data, width, height, c * (width / cols), r * (height / rows), (c + 1) * (width / cols), (r + 1) * (height / rows));
      crow.push(`#${hex(s.r)}${hex(s.g)}${hex(s.b)}`);
    }
    lines.push(line);
    colors.push(crow);
  }
  return { text: lines.join("\n"), columns: cols, rows, colors };
}

/** A standalone coloured HTML page of the art (each character in its pixel colour). */
export function coloredHtml(r: AsciiResult, background = "#000000"): string {
  const esc = (c: string) => (c === "<" ? "&lt;" : c === ">" ? "&gt;" : c === "&" ? "&amp;" : c);
  const body = r.text
    .split("\n")
    .map((line, y) =>
      Array.from(line)
        .map((ch, x) => (ch === " " ? " " : `<span style="color:${r.colors[y]?.[x] ?? "#fff"}">${esc(ch)}</span>`))
        .join("")
    )
    .join("\n");
  return `<!doctype html><html><head><meta charset="utf-8"><title>ASCII art</title></head><body style="margin:0;background:${background}"><pre style="font:10px/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:0;margin:16px">${body}</pre></body></html>`;
}
