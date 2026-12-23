/**
 * Styled QR rendering: module shapes, finder-eye styles, colours and frames
 * with a caption. One geometry model drives both the SVG (preview, PNG and SVG
 * export) and a tiny rasteriser that the tests feed to jsQR, so every design is
 * proven to scan.
 */
import { msg } from "@/i18n/msg";

export type ModuleShape = "square" | "rounded" | "dots" | "fluid" | "classy" | "diamond" | "vbars" | "hbars";
export type EyeFrame = "square" | "soft" | "rounded" | "circle" | "leaf";
export type EyeBall = "square" | "rounded" | "circle" | "leaf";
export type FrameStyle = "none" | "caption" | "banner" | "banner-top" | "bubble" | "ticket" | "badge" | "corners";

export type QrLook = {
  module: ModuleShape;
  eyeFrame: EyeFrame;
  eyeBall: EyeBall;
  /** Module colour (always the darker colour). */
  dark: string;
  /** Optional second dark colour for a diagonal gradient; "" for none. */
  dark2: string;
  /** Optional eye colour; "" uses the module colour. */
  eye: string;
  light: string;
  frame: FrameStyle;
  /** Frame fill (filled frames) or caption colour (caption / corners). */
  frameColor: string;
  /** Caption colour on filled frames. */
  frameText: string;
  caption: string;
};

export const MODULE_SHAPES: { value: ModuleShape; label: string }[] = [
  { value: "square", label: msg("Square") },
  { value: "rounded", label: msg("Rounded") },
  { value: "dots", label: msg("Dots") },
  { value: "fluid", label: msg("Fluid") },
  { value: "classy", label: msg("Classy") },
  { value: "diamond", label: msg("Diamond") },
  { value: "vbars", label: msg("Vertical bars") },
  { value: "hbars", label: msg("Horizontal bars") },
];
export const EYE_FRAMES: { value: EyeFrame; label: string }[] = [
  { value: "square", label: msg("Square") },
  { value: "soft", label: msg("Soft") },
  { value: "rounded", label: msg("Rounded") },
  { value: "circle", label: msg("Circle") },
  { value: "leaf", label: msg("Leaf") },
];
export const EYE_BALLS: { value: EyeBall; label: string }[] = [
  { value: "square", label: msg("Square") },
  { value: "rounded", label: msg("Rounded") },
  { value: "circle", label: msg("Circle") },
  { value: "leaf", label: msg("Leaf") },
];
export const FRAME_STYLES: { value: FrameStyle; label: string }[] = [
  { value: "none", label: msg("No frame") },
  { value: "caption", label: msg("Caption only") },
  { value: "banner", label: msg("Banner below") },
  { value: "banner-top", label: msg("Banner above") },
  { value: "bubble", label: msg("Speech bubble") },
  { value: "ticket", label: msg("Ticket") },
  { value: "badge", label: msg("Badge tab") },
  { value: "corners", label: msg("Viewfinder corners") },
];

/** Eye combinations that some scanners find harder to lock on to. */
export const weakEyes = (look: Pick<QrLook, "eyeFrame" | "eyeBall">) => look.eyeFrame === "circle" && look.eyeBall === "square";

/** True when the frame paints its caption on `frameColor` (else on `light`). */
export const filledFrame = (f: FrameStyle) => f === "banner" || f === "banner-top" || f === "bubble" || f === "ticket" || f === "badge";

type Radii = [number, number, number, number]; // tl, tr, br, bl
export type Prim = { t: "rrect"; x: number; y: number; w: number; h: number; r: Radii } | { t: "circle"; cx: number; cy: number; r: number } | { t: "poly"; pts: [number, number][] };
export type Layer = { fill: string; tone: string; prims: Prim[]; cuts?: Prim[]; maskCuts?: boolean };
export type QrText = { x: number; y: number; size: number; text: string; color: string };
export type QrModel = { width: number; height: number; layers: Layer[]; texts: QrText[]; defs: string; extra: string };

const f = (v: number) => +v.toFixed(3);
const rr = (x: number, y: number, w: number, h: number, r: number | Radii = 0): Prim => ({ t: "rrect", x, y, w, h, r: typeof r === "number" ? [r, r, r, r] : r });

