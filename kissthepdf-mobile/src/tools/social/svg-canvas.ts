/**
 * A small stand-in for CanvasRenderingContext2D that records drawing as SVG.
 *
 * The website draws its post, meme and profile-picture templates with the
 * canvas API (src/web/features/tools/social/tpl-visual-*.ts). React Native has
 * no canvas, so the app runs that same drawing code against this recorder and
 * renders the resulting SVG with react-native-svg. The preview and the export
 * are the same SVG, so what you see is what you save.
 *
 * It implements the subset of the canvas API those drawers use: paths (lines,
 * arcs, ellipses, rounded rects, quadratic curves), fill/stroke with colours
 * and linear/radial gradients, clipping, save/restore, translate/rotate/scale,
 * global alpha, line dashes, text with alignment and baselines, and drawImage
 * (with an optional colour matrix for photo looks).
 *
 * Paths are stored in device coordinates (transformed when they're added, as
 * the canvas does), and arcs become cubic Béziers so any transform stays exact.
 * Pure TypeScript: no React Native, testable in Node.
 */

/** What the recorder needs to know about a CSS font string. */
export type ResolvedFont = {
  /** Font family name the SVG renderer knows (a bundled font loaded under this name). */
  family: string;
  /** Size in px. */
  size: number;
  /** Width of a string in px at this size. */
  measure: (text: string) => number;
  /** Ascent and descent in px (both positive). */
  ascent: number;
  descent: number;
  /** Draw slanted (the bundled font has no italic file). */
  oblique?: boolean;
};

export type FontResolver = (cssFont: string) => ResolvedFont;

/** An image the recorder can draw: a file URI and its pixel size. */
export type SvgImage = { uri: string; naturalWidth: number; naturalHeight: number; width?: number; height?: number; colorMatrix?: number[] | null };

type Matrix = [number, number, number, number, number, number];
type Stop = { offset: number; color: string };
type Gradient = { kind: "linear"; x0: number; y0: number; x1: number; y1: number; stops: Stop[]; addColorStop(o: number, c: string): void } | { kind: "radial"; x0: number; y0: number; r0: number; x1: number; y1: number; r1: number; stops: Stop[]; addColorStop(o: number, c: string): void };
type Paint = string | Gradient;

type State = {
  m: Matrix;
  fillStyle: Paint;
  strokeStyle: Paint;
  lineWidth: number;
  lineCap: string;
  lineJoin: string;
  miterLimit: number;
  globalAlpha: number;
  font: string;
  textAlign: string;
  textBaseline: string;
  dash: number[];
  /** Clip groups opened since this state was saved. */
  groups: number;
};

const ID: Matrix = [1, 0, 0, 1, 0, 0];

const n = (v: number) => {
  if (!Number.isFinite(v)) return "0";
  const r = Math.round(v * 100) / 100;
  return Object.is(r, -0) ? "0" : String(r);
};

export function escapeXml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

function mul(a: Matrix, b: Matrix): Matrix {
  return [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
}

const apply = (m: Matrix, x: number, y: number): [number, number] => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
const isIdentity = (m: Matrix) => m.every((v, i) => Math.abs(v - ID[i]) < 1e-9);
const matrixAttr = (m: Matrix) => (isIdentity(m) ? "" : ` transform="matrix(${m.map(n).join(" ")})"`);
const scaleOf = (m: Matrix) => Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])) || 1;

/** "rgba(1,2,3,0.5)" / "#rrggbbaa" / "transparent" → colour without alpha + opacity, which every SVG renderer accepts. */
export function splitColor(c: string): { color: string; opacity: number } {
  const s = c.trim();
  if (s === "transparent") return { color: "#000000", opacity: 0 };
  const rgba = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/i.exec(s);
  if (rgba) {
    const a = rgba[4] === undefined ? 1 : rgba[4].endsWith("%") ? parseFloat(rgba[4]) / 100 : parseFloat(rgba[4]);
    return { color: `rgb(${Math.round(+rgba[1])},${Math.round(+rgba[2])},${Math.round(+rgba[3])})`, opacity: Math.max(0, Math.min(1, a)) };
  }
  const hex8 = /^#([0-9a-f]{6})([0-9a-f]{2})$/i.exec(s);
  if (hex8) return { color: `#${hex8[1]}`, opacity: parseInt(hex8[2], 16) / 255 };
  const hex4 = /^#([0-9a-f]{3})([0-9a-f])$/i.exec(s);
  if (hex4) return { color: `#${hex4[1]}`, opacity: parseInt(hex4[2] + hex4[2], 16) / 255 };
  return { color: s, opacity: 1 };
}

