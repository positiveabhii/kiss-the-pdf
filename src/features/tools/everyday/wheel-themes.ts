import type { TemplateMeta } from "@/features/tools/kit/templates/TemplateGallery";
import { contrastRatio } from "./qr-core";
import { msg } from "@/i18n/msg";

/**
 * Looks for the spinning wheel. Purely visual: the winner is drawn with the
 * crypto generator before the wheel moves, so a theme can never change the
 * odds. Label colour is picked per segment for WCAG AA contrast.
 */
export type WheelRim = "plain" | "thick" | "double" | "lights" | "none";
export type WheelHub = "plain" | "ring" | "star" | "dot";
export type WheelPointer = "triangle" | "pin" | "arrow" | "notch";

export type WheelTheme = TemplateMeta & {
  colors: string[];
  stroke: string;
  strokeWidth: number;
  rim: WheelRim;
  rimColor: string;
  lightColor: string;
  hub: WheelHub;
  hubColor: string;
  hubStroke: string;
  pointer: WheelPointer;
  pointerColor: string;
  pointerStroke: string;
  /** Library font slug for the labels. */
  font: string;
  /** Panel background behind the wheel and the colour of text on it. */
  bg: string;
  fg: string;
  shadow: boolean;
};

const base = {
  stroke: "#15112e",
  strokeWidth: 1.2,
  rim: "plain" as WheelRim,
  rimColor: "#15112e",
  lightColor: "#fff7c2",
  hub: "plain" as WheelHub,
  hubColor: "#fffbf2",
  hubStroke: "#15112e",
  pointer: "triangle" as WheelPointer,
  pointerColor: "#ff8a6b",
  pointerStroke: "#15112e",
  font: "bricolage-grotesque",
  bg: "#fffbf2",
  fg: "#15112e",
  shadow: true,
};
const w = (x: Partial<WheelTheme> & Pick<WheelTheme, "id" | "name" | "group" | "description" | "colors">): WheelTheme => ({ ...base, ...x });