function primPath(p: Prim): string {
  if (p.t === "circle") return `M${f(p.cx - p.r)} ${f(p.cy)}a${f(p.r)} ${f(p.r)} 0 1 0 ${f(2 * p.r)} 0a${f(p.r)} ${f(p.r)} 0 1 0 ${f(-2 * p.r)} 0z`;
  if (p.t === "poly") return `M${p.pts.map(([x, y]) => `${f(x)} ${f(y)}`).join("L")}z`;
  const { x, y, w, h } = p;
  const m = Math.min(w, h) / 2;
  const [tl, tr, br, bl] = p.r.map((v) => Math.min(Math.max(0, v), m));
  if (!tl && !tr && !br && !bl) return `M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}z`;
  const arc = (r: number, ex: number, ey: number) => (r ? `A${f(r)} ${f(r)} 0 0 1 ${f(ex)} ${f(ey)}` : `L${f(ex)} ${f(ey)}`);
  return `M${f(x + tl)} ${f(y)}H${f(x + w - tr)}${arc(tr, x + w, y + tr)}V${f(y + h - br)}${arc(br, x + w - br, y + h)}H${f(x + bl)}${arc(bl, x, y + h - bl)}V${f(y + tl)}${arc(tl, x + tl, y)}z`;
}

function inside(p: Prim, px: number, py: number): boolean {
  if (p.t === "circle") return (px - p.cx) ** 2 + (py - p.cy) ** 2 <= p.r * p.r;
  if (p.t === "poly") {
    let c = false;
    const v = p.pts;
    for (let i = 0, j = v.length - 1; i < v.length; j = i++) {
      if (v[i][1] > py !== v[j][1] > py && px < ((v[j][0] - v[i][0]) * (py - v[i][1])) / (v[j][1] - v[i][1]) + v[i][0]) c = !c;
    }
    return c;
  }
  const { x, y, w, h } = p;
  if (px < x || py < y || px > x + w || py > y + h) return false;
  const m = Math.min(w, h) / 2;
  const [tl, tr, br, bl] = p.r.map((v) => Math.min(Math.max(0, v), m));
  const corner = (r: number, cx: number, cy: number, test: boolean) => !test || (px - cx) ** 2 + (py - cy) ** 2 <= r * r;
  return (
    corner(tl, x + tl, y + tl, px < x + tl && py < y + tl) &&
    corner(tr, x + w - tr, y + tr, px > x + w - tr && py < y + tr) &&
    corner(br, x + w - br, y + h - br, px > x + w - br && py > y + h - br) &&
    corner(bl, x + bl, y + h - bl, px < x + bl && py > y + h - bl)
  );
}

function bbox(p: Prim): [number, number, number, number] {
  if (p.t === "circle") return [p.cx - p.r, p.cy - p.r, p.cx + p.r, p.cy + p.r];
  if (p.t === "poly") {
    const xs = p.pts.map((q) => q[0]);
    const ys = p.pts.map((q) => q[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  }
  return [p.x, p.y, p.x + p.w, p.y + p.h];
}

const inFinder = (r: number, c: number, n: number) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);

/** Centres of the alignment patterns for a code of `n` modules (ISO/IEC 18004 table, as qrcode computes it). */
export function alignmentCentres(n: number): [number, number][] {
  const version = (n - 17) / 4;
  if (version < 2 || !Number.isInteger(version)) return [];
  const count = Math.floor(version / 7) + 2;
  const step = n === 145 ? 26 : Math.ceil((n - 13) / (2 * count - 2)) * 2;
  const pos = [n - 7];
  for (let i = 1; i < count - 1; i++) pos[i] = pos[i - 1] - step;
  pos.push(6);
  pos.reverse();
  const out: [number, number][] = [];
  for (let i = 0; i < count; i++) {
    for (let j = 0; j < count; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === count - 1) || (i === count - 1 && j === 0)) continue;
      out.push([pos[i], pos[j]]);
    }
  }
  return out;
}

/** Approximate caption font size that fits `maxW` (bold sans, slight tracking). */
export const fitCaption = (text: string, maxW: number, maxSize: number) => Math.min(maxSize, maxW / (Math.max(4, [...text].length) * 0.68));

export type BuildOptions = {
  margin: number;
  /** Fraction of the code kept clear for a logo (0 for none). */
  logoFraction?: number;
  logo?: { href: string; aspect: number };
  transparent?: boolean;
  /** Prefix for gradient and mask ids, unique per SVG on the page. */
  idPrefix?: string;
};