/** Cubic Bézier segments (device coords) approximating an elliptical arc. */
function arcToBeziers(m: Matrix, cx: number, cy: number, rx: number, ry: number, rot: number, a0: number, a1: number): { start: [number, number]; curves: number[][] } {
  const cosR = Math.cos(rot);
  const sinR = Math.sin(rot);
  const pt = (t: number): [number, number] => {
    const x = rx * Math.cos(t);
    const y = ry * Math.sin(t);
    return apply(m, cx + x * cosR - y * sinR, cy + x * sinR + y * cosR);
  };
  const deriv = (t: number): [number, number] => {
    const x = -rx * Math.sin(t);
    const y = ry * Math.cos(t);
    // derivative is a vector: transform without translation
    const vx = x * cosR - y * sinR;
    const vy = x * sinR + y * cosR;
    return [m[0] * vx + m[2] * vy, m[1] * vx + m[3] * vy];
  };
  const sweep = a1 - a0;
  const segs = Math.max(1, Math.ceil(Math.abs(sweep) / (Math.PI / 2) - 1e-9));
  const step = sweep / segs;
  const k = (4 / 3) * Math.tan(step / 4);
  const curves: number[][] = [];
  for (let i = 0; i < segs; i++) {
    const t0 = a0 + i * step;
    const t1 = t0 + step;
    const p0 = pt(t0);
    const p3 = pt(t1);
    const d0 = deriv(t0);
    const d1 = deriv(t1);
    curves.push([p0[0] + k * d0[0], p0[1] + k * d0[1], p3[0] - k * d1[0], p3[1] - k * d1[1], p3[0], p3[1]]);
  }
  return { start: pt(a0), curves };
}

/** Canvas arc angle range (start, end, anticlockwise) → the swept range the canvas really draws. */
function arcRange(a0: number, a1: number, ccw: boolean): [number, number] {
  const TAU = Math.PI * 2;
  if (!ccw) {
    if (a1 - a0 >= TAU) return [a0, a0 + TAU];
    let e = a1;
    while (e < a0) e += TAU;
    return [a0, e];
  }
  if (a0 - a1 >= TAU) return [a0, a0 - TAU];
  let e = a1;
  while (e > a0) e -= TAU;
  return [a0, e];
}

export class SvgCanvas {
  readonly width: number;
  readonly height: number;
  private parts: string[] = [];
  private defs: string[] = [];
  private nextId = 0;
  private path: string[] = [];
  private hasPoint = false;
  private cur: [number, number] = [0, 0];
  private sub: [number, number] = [0, 0];
  private stack: State[] = [];
  private s: State;
  private readonly resolve: FontResolver;
  private readonly prefix: string;
  imageSmoothingEnabled = true;
  imageSmoothingQuality = "high";
  /** Some drawers read ctx.canvas.width/height. */
  readonly canvas: { width: number; height: number };

  constructor(width: number, height: number, resolve: FontResolver, idPrefix = "k") {
    this.width = width;
    this.height = height;
    this.resolve = resolve;
    this.prefix = idPrefix;
    this.canvas = { width, height };
    this.s = { m: [...ID], fillStyle: "#000000", strokeStyle: "#000000", lineWidth: 1, lineCap: "butt", lineJoin: "miter", miterLimit: 10, globalAlpha: 1, font: "10px sans-serif", textAlign: "start", textBaseline: "alphabetic", dash: [], groups: 0 };
  }

  /* ------------------------------------------------------------ state */

  get fillStyle() { return this.s.fillStyle as string; }
  set fillStyle(v: Paint) { this.s.fillStyle = v; }
  get strokeStyle() { return this.s.strokeStyle as string; }
  set strokeStyle(v: Paint) { this.s.strokeStyle = v; }
  get lineWidth() { return this.s.lineWidth; }
  set lineWidth(v: number) { if (v > 0 && Number.isFinite(v)) this.s.lineWidth = v; }
  get lineCap() { return this.s.lineCap; }
  set lineCap(v: string) { this.s.lineCap = v; }
  get lineJoin() { return this.s.lineJoin; }
  set lineJoin(v: string) { this.s.lineJoin = v; }
  get miterLimit() { return this.s.miterLimit; }
  set miterLimit(v: number) { this.s.miterLimit = v; }
  get globalAlpha() { return this.s.globalAlpha; }
  set globalAlpha(v: number) { if (v >= 0 && v <= 1) this.s.globalAlpha = v; }
  get font() { return this.s.font; }
  set font(v: string) { this.s.font = v; }
  get textAlign() { return this.s.textAlign; }
  set textAlign(v: string) { this.s.textAlign = v; }
  get textBaseline() { return this.s.textBaseline; }
  set textBaseline(v: string) { this.s.textBaseline = v; }