export const WHEEL_THEMES: WheelTheme[] = [
  // ── Playful ──
  w({ id: "classic", name: "Classic", group: msg("Playful"), description: "The original bright palette with ink outlines.", colors: ["#5b3df5", "#ffd45c", "#9bebc2", "#ff8a6b", "#a9c8ff", "#ff9ccf", "#7fdbe0", "#ffbf7a", "#c6f07e", "#c8bcff"] }),
  w({ id: "pastel-party", name: "Pastel party", group: msg("Playful"), description: "Soft sorbet colours and a rounded hub for kids' parties.", colors: ["#ffd6e0", "#ffefb5", "#c8f2dc", "#cfe3ff", "#e7d9ff", "#ffdcc2"], stroke: "#ffffff", strokeWidth: 2, rim: "thick", rimColor: "#f9a8d4", hub: "ring", hubColor: "#ffffff", hubStroke: "#f472b6", pointer: "pin", pointerColor: "#db2777", pointerStroke: "#ffffff", font: "baloo-2", bg: "#fff5f9", fg: "#5b1a3a", shadow: false }),
  w({ id: "rainbow", name: "Rainbow", group: msg("Playful"), description: "Full-spectrum segments for classrooms and game nights.", colors: ["#ef4444", "#f97316", "#facc15", "#22c55e", "#06b6d4", "#3b82f6", "#7c3aed", "#ec4899"], stroke: "#ffffff", strokeWidth: 1.6, rim: "thick", rimColor: "#1f2937", hub: "star", hubColor: "#facc15", hubStroke: "#1f2937", pointerColor: "#1f2937", pointerStroke: "#ffffff", font: "righteous", bg: "#f8fafc", fg: "#1f2937" }),
  w({ id: "game-show", name: "Game show", group: msg("Playful"), description: "Studio blue and yellow with marquee lights round the rim.", colors: ["#1d4ed8", "#facc15", "#dc2626", "#ffffff", "#1d4ed8", "#facc15", "#16a34a", "#ffffff"], stroke: "#0f172a", strokeWidth: 1.4, rim: "lights", rimColor: "#0f172a", lightColor: "#fde68a", hub: "star", hubColor: "#facc15", hubStroke: "#0f172a", pointer: "arrow", pointerColor: "#dc2626", pointerStroke: "#0f172a", font: "bungee", bg: "#0b1a4a", fg: "#ffffff", shadow: false }),
  w({ id: "candy", name: "Candy shop", group: msg("Playful"), description: "Pink, mint and bubblegum stripes with a sweet swirl hub.", colors: ["#ff4f9a", "#ffffff", "#3dd6b5", "#ffffff", "#ffb020", "#ffffff"], stroke: "#7a1f4a", strokeWidth: 1.2, rim: "double", rimColor: "#7a1f4a", hub: "ring", hubColor: "#ffd1e6", hubStroke: "#7a1f4a", pointerColor: "#7a1f4a", pointerStroke: "#ffffff", font: "shrikhand", bg: "#fff0f7", fg: "#7a1f4a", shadow: false }),
  w({ id: "neon-arcade", name: "Neon arcade", group: msg("Playful"), description: "Electric neon on black for streams and gaming giveaways.", colors: ["#22d3ee", "#a3e635", "#f472b6", "#facc15", "#a78bfa", "#fb923c"], stroke: "#030712", strokeWidth: 2, rim: "lights", rimColor: "#111827", lightColor: "#f0abfc", hub: "dot", hubColor: "#111827", hubStroke: "#22d3ee", pointer: "arrow", pointerColor: "#22d3ee", pointerStroke: "#030712", font: "space-mono", bg: "#030712", fg: "#e5e7eb", shadow: false }),

  // ── Events ──
  w({ id: "casino", name: "Casino night", group: msg("Events"), description: "Red, black and gold with bulb lights for fundraisers and raffles.", colors: ["#b91c1c", "#111111", "#b91c1c", "#111111", "#b91c1c", "#111111", "#ca8a04", "#111111"], stroke: "#fbbf24", strokeWidth: 1, rim: "lights", rimColor: "#78350f", lightColor: "#fef08a", hub: "star", hubColor: "#fbbf24", hubStroke: "#78350f", pointer: "pin", pointerColor: "#fbbf24", pointerStroke: "#78350f", font: "abril-fatface", bg: "#14532d", fg: "#fef9c3", shadow: false }),
  w({ id: "lucky-draw", name: "Lucky draw", group: msg("Events"), description: "Red and gold for festival raffles and office lucky draws.", colors: ["#dc2626", "#f59e0b", "#b91c1c", "#fbbf24"], stroke: "#7f1d1d", strokeWidth: 1.2, rim: "double", rimColor: "#f59e0b", hub: "ring", hubColor: "#fef3c7", hubStroke: "#b45309", pointer: "triangle", pointerColor: "#fbbf24", pointerStroke: "#7f1d1d", font: "rozha-one", bg: "#7f1d1d", fg: "#fef3c7", shadow: false }),
  w({ id: "festive", name: "Festive season", group: msg("Events"), description: "Holly red, pine green and cream for holiday gift swaps.", colors: ["#b91c1c", "#f5efe0", "#166534", "#f5efe0"], stroke: "#3f2a14", strokeWidth: 1, rim: "thick", rimColor: "#a16207", hub: "star", hubColor: "#facc15", hubStroke: "#3f2a14", pointerColor: "#166534", pointerStroke: "#f5efe0", font: "young-serif", bg: "#fbf7ee", fg: "#3f2a14" }),
  w({ id: "wedding", name: "Wedding games", group: msg("Events"), description: "Blush, sage and ivory with a thin gold rim for receptions.", colors: ["#f6dcdc", "#e3ead9", "#fbf6ee", "#ead6c8"], stroke: "#b08d57", strokeWidth: 0.8, rim: "double", rimColor: "#b08d57", hub: "ring", hubColor: "#fbf6ee", hubStroke: "#b08d57", pointer: "pin", pointerColor: "#8a6a3a", pointerStroke: "#fbf6ee", font: "cormorant-garamond", bg: "#fffaf5", fg: "#5c4326", shadow: false }),
  w({ id: "royal", name: "Royal", group: msg("Events"), description: "Deep purple and gold for award nights and prize draws.", colors: ["#4c1d95", "#fbbf24", "#6d28d9", "#fde68a"], stroke: "#2e1065", strokeWidth: 1.2, rim: "thick", rimColor: "#fbbf24", hub: "star", hubColor: "#fbbf24", hubStroke: "#2e1065", pointerColor: "#fbbf24", pointerStroke: "#2e1065", font: "cinzel", bg: "#1e1b4b", fg: "#fde68a", shadow: false }),

  // ── Calm ──
  w({ id: "ocean", name: "Ocean", group: msg("Calm"), description: "Sea blues and sand for a cool, quiet look.", colors: ["#0c4a6e", "#7dd3fc", "#0369a1", "#e0f2fe", "#075985", "#bae6fd"], stroke: "#ffffff", strokeWidth: 1.4, rim: "thick", rimColor: "#0c4a6e", hub: "ring", hubColor: "#f0f9ff", hubStroke: "#0c4a6e", pointerColor: "#f59e0b", pointerStroke: "#0c4a6e", font: "josefin-sans", bg: "#f0f9ff", fg: "#0c4a6e", shadow: false }),
  w({ id: "forest", name: "Forest", group: msg("Calm"), description: "Moss, fern and bark tones for outdoor groups and camps.", colors: ["#14532d", "#86efac", "#3f6212", "#d9f99d", "#166534", "#bbf7d0"], stroke: "#052e16", strokeWidth: 1.2, rim: "plain", rimColor: "#052e16", hub: "dot", hubColor: "#fefce8", hubStroke: "#052e16", pointerColor: "#ca8a04", pointerStroke: "#052e16", font: "fraunces", bg: "#f7fee7", fg: "#14532d" }),
  w({ id: "sunset", name: "Sunset", group: msg("Calm"), description: "Peach, coral and plum gradients of a warm evening.", colors: ["#fdba74", "#fb7185", "#c026d3", "#f97316", "#fda4af", "#7e22ce"], stroke: "#ffffff", strokeWidth: 1.6, rim: "none", hub: "ring", hubColor: "#fff7ed", hubStroke: "#7e22ce", pointer: "pin", pointerColor: "#7e22ce", pointerStroke: "#ffffff", font: "outfit", bg: "#fff7ed", fg: "#581c87", shadow: false }),
  w({ id: "ice", name: "Ice", group: msg("Calm"), description: "Frosty blues and white with a crisp navy pointer.", colors: ["#dbeafe", "#93c5fd", "#eff6ff", "#60a5fa", "#bfdbfe", "#1e3a8a"], stroke: "#1e3a8a", strokeWidth: 0.8, rim: "double", rimColor: "#1e3a8a", hub: "plain", hubColor: "#ffffff", hubStroke: "#1e3a8a", pointer: "notch", pointerColor: "#1e3a8a", pointerStroke: "#ffffff", font: "quicksand", bg: "#f8fbff", fg: "#1e3a8a", shadow: false }),
  w({ id: "spring", name: "Spring garden", group: msg("Calm"), description: "Tulip pink, leaf green and daffodil yellow.", colors: ["#f9a8d4", "#bbf7d0", "#fde047", "#c4b5fd", "#86efac", "#fecdd3"], stroke: "#365314", strokeWidth: 1, rim: "thick", rimColor: "#65a30d", hub: "star", hubColor: "#fde047", hubStroke: "#365314", pointerColor: "#db2777", pointerStroke: "#365314", font: "quicksand", bg: "#f7fee7", fg: "#365314" }),

  // ── Work & school ──
  w({ id: "classroom", name: "Classroom", group: msg("Work"), description: "Primary colours and a clear sans for picking students and topics.", colors: ["#dc2626", "#2563eb", "#facc15", "#16a34a"], stroke: "#111827", strokeWidth: 1.4, rim: "thick", rimColor: "#111827", hub: "plain", hubColor: "#ffffff", hubStroke: "#111827", pointerColor: "#111827", pointerStroke: "#ffffff", font: "lexend", bg: "#ffffff", fg: "#111827" }),
  w({ id: "office", name: "Office", group: msg("Work"), description: "Slate and blue for stand-up order, retro hosts and task owners.", colors: ["#1e293b", "#cbd5e1", "#334155", "#e2e8f0", "#1d4ed8", "#dbeafe"], stroke: "#0f172a", strokeWidth: 0.8, rim: "plain", rimColor: "#0f172a", hub: "dot", hubColor: "#f8fafc", hubStroke: "#0f172a", pointer: "notch", pointerColor: "#1d4ed8", pointerStroke: "#ffffff", font: "plus-jakarta-sans", bg: "#f8fafc", fg: "#0f172a", shadow: false }),
  w({ id: "monochrome", name: "Monochrome", group: msg("Work"), description: "Black, greys and white: prints well and suits any brand.", colors: ["#111111", "#e5e5e5", "#404040", "#f5f5f5", "#262626", "#d4d4d4"], stroke: "#111111", strokeWidth: 1, rim: "thick", rimColor: "#111111", hub: "plain", hubColor: "#ffffff", hubStroke: "#111111", pointerColor: "#111111", pointerStroke: "#ffffff", font: "inter", bg: "#ffffff", fg: "#111111" }),
  w({ id: "high-contrast", name: "High contrast", group: msg("Work"), description: "Black, white and yellow with bold labels for projectors and low vision.", colors: ["#000000", "#ffe600", "#ffffff", "#000000", "#ffe600", "#ffffff"], stroke: "#000000", strokeWidth: 2, rim: "thick", rimColor: "#000000", hub: "plain", hubColor: "#ffe600", hubStroke: "#000000", pointerColor: "#ffe600", pointerStroke: "#000000", font: "lexend", bg: "#ffffff", fg: "#000000" }),

  // ── Food & retro ──
  w({ id: "coffee", name: "Coffee shop", group: msg("Retro"), description: "Espresso, latte and caramel for cafe promos and team coffee runs.", colors: ["#3b2416", "#e7d3b8", "#7c4a2d", "#f5ebdd", "#b07a4f"], stroke: "#2a1a10", strokeWidth: 1, rim: "thick", rimColor: "#2a1a10", hub: "ring", hubColor: "#f5ebdd", hubStroke: "#2a1a10", pointerColor: "#b45309", pointerStroke: "#2a1a10", font: "dm-serif-display", bg: "#fbf5ec", fg: "#3b2416" }),
  w({ id: "retro-70s", name: "Retro 70s", group: msg("Retro"), description: "Mustard, burnt orange and chocolate in groovy bands.", colors: ["#e3a018", "#c2410c", "#7c2d12", "#f2c46d", "#9a3412"], stroke: "#fef3c7", strokeWidth: 1.6, rim: "double", rimColor: "#7c2d12", hub: "ring", hubColor: "#fef3c7", hubStroke: "#7c2d12", pointer: "arrow", pointerColor: "#7c2d12", pointerStroke: "#fef3c7", font: "righteous", bg: "#fef3c7", fg: "#7c2d12" }),
  w({ id: "citrus", name: "Citrus", group: msg("Retro"), description: "Lime, lemon and orange slices for summer menus.", colors: ["#84cc16", "#fde047", "#fb923c", "#bef264", "#facc15", "#f97316"], stroke: "#ffffff", strokeWidth: 2, rim: "thick", rimColor: "#65a30d", hub: "star", hubColor: "#ffffff", hubStroke: "#65a30d", pointerColor: "#ea580c", pointerStroke: "#ffffff", font: "baloo-2", bg: "#fefce8", fg: "#3f6212", shadow: false }),
];

/** Dark or light label colour for a segment, whichever reads better. */
export const labelColor = (fill: string) => (contrastRatio(fill, "#111111") >= contrastRatio(fill, "#ffffff") ? "#111111" : "#ffffff");

/** Segment colour; the last segment never matches its neighbours (the one before it and the first one). */
export function segmentColor(theme: WheelTheme, i: number, n: number): string {
  const k = theme.colors.length;
  const c = theme.colors[i % k];
  if (n < 3 || i !== n - 1) return c;
  const avoid = new Set([theme.colors[0], theme.colors[(n - 2) % k]]);
  if (!avoid.has(c)) return c;
  return theme.colors.find((x) => !avoid.has(x)) ?? c;
}

export const WHEEL_BY_ID = new Map(WHEEL_THEMES.map((t) => [t.id, t]));