/** Builds the geometry of a styled, framed QR code in module units. */
export function buildQr(n: number, get: (r: number, c: number) => boolean, look: QrLook, o: BuildOptions): QrModel {
  const m = o.margin;
  const T = n + 2 * m;
  const id = o.idPrefix ?? "qr";
  const caption = look.caption.trim();
  const frame: FrameStyle = look.frame === "none" && caption ? "caption" : look.frame;
  const lightFill = o.transparent ? "" : look.light;

  // ── Frame layout ──
  let W = T;
  let H = T;
  let cx0 = 0;
  let cy0 = 0;
  const frameLayers: Layer[] = [];
  const texts: QrText[] = [];
  let codeRadius = 0;
  const solid = (prims: Prim[], cuts?: Prim[], maskCuts?: boolean): Layer => ({ fill: look.frameColor, tone: look.frameColor, prims, cuts, maskCuts });
  const text = (x: number, y: number, maxW: number, maxSize: number, color: string) => {
    if (caption) texts.push({ x, y, size: fitCaption(caption, maxW, maxSize), text: caption, color });
  };

  if (frame === "caption") {
    const capH = T * 0.17;
    H = T + capH;
    if (lightFill) frameLayers.push({ fill: lightFill, tone: lightFill, prims: [rr(0, 0, W, H)] });
    text(W / 2, T + capH * 0.38, T * 0.9, capH * 0.6, look.frameColor);
  } else if (frame === "banner" || frame === "banner-top") {
    const b = T * 0.05;
    const band = T * 0.2;
    W = T + 2 * b;
    H = T + 2 * b + band;
    cx0 = b;
    cy0 = frame === "banner" ? b : band + b;
    codeRadius = T * 0.035;
    frameLayers.push(solid([rr(0, 0, W, H, T * 0.07)]));
    text(W / 2, frame === "banner" ? T + 2 * b + band * 0.42 - b * 0.4 : band * 0.55 + b * 0.4, W * 0.88, band * 0.55, look.frameText);
  } else if (frame === "bubble") {
    const b = T * 0.04;
    const gap = T * 0.08;
    const ph = T * 0.17;
    W = T + 2 * b;
    H = T + 2 * b + gap + ph;
    cx0 = b;
    cy0 = b;
    codeRadius = T * 0.04;
    const py = T + 2 * b + gap;
    const pw = W * 0.86;
    const tip = T * 0.055;
    frameLayers.push(
      solid([
        rr(0, 0, W, T + 2 * b, T * 0.08),
        rr((W - pw) / 2, py, pw, ph, ph / 2),
        { t: "poly", pts: [[W / 2 - tip, py + 0.5], [W / 2, py - tip], [W / 2 + tip, py + 0.5]] },
      ])
    );
    text(W / 2, py + ph / 2, pw * 0.88, ph * 0.56, look.frameText);
  } else if (frame === "ticket") {
    const b = T * 0.07;
    const band = T * 0.2;
    W = T + 2 * b;
    H = T + 2 * b + band;
    cx0 = b;
    cy0 = b;
    codeRadius = T * 0.03;
    const sepY = T + 1.5 * b;
    const notch = T * 0.05;
    const cuts: Prim[] = [{ t: "circle", cx: 0, cy: sepY, r: notch }, { t: "circle", cx: W, cy: sepY, r: notch }];
    // Perforation: a row of small holes between the code and the stub.
    for (let x = notch * 2.2; x < W - notch * 2; x += T * 0.045) cuts.push({ t: "circle", cx: x, cy: sepY, r: T * 0.009 });
    frameLayers.push(solid([rr(0, 0, W, H, T * 0.05)], cuts, true));
    text(W / 2, sepY + (H - sepY) / 2, W * 0.8, band * 0.5, look.frameText);
  } else if (frame === "badge") {
    const b = T * 0.05;
    const ph = T * 0.16;
    W = T + 2 * b;
    H = T + 2 * b + ph * 0.55;
    cx0 = b;
    cy0 = b;
    codeRadius = T * 0.035;
    const pw = W * 0.72;
    const py = T + 2 * b - ph * 0.45;
    frameLayers.push(solid([rr(0, 0, W, T + 2 * b, T * 0.06), rr((W - pw) / 2, py, pw, ph, ph / 2)]));
    text(W / 2, py + ph / 2, pw * 0.86, ph * 0.56, look.frameText);
  } else if (frame === "corners") {
    const b = T * 0.07;
    const capH = caption ? T * 0.17 : 0;
    W = T + 2 * b;
    H = T + 2 * b + capH;
    cx0 = b;
    cy0 = b;
    if (lightFill) frameLayers.push({ fill: lightFill, tone: lightFill, prims: [rr(0, 0, W, H, T * 0.04)] });
    const t = T * 0.028;
    const L = T * 0.2;
    const e = b * 0.35;
    const R = W - e;
    const B = T + 2 * b - e;
    frameLayers.push(
      solid([
        rr(e, e, L, t, t / 2), rr(e, e, t, L, t / 2),
        rr(R - L, e, L, t, t / 2), rr(R - t, e, t, L, t / 2),
        rr(e, B - t, L, t, t / 2), rr(e, B - L, t, L, t / 2),
        rr(R - L, B - t, L, t, t / 2), rr(R - t, B - L, t, L, t / 2),
      ])
    );
    text(W / 2, T + 2 * b + capH * 0.38, W * 0.9, capH * 0.6, look.frameColor);
  } else if (lightFill) {
    // No frame: the light square is the code's own background (drawn below).
  }

  // ── Code ──
  const codeLayers: Layer[] = [];
  if (lightFill) codeLayers.push({ fill: lightFill, tone: lightFill, prims: [rr(cx0, cy0, T, T, codeRadius)] });
  const gradId = `${id}-g`;
  const moduleFill = look.dark2 ? `url(#${gradId})` : look.dark;
  const defs: string[] = [];
  if (look.dark2) {
    defs.push(`<linearGradient id="${gradId}" gradientUnits="userSpaceOnUse" x1="${f(cx0 + m)}" y1="${f(cy0 + m)}" x2="${f(cx0 + m + n)}" y2="${f(cy0 + m + n)}"><stop offset="0" stop-color="${look.dark}"/><stop offset="1" stop-color="${look.dark2}"/></linearGradient>`);
  }

  const frac = o.logoFraction ?? 0;
  const hole = frac > 0 ? Math.ceil(n * frac) | 1 : 0;
  const h0 = (n - hole) / 2;
  const inHole = (r: number, c: number) => hole > 0 && r >= h0 && r < h0 + hole && c >= h0 && c < h0 + hole;
  // Alignment patterns are drawn as solid rings (below) so scanners can still
  // correct perspective with dotted or barred module styles.
  const align = alignmentCentres(n).filter(([r, c]) => !inHole(r, c));
  const inAlign = (r: number, c: number) => align.some(([ar, ac]) => Math.abs(r - ar) <= 2 && Math.abs(c - ac) <= 2);
  const on = (r: number, c: number) => r >= 0 && c >= 0 && r < n && c < n && !inFinder(r, c, n) && !inHole(r, c) && !inAlign(r, c) && get(r, c);
  const ox = cx0 + m;
  const oy = cy0 + m;
  const mods: Prim[] = [];

  if (look.module === "vbars" || look.module === "hbars") {
    const vertical = look.module === "vbars";
    for (let a = 0; a < n; a++) {
      let start = -1;
      for (let b = 0; b <= n; b++) {
        const isOn = b < n && (vertical ? on(b, a) : on(a, b));
        if (isOn && start < 0) start = b;
        if (!isOn && start >= 0) {
          const len = b - start;
          mods.push(vertical ? rr(ox + a + 0.07, oy + start + 0.04, 0.86, len - 0.08, 0.43) : rr(ox + start + 0.04, oy + a + 0.07, len - 0.08, 0.86, 0.43));
          start = -1;
        }
      }
    }
  } else {
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (!on(r, c)) continue;
        const x = ox + c;
        const y = oy + r;
        switch (look.module) {
          case "square":
            mods.push(rr(x, y, 1, 1));
            break;
          case "rounded":
            mods.push(rr(x + 0.04, y + 0.04, 0.92, 0.92, 0.3));
            break;
          case "dots":
            mods.push({ t: "circle", cx: x + 0.5, cy: y + 0.5, r: 0.44 });
            break;
          case "classy":
            mods.push(rr(x, y, 1, 1, [0.5, 0, 0.5, 0]));
            break;
          case "diamond":
            mods.push({ t: "poly", pts: [[x + 0.5, y - 0.1], [x + 1.1, y + 0.5], [x + 0.5, y + 1.1], [x - 0.1, y + 0.5]] });
            break;
          case "fluid": {
            const u = on(r - 1, c);
            const d = on(r + 1, c);
            const l = on(r, c - 1);
            const rt = on(r, c + 1);
            const k = 0.5;
            mods.push(rr(x, y, 1 + (rt ? 0.02 : 0), 1 + (d ? 0.02 : 0), [!u && !l ? k : 0, !u && !rt ? k : 0, !d && !rt ? k : 0, !d && !l ? k : 0]));
            break;
          }
        }
      }
    }
  }
  codeLayers.push({ fill: moduleFill, tone: look.dark, prims: mods });
  for (const [ar, ac] of align) {
    const x = ox + ac - 2;
    const y = oy + ar - 2;
    const round = look.eyeFrame === "circle";
    const rad = look.eyeFrame === "square" ? 0 : 1.2;
    codeLayers.push({
      fill: moduleFill,
      tone: look.dark,
      prims: [round ? { t: "circle", cx: x + 2.5, cy: y + 2.5, r: 2.5 } : rr(x, y, 5, 5, rad)],
      cuts: [round ? { t: "circle", cx: x + 2.5, cy: y + 2.5, r: 1.5 } : rr(x + 1, y + 1, 3, 3, rad ? 0.4 : 0)],
    });
    codeLayers.push({ fill: moduleFill, tone: look.dark, prims: [round || look.module === "dots" ? { t: "circle", cx: x + 2.5, cy: y + 2.5, r: 0.55 } : rr(x + 2, y + 2, 1, 1, rad ? 0.25 : 0)] });
  }

  // ── Finder eyes ──
  const eyeFill = look.eye || moduleFill;
  const eyeTone = look.eye || look.dark;
  const corners: [number, number, number][] = [
    [0, 0, 2],
    [0, n - 7, 3],
    [n - 7, 0, 1],
  ];
  for (const [r0, c0, inward] of corners) {
    const x = ox + c0;
    const y = oy + r0;
    const radii = (big: number): Radii => [0, 1, 2, 3].map((i) => (i === inward ? 0 : big)) as Radii;
    let outer: Prim;
    let inner: Prim;
    switch (look.eyeFrame) {
      case "circle":
        outer = { t: "circle", cx: x + 3.5, cy: y + 3.5, r: 3.5 };
        inner = { t: "circle", cx: x + 3.5, cy: y + 3.5, r: 2.5 };
        break;
      case "rounded":
        outer = rr(x, y, 7, 7, 2.4);
        inner = rr(x + 1, y + 1, 5, 5, 1.4);
        break;
      case "soft":
        outer = rr(x, y, 7, 7, 1.4);
        inner = rr(x + 1, y + 1, 5, 5, 0.5);
        break;
      case "leaf":
        outer = rr(x, y, 7, 7, radii(3));
        inner = rr(x + 1, y + 1, 5, 5, radii(2));
        break;
      default:
        outer = rr(x, y, 7, 7);
        inner = rr(x + 1, y + 1, 5, 5);
    }
    codeLayers.push({ fill: eyeFill, tone: eyeTone, prims: [outer], cuts: [inner] });
    let ball: Prim;
    switch (look.eyeBall) {
      case "circle":
        ball = { t: "circle", cx: x + 3.5, cy: y + 3.5, r: 1.68 };
        break;
      case "rounded":
        ball = rr(x + 2, y + 2, 3, 3, 0.9);
        break;
      case "leaf":
        ball = rr(x + 2, y + 2, 3, 3, radii(1.4));
        break;
      default:
        ball = rr(x + 2, y + 2, 3, 3);
    }
    codeLayers.push({ fill: eyeFill, tone: eyeTone, prims: [ball] });
  }

  let extra = "";
  if (o.logo && hole > 0) {
    const pad = 0.6;
    const box = hole - pad * 2;
    let w = box;
    let h = box;
    if (o.logo.aspect > 1) h = box / o.logo.aspect;
    else w = box * o.logo.aspect;
    extra = `<image href="${o.logo.href}" x="${f(ox + h0 + pad + (box - w) / 2)}" y="${f(oy + h0 + pad + (box - h) / 2)}" width="${f(w)}" height="${f(h)}" preserveAspectRatio="xMidYMid meet"/>`;
  }

  return { width: W, height: H, layers: [...frameLayers, ...codeLayers], texts, defs: defs.join(""), extra };
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const CAPTION_FONT = "'Helvetica Neue', Helvetica, Arial, sans-serif";