  save() {
    this.stack.push({ ...this.s, m: [...this.s.m] as Matrix, dash: [...this.s.dash] });
    this.s.groups = 0;
  }

  restore() {
    const prev = this.stack.pop();
    if (!prev) return;
    for (let i = 0; i < this.s.groups; i++) this.parts.push("</g>");
    this.s = prev;
  }

  translate(x: number, y: number) { this.s.m = mul(this.s.m, [1, 0, 0, 1, x, y]); }
  rotate(a: number) { const c = Math.cos(a), s = Math.sin(a); this.s.m = mul(this.s.m, [c, s, -s, c, 0, 0]); }
  scale(x: number, y: number) { this.s.m = mul(this.s.m, [x, 0, 0, y, 0, 0]); }
  transform(a: number, b: number, c: number, d: number, e: number, f: number) { this.s.m = mul(this.s.m, [a, b, c, d, e, f]); }
  setTransform(a: number | DOMMatrix2DInit = 1, b = 0, c = 0, d = 1, e = 0, f = 0) {
    if (typeof a === "object") this.s.m = [a.a ?? 1, a.b ?? 0, a.c ?? 0, a.d ?? 1, a.e ?? 0, a.f ?? 0];
    else this.s.m = [a, b, c, d, e, f];
  }
  resetTransform() { this.s.m = [...ID]; }
  setLineDash(d: number[]) { this.s.dash = d.filter((v) => Number.isFinite(v) && v >= 0); }
  getLineDash() { return [...this.s.dash]; }

  createLinearGradient(x0: number, y0: number, x1: number, y1: number): Gradient {
    const g: Gradient = { kind: "linear", x0, y0, x1, y1, stops: [], addColorStop: (o, c) => g.stops.push({ offset: o, color: c }) };
    return g;
  }

  createRadialGradient(x0: number, y0: number, r0: number, x1: number, y1: number, r1: number): Gradient {
    const g: Gradient = { kind: "radial", x0, y0, r0, x1, y1, r1, stops: [], addColorStop: (o, c) => g.stops.push({ offset: o, color: c }) };
    return g;
  }

  /* ------------------------------------------------------------- paths */

  beginPath() {
    this.path = [];
    this.hasPoint = false;
  }

  private pushMove(x: number, y: number) {
    const [dx, dy] = apply(this.s.m, x, y);
    this.path.push(`M${n(dx)} ${n(dy)}`);
    this.cur = [dx, dy];
    this.sub = [dx, dy];
    this.hasPoint = true;
  }

  moveTo(x: number, y: number) { this.pushMove(x, y); }

  lineTo(x: number, y: number) {
    if (!this.hasPoint) return this.pushMove(x, y);
    const [dx, dy] = apply(this.s.m, x, y);
    this.path.push(`L${n(dx)} ${n(dy)}`);
    this.cur = [dx, dy];
  }

  quadraticCurveTo(cpx: number, cpy: number, x: number, y: number) {
    if (!this.hasPoint) this.pushMove(cpx, cpy);
    const [c1, c2] = apply(this.s.m, cpx, cpy);
    const [dx, dy] = apply(this.s.m, x, y);
    this.path.push(`Q${n(c1)} ${n(c2)} ${n(dx)} ${n(dy)}`);
    this.cur = [dx, dy];
  }

  bezierCurveTo(c1x: number, c1y: number, c2x: number, c2y: number, x: number, y: number) {
    if (!this.hasPoint) this.pushMove(c1x, c1y);
    const a = apply(this.s.m, c1x, c1y);
    const b = apply(this.s.m, c2x, c2y);
    const p = apply(this.s.m, x, y);
    this.path.push(`C${n(a[0])} ${n(a[1])} ${n(b[0])} ${n(b[1])} ${n(p[0])} ${n(p[1])}`);
    this.cur = p;
  }

