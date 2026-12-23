/**
 * Pure CSS builders for the CSS generator tools (shadows, radius, glass,
 * neumorphism, neo-brutalism, buttons, clamp). No DOM; unit-tested.
 */
import { mix, parseColor, rgbToHex, type RGB } from "./color";
import { msg } from "@/i18n/msg";

const r2 = (v: number, d = 2) => {
  const f = 10 ** d;
  const out = Math.round(v * f) / f;
  return Object.is(out, -0) ? 0 : out;
};
const px = (v: number) => (v === 0 ? "0" : `${r2(v)}px`);

/** "#5b3df5" + 40 (%) → "rgba(91, 61, 245, 0.4)"; opaque colours stay hex. */
export function rgba(hex: string, opacityPct = 100): string {
  const c = parseColor(hex) ?? { r: 0, g: 0, b: 0 };
  const a = Math.min(100, Math.max(0, opacityPct)) / 100;
  if (a >= 1) return rgbToHex(c, false);
  return `rgba(${Math.round(c.r)}, ${Math.round(c.g)}, ${Math.round(c.b)}, ${r2(a)})`;
}

/** Turns a CSS value into a Tailwind arbitrary value (spaces → underscores). */
export function twArbitrary(value: string): string {
  return value.trim().replace(/,\s+/g, ",").replace(/\s+/g, "_");
}

/* ----------------------------------------------------------- box-shadow */

export type ShadowLayer = { x: number; y: number; blur: number; spread: number; color: string; opacity: number; inset: boolean };

export function boxShadowCss(layers: ShadowLayer[]): string {
  if (!layers.length) return "none";
  return layers
    .map((l) => `${l.inset ? "inset " : ""}${px(l.x)} ${px(l.y)} ${px(l.blur)} ${px(l.spread)} ${rgba(l.color, l.opacity)}`)
    .join(", ");
}

/* ---------------------------------------------------------- text-shadow */

export type TextShadowLayer = { x: number; y: number; blur: number; color: string; opacity: number };

export function textShadowCss(layers: TextShadowLayer[]): string {
  if (!layers.length) return "none";
  return layers.map((l) => `${px(l.x)} ${px(l.y)} ${px(l.blur)} ${rgba(l.color, l.opacity)}`).join(", ");
}

/** A solid diagonal "long shadow": one 1px step per layer up to `length`. */
export function longShadow(length: number, color: string, angleDeg = 45): TextShadowLayer[] {
  const rad = (angleDeg * Math.PI) / 180;
  return Array.from({ length: Math.max(1, Math.round(length)) }, (_, i) => ({
    x: r2(Math.cos(rad) * (i + 1), 2),
    y: r2(Math.sin(rad) * (i + 1), 2),
    blur: 0,
    color,
    opacity: 100,
  }));
}

/** Stacked extrusion that darkens with depth, plus a soft drop at the end. */
export function extrude3d(depth: number, color: string): TextShadowLayer[] {
  const base = parseColor(color) ?? { r: 120, g: 120, b: 120 };
  const steps: TextShadowLayer[] = Array.from({ length: depth }, (_, i) => ({
    x: 0,
    y: i + 1,
    blur: 0,
    color: rgbToHex(mix(base, { r: 0, g: 0, b: 0 }, (i / Math.max(1, depth)) * 0.35), false),
    opacity: 100,
  }));
  steps.push({ x: 0, y: depth + 2, blur: depth + 4, color: "#000000", opacity: 30 });
  return steps;
}

/** Glow layers of increasing blur. */
export function neon(color: string): TextShadowLayer[] {
  return [
    { x: 0, y: 0, blur: 4, color: "#ffffff", opacity: 90 },
    { x: 0, y: 0, blur: 10, color, opacity: 100 },
    { x: 0, y: 0, blur: 21, color, opacity: 100 },
    { x: 0, y: 0, blur: 42, color, opacity: 80 },
    { x: 0, y: 0, blur: 82, color, opacity: 60 },
  ];
}