/** Serialises a model to a standalone SVG string. */
export function modelToSvg(q: QrModel, idPrefix = "qr", square = false): string {
  const defs: string[] = q.defs ? [q.defs] : [];
  const body: string[] = [];
  q.layers.forEach((l, i) => {
    if (!l.prims.length) return;
    const d = l.prims.map(primPath).join("");
    if (l.cuts?.length && l.maskCuts) {
      const mid = `${idPrefix}-m${i}`;
      defs.push(`<mask id="${mid}" maskUnits="userSpaceOnUse" x="0" y="0" width="${f(q.width)}" height="${f(q.height)}"><rect width="${f(q.width)}" height="${f(q.height)}" fill="#fff"/><path fill="#000" d="${l.cuts.map(primPath).join("")}"/></mask>`);
      body.push(`<path fill="${l.fill}" d="${d}" mask="url(#${mid})"/>`);
    } else if (l.cuts?.length) {
      body.push(`<path fill="${l.fill}" fill-rule="evenodd" d="${d}${l.cuts.map(primPath).join("")}"/>`);
    } else body.push(`<path fill="${l.fill}" d="${d}"/>`);
  });
  for (const t of q.texts) {
    body.push(`<text x="${f(t.x)}" y="${f(t.y)}" text-anchor="middle" dominant-baseline="central" font-family="${CAPTION_FONT}" font-weight="800" letter-spacing="${f(t.size * 0.05)}" font-size="${f(t.size)}" fill="${t.color}">${esc(t.text)}</text>`);
  }
  const crisp = square ? ` shape-rendering="crispEdges"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(q.width)} ${f(q.height)}"${crisp}>${defs.length ? `<defs>${defs.join("")}</defs>` : ""}${body.join("")}${q.extra}</svg>`;
}