  closePath() {
    if (!this.hasPoint) return;
    this.path.push("Z");
    this.cur = this.sub;
  }

  private ellipticArc(cx: number, cy: number, rx: number, ry: number, rot: number, a0: number, a1: number, ccw: boolean) {
    if (rx < 0 || ry < 0) return;
    const [s0, s1] = arcRange(a0, a1, ccw);
    const { start, curves } = arcToBeziers(this.s.m, cx, cy, rx, ry, rot, s0, s1);
    if (this.hasPoint) this.path.push(`L${n(start[0])} ${n(start[1])}`);
    else {
      this.path.push(`M${n(start[0])} ${n(start[1])}`);
      this.sub = start;
      this.hasPoint = true;
    }
    for (const c of curves) this.path.push(`C${c.map(n).join(" ")}`);
    const last = curves[curves.length - 1];
    this.cur = last ? [last[4], last[5]] : start;
  }

  arc(cx: number, cy: number, r: number, a0: number, a1: number, ccw = false) { this.ellipticArc(cx, cy, r, r, 0, a0, a1, ccw); }
  ellipse(cx: number, cy: number, rx: number, ry: number, rot: number, a0: number, a1: number, ccw = false) { this.ellipticArc(cx, cy, rx, ry, rot, a0, a1, ccw); }

  arcTo(x1: number, y1: number, x2: number, y2: number, r: number) {
    // Rarely used by the drawers; a straight corner is a safe fallback.
    void r;
    this.lineTo(x1, y1);
    this.lineTo(x2, y2);
  }

  rect(x: number, y: number, w: number, h: number) {
    this.pushMove(x, y);
    this.lineTo(x + w, y);
    this.lineTo(x + w, y + h);
    this.lineTo(x, y + h);
    this.closePath();
  }

  roundRect(x: number, y: number, w: number, h: number, radii: number | DOMPointInit | (number | DOMPointInit)[] = 0) {
    const list = (Array.isArray(radii) ? radii : [radii]).map((r) => (typeof r === "number" ? r : (r.x ?? 0)));
    const [tl, tr, br, bl] = list.length === 1 ? [list[0], list[0], list[0], list[0]] : list.length === 2 ? [list[0], list[1], list[0], list[1]] : list.length === 3 ? [list[0], list[1], list[2], list[1]] : [list[0], list[1], list[2], list[3]];
    // Canvas scales radii down when they don't fit.
    const f = Math.min(1, Math.abs(w) / Math.max(1e-9, tl + tr), Math.abs(w) / Math.max(1e-9, bl + br), Math.abs(h) / Math.max(1e-9, tl + bl), Math.abs(h) / Math.max(1e-9, tr + br));
    const [a, b, c, d] = [tl * f, tr * f, br * f, bl * f];
    if (w < 0 || h < 0) return this.rect(x, y, w, h);
    this.pushMove(x + a, y);
    this.lineTo(x + w - b, y);
    if (b) this.arc(x + w - b, y + b, b, -Math.PI / 2, 0);
    this.lineTo(x + w, y + h - c);
    if (c) this.arc(x + w - c, y + h - c, c, 0, Math.PI / 2);
    this.lineTo(x + d, y + h);
    if (d) this.arc(x + d, y + h - d, d, Math.PI / 2, Math.PI);
    this.lineTo(x, y + a);
    if (a) this.arc(x + a, y + a, a, Math.PI, Math.PI * 1.5);
    this.closePath();
  }

  /* ---------------------------------------------------------- painting */