/** Eight 1-direction hard shadows that fake a text outline. */
export function outline(width: number, color: string): TextShadowLayer[] {
  const out: TextShadowLayer[] = [];
  for (const [dx, dy] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]]) {
    out.push({ x: dx * width, y: dy * width, blur: 0, color, opacity: 100 });
  }
  return out;
}

/* -------------------------------------------------------- border-radius */

export type Corner = { x: number; y: number };
export type Corners = { tl: Corner; tr: Corner; br: Corner; bl: Corner };

/** Collapses four values to the shortest equivalent shorthand. */
export function shorthand4(v: [string, string, string, string]): string {
  const [a, b, c, d] = v;
  if (a === b && b === c && c === d) return a;
  if (a === c && b === d) return `${a} ${b}`;
  if (b === d) return `${a} ${b} ${c}`;
  return `${a} ${b} ${c} ${d}`;
}

export function borderRadiusCss(c: Corners, unit: "px" | "%"): string {
  const f = (n: number) => (n === 0 ? "0" : `${r2(n)}${unit}`);
  const h = shorthand4([f(c.tl.x), f(c.tr.x), f(c.br.x), f(c.bl.x)]);
  const v = shorthand4([f(c.tl.y), f(c.tr.y), f(c.br.y), f(c.bl.y)]);
  return h === v ? h : `${h} / ${v}`;
}

/* ---------------------------------------------------------- glassmorphism */

export type GlassOptions = { tint: string; opacity: number; blur: number; saturation: number; borderOpacity: number; radius: number; shadow: boolean };

export function glassCss(o: GlassOptions): string[] {
  const lines = [
    `background: ${rgba(o.tint, o.opacity)};`,
    `backdrop-filter: blur(${r2(o.blur)}px) saturate(${Math.round(o.saturation)}%);`,
    `-webkit-backdrop-filter: blur(${r2(o.blur)}px) saturate(${Math.round(o.saturation)}%);`,
    `border: 1px solid ${rgba("#ffffff", o.borderOpacity)};`,
    `border-radius: ${px(o.radius)};`,
  ];
  if (o.shadow) lines.push("box-shadow: 0 8px 32px rgba(0, 0, 0, 0.18);");
  return lines;
}

/* ----------------------------------------------------------- neumorphism */

export type NeuShape = "flat" | "concave" | "convex" | "pressed";
export type LightSource = "top-left" | "top-right" | "bottom-right" | "bottom-left";
export type NeuOptions = { color: string; radius: number; distance: number; blur: number; intensity: number; shape: NeuShape; light: LightSource };

/** Lighter/darker shades of the base colour, `intensity` 0–1 (0.15 is typical). */
export function neuShades(color: string, intensity: number): { light: string; dark: string; lighter: string; darker: string } {
  const c: RGB = parseColor(color) ?? { r: 224, g: 224, b: 224 };
  const lift = (amt: number) => rgbToHex({ r: Math.min(255, c.r * (1 + amt)), g: Math.min(255, c.g * (1 + amt)), b: Math.min(255, c.b * (1 + amt)) }, false);
  return {
    light: lift(intensity),
    dark: lift(-intensity),
    lighter: lift(intensity / 2.5),
    darker: lift(-intensity / 2.5),
  };
}

export function neumorphismCss(o: NeuOptions): string[] {
  const { light, dark, lighter, darker } = neuShades(o.color, o.intensity);
  const sx = o.light === "top-left" || o.light === "bottom-left" ? 1 : -1;
  const sy = o.light === "top-left" || o.light === "top-right" ? 1 : -1;
  const d = o.distance;
  const angle = { "top-left": 145, "top-right": 225, "bottom-right": 315, "bottom-left": 45 }[o.light];
  const inset = o.shape === "pressed" ? "inset " : "";
  const shadow = `${inset}${px(sx * d)} ${px(sy * d)} ${px(o.blur)} ${dark}, ${inset}${px(-sx * d)} ${px(-sy * d)} ${px(o.blur)} ${light}`;
  const bg =
    o.shape === "concave"
      ? `linear-gradient(${angle}deg, ${darker}, ${lighter})`
      : o.shape === "convex"
        ? `linear-gradient(${angle}deg, ${lighter}, ${darker})`
        : rgbToHex(parseColor(o.color) ?? { r: 224, g: 224, b: 224 }, false);
  return [`border-radius: ${px(o.radius)};`, `background: ${bg};`, `box-shadow: ${shadow};`];
}