/** Convenience: build and serialise in one go. */
export function styledQrSvg(n: number, get: (r: number, c: number) => boolean, look: QrLook, o: BuildOptions): string {
  const q = buildQr(n, get, look, o);
  return modelToSvg(q, o.idPrefix, look.module === "square" && look.eyeFrame === "square" && look.eyeBall === "square" && look.frame === "none" && !look.caption.trim());
}

const hexRgb = (hex: string): [number, number, number] => {
  const v = hex.replace("#", "");
  const full = v.length === 3 ? v.split("").map((x) => x + x).join("") : v.slice(0, 6);
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) || 0) as [number, number, number];
};

/**
 * Rasterises a model (without text or logo) at `scale` pixels per module into
 * RGBA, sampling pixel centres. Used by tests to prove each design scans.
 */
export function rasterise(q: QrModel, scale: number, page = "#ffffff"): { data: Uint8ClampedArray; width: number; height: number } {
  const width = Math.ceil(q.width * scale);
  const height = Math.ceil(q.height * scale);
  const data = new Uint8ClampedArray(width * height * 4);
  const [pr, pg, pb] = hexRgb(page);
  for (let i = 0; i < width * height; i++) data.set([pr, pg, pb, 255], i * 4);
  const mask = new Uint8Array(width * height);
  const mark = (p: Prim, value: number) => {
    const [x0, y0, x1, y1] = bbox(p);
    for (let py = Math.max(0, Math.floor(y0 * scale)); py < Math.min(height, Math.ceil(y1 * scale)); py++) {
      for (let px = Math.max(0, Math.floor(x0 * scale)); px < Math.min(width, Math.ceil(x1 * scale)); px++) {
        if (inside(p, (px + 0.5) / scale, (py + 0.5) / scale)) mask[py * width + px] = value;
      }
    }
  };
  for (const l of q.layers) {
    mask.fill(0);
    for (const p of l.prims) mark(p, 1);
    for (const p of l.cuts ?? []) mark(p, 0);
    const [r, g, b] = hexRgb(l.tone);
    for (let i = 0; i < mask.length; i++) if (mask[i]) data.set([r, g, b, 255], i * 4);
  }
  return { data, width, height };
}