  private paintAttr(kind: "fill" | "stroke", p: Paint): string {
    if (typeof p === "string") {
      const { color, opacity } = splitColor(p);
      return ` ${kind}="${escapeXml(color)}"${opacity < 1 ? ` ${kind}-opacity="${n(opacity)}"` : ""}`;
    }
    const id = `${this.prefix}g${this.nextId++}`;
    const stops = p.stops
      .map((st) => {
        const { color, opacity } = splitColor(st.color);
        return `<stop offset="${n(Math.max(0, Math.min(1, st.offset)))}" stop-color="${escapeXml(color)}"${opacity < 1 ? ` stop-opacity="${n(opacity)}"` : ""}/>`;
      })
      .join("");
    const gt = isIdentity(this.s.m) ? "" : ` gradientTransform="matrix(${this.s.m.map(n).join(" ")})"`;
    if (p.kind === "linear") this.defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${n(p.x0)}" y1="${n(p.y0)}" x2="${n(p.x1)}" y2="${n(p.y1)}"${gt}>${stops}</linearGradient>`);
    else this.defs.push(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${n(p.x1)}" cy="${n(p.y1)}" r="${n(p.r1)}" fx="${n(p.x0)}" fy="${n(p.y0)}"${gt}>${stops}</radialGradient>`);
    return ` ${kind}="url(#${id})"`;
  }

  private alphaAttr() {
    return this.s.globalAlpha < 1 ? ` opacity="${n(this.s.globalAlpha)}"` : "";
  }

  private strokeAttrs(scale: number) {
    const s = this.s;
    let a = ` stroke-width="${n(s.lineWidth * scale)}"`;
    if (s.lineCap !== "butt") a += ` stroke-linecap="${s.lineCap}"`;
    if (s.lineJoin !== "miter") a += ` stroke-linejoin="${s.lineJoin}"`;
    else if (s.miterLimit !== 4) a += ` stroke-miterlimit="${n(s.miterLimit)}"`;
    if (s.dash.length && s.dash.some((d) => d > 0)) a += ` stroke-dasharray="${s.dash.map((d) => n(d * scale)).join(" ")}"`;
    return a;
  }

  fill(rule?: CanvasFillRule | unknown) {
    if (!this.path.length) return;
    const r = rule === "evenodd" ? ` fill-rule="evenodd"` : "";
    this.parts.push(`<path d="${this.path.join("")}"${this.paintAttr("fill", this.s.fillStyle)}${r}${this.alphaAttr()}/>`);
  }

  stroke() {
    if (!this.path.length) return;
    this.parts.push(`<path d="${this.path.join("")}" fill="none"${this.paintAttr("stroke", this.s.strokeStyle)}${this.strokeAttrs(scaleOf(this.s.m))}${this.alphaAttr()}/>`);
  }

  clip(rule?: CanvasFillRule | unknown) {
    const id = `${this.prefix}c${this.nextId++}`;
    const r = rule === "evenodd" ? ` clip-rule="evenodd"` : "";
    this.defs.push(`<clipPath id="${id}"><path d="${this.path.join("") || "M0 0Z"}"${r}/></clipPath>`);
    this.parts.push(`<g clip-path="url(#${id})">`);
    this.s.groups++;
  }

  fillRect(x: number, y: number, w: number, h: number) {
    const saved = this.path;
    const had = this.hasPoint;
    this.beginPath();
    this.rect(x, y, w, h);
    this.fill();
    this.path = saved;
    this.hasPoint = had;
  }

  strokeRect(x: number, y: number, w: number, h: number) {
    const saved = this.path;
    const had = this.hasPoint;
    this.beginPath();
    this.rect(x, y, w, h);
    this.stroke();
    this.path = saved;
    this.hasPoint = had;
  }

  /** Only a full clear is meaningful here (the drawers clear before drawing). */
  clearRect(x: number, y: number, w: number, h: number) {
    const [x0, y0] = apply(this.s.m, x, y);
    const [x1, y1] = apply(this.s.m, x + w, y + h);
    if (x0 <= 0 && y0 <= 0 && x1 >= this.width && y1 >= this.height && this.stack.length === 0) {
      this.parts = [];
      this.defs = [];
    }
  }

  /* -------------------------------------------------------------- text */

  measureText(text: string): TextMetrics {
    const f = this.resolve(this.s.font);
    const width = f.measure(text);
    return {
      width,
      actualBoundingBoxAscent: f.ascent,
      actualBoundingBoxDescent: f.descent,
      actualBoundingBoxLeft: 0,
      actualBoundingBoxRight: width,
      fontBoundingBoxAscent: f.ascent,
      fontBoundingBoxDescent: f.descent,
      emHeightAscent: f.ascent,
      emHeightDescent: f.descent,
      alphabeticBaseline: 0,
      hangingBaseline: f.ascent * 0.8,
      ideographicBaseline: -f.descent,
    } as TextMetrics;
  }

  private text(kind: "fill" | "stroke", text: string, x: number, y: number, maxWidth?: number) {
    if (!text) return;
    const f = this.resolve(this.s.font);
    const base = this.s.textBaseline;
    const dy = base === "top" || base === "hanging" ? f.ascent : base === "middle" ? (f.ascent - f.descent) / 2 : base === "bottom" || base === "ideographic" ? -f.descent : 0;
    const align = this.s.textAlign;
    const anchor = align === "center" ? "middle" : align === "right" || align === "end" ? "end" : "start";
    let m = mul(this.s.m, [1, 0, 0, 1, x, y + dy]);
    if (maxWidth !== undefined && Number.isFinite(maxWidth) && maxWidth > 0) {
      const w = f.measure(text);
      if (w > maxWidth) m = mul(m, [maxWidth / w, 0, 0, 1, 0, 0]);
    }
    if (f.oblique) m = mul(m, [1, 0, Math.tan((-12 * Math.PI) / 180), 1, 0, 0]);
    const paint =
      kind === "fill"
        ? this.paintAttr("fill", this.s.fillStyle)
        : ` fill="none"${this.paintAttr("stroke", this.s.strokeStyle)}${this.strokeAttrs(1)}`;
    this.parts.push(
      `<text x="0" y="0"${matrixAttr(m)} font-family="${escapeXml(f.family)}" font-size="${n(f.size)}"${anchor !== "start" ? ` text-anchor="${anchor}"` : ""}${paint}${this.alphaAttr()}>${escapeXml(text)}</text>`
    );
  }

  fillText(text: string, x: number, y: number, maxWidth?: number) { this.text("fill", text, x, y, maxWidth); }
  strokeText(text: string, x: number, y: number, maxWidth?: number) { this.text("stroke", text, x, y, maxWidth); }

  /* ------------------------------------------------------------ images */

  drawImage(img: SvgImage, ...a: number[]) {
    const iw = img.naturalWidth || img.width || 1;
    const ih = img.naturalHeight || img.height || 1;
    let [sx, sy, sw, sh, dx, dy, dw, dh] = [0, 0, iw, ih, 0, 0, iw, ih];
    if (a.length === 2) [dx, dy] = a;
    else if (a.length === 4) [dx, dy, dw, dh] = a;
    else if (a.length >= 8) [sx, sy, sw, sh, dx, dy, dw, dh] = a;
    if (!(sw > 0 && sh > 0 && dw > 0 && dh > 0) || !img.uri) return;
    const kx = dw / sw;
    const ky = dh / sh;
    const clip = `${this.prefix}c${this.nextId++}`;
    this.defs.push(`<clipPath id="${clip}"><rect x="${n(dx)}" y="${n(dy)}" width="${n(dw)}" height="${n(dh)}"/></clipPath>`);
    let filter = "";
    if (img.colorMatrix && img.colorMatrix.length === 20) {
      const fid = `${this.prefix}f${this.nextId++}`;
      this.defs.push(`<filter id="${fid}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${img.colorMatrix.map((v) => String(Math.round(v * 10000) / 10000)).join(" ")}"/></filter>`);
      filter = ` filter="url(#${fid})"`;
    }
    this.parts.push(
      `<g${matrixAttr(this.s.m)}${this.alphaAttr()}><g clip-path="url(#${clip})"><image x="${n(dx - sx * kx)}" y="${n(dy - sy * ky)}" width="${n(iw * kx)}" height="${n(ih * ky)}" preserveAspectRatio="none" href="${escapeXml(img.uri)}"${filter}/></g></g>`
    );
  }

  /** Pixel access isn't possible in a recorder; return an empty buffer so callers don't crash. */
  getImageData(_x: number, _y: number, w: number, h: number) {
    return { data: new Uint8ClampedArray(Math.max(0, w * h * 4)), width: w, height: h };
  }
  putImageData() {}

  /* ------------------------------------------------------------ output */

  /** The finished SVG document, sized `outW`×`outH` (default: the canvas size) with a viewBox in canvas pixels. */
  toSvg(outW = this.width, outH = this.height): string {
    const open = this.s.groups + this.stack.reduce((s, st) => s + st.groups, 0);
    const body = this.parts.join("") + "</g>".repeat(open);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${n(outW)}" height="${n(outH)}" viewBox="0 0 ${n(this.width)} ${n(this.height)}">${this.defs.length ? `<defs>${this.defs.join("")}</defs>` : ""}${body}</svg>`;
  }

  /** Drawing calls recorded so far (for tests). */
  get elementCount() {
    return this.parts.length;
  }
}

/** The recorder typed as a canvas context, for the website's drawing functions. */
export const asContext = (c: SvgCanvas) => c as unknown as CanvasRenderingContext2D;