/* --------------------------------------------------------- neo-brutalism */

export type BrutalOptions = { bg: string; text: string; border: string; borderWidth: number; offsetX: number; offsetY: number; shadow: string; radius: number; hoverLift: boolean };

export function brutalShadow(o: Pick<BrutalOptions, "offsetX" | "offsetY" | "shadow">): string {
  return `${px(o.offsetX)} ${px(o.offsetY)} 0 0 ${rgba(o.shadow)}`;
}

export function brutalCss(o: BrutalOptions, selector = ".brutal"): string {
  const base = [
    `${selector} {`,
    `  background: ${rgba(o.bg)};`,
    `  color: ${rgba(o.text)};`,
    `  border: ${px(o.borderWidth)} solid ${rgba(o.border)};`,
    `  border-radius: ${px(o.radius)};`,
    `  box-shadow: ${brutalShadow(o)};`,
  ];
  if (!o.hoverLift) return [...base, "}"].join("\n");
  return [
    ...base,
    "  transition: transform 0.12s ease, box-shadow 0.12s ease;",
    "}",
    `${selector}:hover {`,
    `  transform: translate(${px(-o.offsetX / 2)}, ${px(-o.offsetY / 2)});`,
    `  box-shadow: ${brutalShadow({ ...o, offsetX: o.offsetX * 1.5, offsetY: o.offsetY * 1.5 })};`,
    "}",
    `${selector}:active {`,
    `  transform: translate(${px(o.offsetX)}, ${px(o.offsetY)});`,
    "  box-shadow: none;",
    "}",
  ].join("\n");
}

export function brutalTailwind(o: BrutalOptions): string {
  const cls = [
    `bg-[${rgba(o.bg)}]`,
    `text-[${rgba(o.text)}]`,
    `border-[${o.borderWidth}px]`,
    `border-[${rgba(o.border)}]`,
    `rounded-[${o.radius}px]`,
    `shadow-[${twArbitrary(brutalShadow(o))}]`,
  ];
  if (o.hoverLift) {
    cls.push(
      "transition",
      `hover:-translate-x-[${r2(o.offsetX / 2)}px]`,
      `hover:-translate-y-[${r2(o.offsetY / 2)}px]`,
      `hover:shadow-[${twArbitrary(brutalShadow({ ...o, offsetX: o.offsetX * 1.5, offsetY: o.offsetY * 1.5 }))}]`,
      `active:translate-x-[${o.offsetX}px]`,
      `active:translate-y-[${o.offsetY}px]`,
      "active:shadow-none"
    );
  }
  return cls.join(" ");
}

/* ---------------------------------------------------------------- button */

export type ShadowKind = "none" | "soft" | "medium" | "hard" | "glow";
export type ButtonState = { bg: string; text: string; border: string; shadow: ShadowKind; lift: number };
export type ButtonOptions = {
  normal: ButtonState;
  hover: ButtonState;
  active: ButtonState;
  focusRing: string;
  ringWidth: number;
  ringOffset: number;
  borderWidth: number;
  radius: number;
  padX: number;
  padY: number;
  fontSize: number;
  fontWeight: number;
  uppercase: boolean;
  duration: number;
};

export function shadowFor(kind: ShadowKind, color: string): string {
  switch (kind) {
    case "soft":
      return "0 1px 2px rgba(0, 0, 0, 0.12), 0 2px 6px rgba(0, 0, 0, 0.08)";
    case "medium":
      return "0 4px 10px rgba(0, 0, 0, 0.16), 0 2px 4px rgba(0, 0, 0, 0.1)";
    case "hard":
      return "4px 4px 0 0 #111111";
    case "glow":
      return `0 0 0 4px ${rgba(color, 25)}, 0 6px 18px ${rgba(color, 45)}`;
    default:
      return "none";
  }
}

function stateLines(s: ButtonState, base?: ButtonState): string[] {
  const out: string[] = [];
  if (!base || s.bg !== base.bg) out.push(`background: ${s.bg};`);
  if (!base || s.text !== base.text) out.push(`color: ${s.text};`);
  if (!base || s.border !== base.border) out.push(`border-color: ${s.border};`);
  if (!base || s.shadow !== base.shadow || s.bg !== base.bg) out.push(`box-shadow: ${shadowFor(s.shadow, s.bg)};`);
  if (!base || s.lift !== base.lift) out.push(`transform: ${s.lift ? `translateY(${px(-s.lift)})` : "none"};`);
  return out;
}

/**
 * Full button CSS. `extra` adds selectors per state (used by the preview to
 * pin a state, e.g. ".btn.is-hover"), so the copied CSS stays clean.
 */
export function buttonCss(o: ButtonOptions, cls = "btn", extra?: { hover?: string; active?: string; focus?: string }): string {
  const block = (sel: string, lines: string[]) => (lines.length ? `${sel} {\n${lines.map((l) => `  ${l}`).join("\n")}\n}` : "");
  const sel = (pseudo: string, x?: string) => `.${cls}${pseudo}${x ? `,\n.${cls}${x}` : ""}`;
  const base = [
    "display: inline-flex;",
    "align-items: center;",
    "justify-content: center;",
    "gap: 0.5em;",
    `padding: ${px(o.padY)} ${px(o.padX)};`,
    `font-size: ${px(o.fontSize)};`,
    `font-weight: ${o.fontWeight};`,
    "line-height: 1.2;",
    ...(o.uppercase ? ["text-transform: uppercase;", "letter-spacing: 0.04em;"] : []),
    `border: ${px(o.borderWidth)} solid ${o.normal.border};`,
    `border-radius: ${px(o.radius)};`,
    `background: ${o.normal.bg};`,
    `color: ${o.normal.text};`,
    `box-shadow: ${shadowFor(o.normal.shadow, o.normal.bg)};`,
    ...(o.normal.lift ? [`transform: translateY(${px(-o.normal.lift)});`] : []),
    "cursor: pointer;",
    `transition: background-color ${o.duration}ms ease, color ${o.duration}ms ease, border-color ${o.duration}ms ease, box-shadow ${o.duration}ms ease, transform ${o.duration}ms ease;`,
  ];
  const hover = stateLines(o.hover, o.normal);
  const active = stateLines(o.active, o.hover);
  const focus = [`outline: ${px(o.ringWidth)} solid ${o.focusRing};`, `outline-offset: ${px(o.ringOffset)};`];
  return [
    block(`.${cls}`, base),
    block(sel(":hover", extra?.hover), hover),
    block(sel(":active", extra?.active), active),
    block(sel(":focus-visible", extra?.focus), focus),
    block(`.${cls}:disabled`, ["opacity: 0.5;", "cursor: not-allowed;", "transform: none;"]),
  ]
    .filter(Boolean)
    .join("\n\n");
}

export function buttonTailwind(o: ButtonOptions): string {
  const t = (prefix: string, s: ButtonState, base?: ButtonState) => {
    const c: string[] = [];
    if (!base || s.bg !== base.bg) c.push(`${prefix}bg-[${s.bg}]`);
    if (!base || s.text !== base.text) c.push(`${prefix}text-[${s.text}]`);
    if (!base || s.border !== base.border) c.push(`${prefix}border-[${s.border}]`);
    if (!base || s.shadow !== base.shadow || s.bg !== base.bg) c.push(s.shadow === "none" ? `${prefix}shadow-none` : `${prefix}shadow-[${twArbitrary(shadowFor(s.shadow, s.bg))}]`);
    if (!base || s.lift !== base.lift) c.push(s.lift ? `${prefix}-translate-y-[${s.lift}px]` : `${prefix}translate-y-0`);
    return c;
  };
  return [
    "inline-flex items-center justify-center gap-2 leading-tight cursor-pointer",
    `px-[${o.padX}px] py-[${o.padY}px] text-[${o.fontSize}px] font-[${o.fontWeight}]`,
    o.uppercase ? "uppercase tracking-wide" : "",
    `border-[${o.borderWidth}px] rounded-[${o.radius}px]`,
    ...t("", o.normal).filter((c) => !(c === "translate-y-0" || c === "shadow-none")),
    ...t("hover:", o.hover, o.normal),
    ...t("active:", o.active, o.hover),
    `transition duration-[${o.duration}ms]`,
    `focus-visible:outline-[${o.ringWidth}px] focus-visible:outline-offset-[${o.ringOffset}px] focus-visible:outline-[${o.focusRing}]`,
    "disabled:opacity-50 disabled:cursor-not-allowed",
  ]
    .filter(Boolean)
    .join(" ");
}

/* ----------------------------------------------------------------- clamp */

export type ClampInput = { minSize: number; maxSize: number; minVw: number; maxVw: number; root: number; unit: "rem" | "px" };

/** Fluid value: linear between (minVw, minSize) and (maxVw, maxSize), all in px. */
export function fluidParts(i: ClampInput): { slope: number; intercept: number } {
  if (!(i.maxVw > i.minVw)) throw new Error(msg("The maximum viewport must be wider than the minimum viewport."));
  const slope = (i.maxSize - i.minSize) / (i.maxVw - i.minVw);
  return { slope, intercept: i.minSize - slope * i.minVw };
}

/** clamp(min, intercept + slope·100vw, max), with min ≤ max as CSS requires. */
export function clampCss(i: ClampInput): string {
  if (!(i.root > 0)) throw new Error(msg("The root font size must be above zero."));
  const { slope, intercept } = fluidParts(i);
  const u = (v: number) => (i.unit === "rem" ? `${r2(v / i.root, 4)}rem` : `${r2(v, 2)}px`);
  const lo = Math.min(i.minSize, i.maxSize);
  const hi = Math.max(i.minSize, i.maxSize);
  if (slope === 0) return u(i.minSize);
  const vw = r2(slope * 100, 4);
  const pref = intercept === 0 ? `${vw}vw` : `${u(intercept)} ${vw < 0 ? "-" : "+"} ${Math.abs(vw)}vw`;
  return `clamp(${u(lo)}, ${pref}, ${u(hi)})`;
}

/** The px value a clamp() produces at a given viewport width. */
export function clampAt(i: ClampInput, viewport: number): number {
  const { slope, intercept } = fluidParts(i);
  const lo = Math.min(i.minSize, i.maxSize);
  const hi = Math.max(i.minSize, i.maxSize);
  return Math.min(hi, Math.max(lo, intercept + slope * viewport));
}

export type FluidStep = { name: string; step: number; min: number; max: number; css: string };

/**
 * Fluid type scale (Utopia-style): base size and ratio at each end, steps
 * from `from` to `to` (0 = base).
 */
export function fluidScale(o: { minBase: number; maxBase: number; minRatio: number; maxRatio: number; from: number; to: number; minVw: number; maxVw: number; root: number; unit: "rem" | "px" }): FluidStep[] {
  if (!(o.minRatio > 0 && o.maxRatio > 0)) throw new Error(msg("Ratios must be above zero."));
  const names: Record<number, string> = { [-3]: "2xs", [-2]: "xs", [-1]: "sm", 0: "base", 1: "lg", 2: "xl", 3: "2xl", 4: "3xl", 5: "4xl", 6: "5xl", 7: "6xl" };
  const out: FluidStep[] = [];
  for (let s = o.to; s >= o.from; s--) {
    const min = o.minBase * o.minRatio ** s;
    const max = o.maxBase * o.maxRatio ** s;
    out.push({ name: names[s] ?? `step-${s}`, step: s, min, max, css: clampCss({ minSize: min, maxSize: max, minVw: o.minVw, maxVw: o.maxVw, root: o.root, unit: o.unit }) });
  }
  return out;
}
