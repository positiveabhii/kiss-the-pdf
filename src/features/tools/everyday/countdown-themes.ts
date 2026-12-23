import type { TemplateMeta } from "@/features/tools/kit/templates/TemplateGallery";
import { msg } from "@/i18n/msg";

/**
 * Looks for the countdown display, by occasion. A theme is only styling: the
 * event name and date stay as typed, and the theme id travels in share links
 * (?theme=…) so friends see the same design. Fonts come from the bundled
 * library (/fonts/library); backgrounds are drawn in code.
 */
export type CountdownPattern = "none" | "dots" | "confetti" | "stars" | "rings" | "grid" | "waves" | "sunburst" | "petals" | "stripes" | "bokeh" | "snow";
export type TileStyle = "card" | "soft" | "outline" | "flip" | "minimal";

export type CountdownTheme = TemplateMeta & {
  /** Background gradient stops and angle. Text is checked against both stops. */
  stops: [string, string];
  angle: number;
  /** Title and date line colour. */
  fg: string;
  tile: TileStyle;
  tileBg: string;
  tileFg: string;
  tileLabel: string;
  tileBorder: string;
  /** Library font slug for the title, and for the numbers. */
  font: string;
  numFont: string;
  pattern: CountdownPattern;
  patternColors: string[];
  radius: number;
  /** Sample event name for the thumbnail. */
  sample: string;
};

export const COUNTDOWN_THEMES: CountdownTheme[] = [
  // ── Celebrations ──
  { id: "classic", name: "Classic night", group: msg("Everyday"), description: "The original violet night with white cards. Works for anything.", sample: "The big day", stops: ["#1b1146", "#2a1a6e"], angle: 160, fg: "#ffffff", tile: "card", tileBg: "#ffffff", tileFg: "#15112e", tileLabel: "#4b4766", tileBorder: "#15112e", font: "bricolage-grotesque", numFont: "bricolage-grotesque", pattern: "dots", patternColors: ["rgba(255,255,255,0.16)"], radius: 12 },
  { id: "birthday", name: "Birthday party", group: msg("Celebrations"), description: "Sunny yellow with confetti and chunky cards for birthdays.", sample: "Maya turns 30", stops: ["#ffe27a", "#ffc4dd"], angle: 135, fg: "#2a1033", tile: "card", tileBg: "#ffffff", tileFg: "#2a1033", tileLabel: "#6b4a73", tileBorder: "#2a1033", font: "baloo-2", numFont: "baloo-2", pattern: "confetti", patternColors: ["#e11d48", "#7c3aed", "#0ea5e9", "#16a34a"], radius: 18 },
  { id: "wedding", name: "Wedding day", group: msg("Celebrations"), description: "Ivory and blush with fine rings and an elegant serif.", sample: "Aisha & Rohan", stops: ["#fffaf5", "#fbe4e4"], angle: 180, fg: "#5c2a2a", tile: "outline", tileBg: "transparent", tileFg: "#5c2a2a", tileLabel: "#7a4545", tileBorder: "#b98b8b", font: "cormorant-garamond", numFont: "dm-serif-display", pattern: "rings", patternColors: ["rgba(185,139,139,0.35)"], radius: 999 },
  { id: "anniversary", name: "Anniversary", group: msg("Celebrations"), description: "Deep burgundy with gold-toned cards for milestones together.", sample: "Ten years together", stops: ["#4a0d1f", "#7a1631"], angle: 150, fg: "#fff4e6", tile: "soft", tileBg: "#fff4e6", tileFg: "#4a0d1f", tileLabel: "#7a3b4b", tileBorder: "#fff4e6", font: "playfair-display", numFont: "playfair-display", pattern: "petals", patternColors: ["rgba(255,214,170,0.18)"], radius: 14 },
  { id: "baby-due", name: "Baby due date", group: msg("Celebrations"), description: "Soft mint and sky with rounded numbers for the countdown to baby.", sample: "Baby Sharma arrives", stops: ["#e0f7ef", "#dceeff"], angle: 135, fg: "#16384a", tile: "soft", tileBg: "#ffffff", tileFg: "#16384a", tileLabel: "#3f6273", tileBorder: "#ffffff", font: "quicksand", numFont: "quicksand", pattern: "dots", patternColors: ["rgba(22,56,74,0.12)"], radius: 24 },
  { id: "graduation", name: "Graduation", group: msg("Celebrations"), description: "Navy and gold with classic capitals for graduation day.", sample: "Class of 2027", stops: ["#0b1f44", "#14306b"], angle: 170, fg: "#fde68a", tile: "outline", tileBg: "transparent", tileFg: "#fef3c7", tileLabel: "#fde68a", tileBorder: "#fde68a", font: "cinzel", numFont: "cinzel", pattern: "stripes", patternColors: ["rgba(253,230,138,0.12)"], radius: 6 },
  { id: "retirement", name: "Retirement", group: msg("Celebrations"), description: "Warm sunset with gentle waves for a well-earned farewell.", sample: "Dad's last day at work", stops: ["#ffd6a5", "#ffadad"], angle: 180, fg: "#3d1d12", tile: "soft", tileBg: "#fff7ef", tileFg: "#3d1d12", tileLabel: "#6e4535", tileBorder: "#fff7ef", font: "fraunces", numFont: "fraunces", pattern: "waves", patternColors: ["rgba(255,255,255,0.45)"], radius: 16 },

  // ── Holidays ──
  { id: "new-year", name: "New Year's Eve", group: msg("Holidays"), description: "Midnight black with gold sunburst and flip-clock digits.", sample: "Happy New Year", stops: ["#05060f", "#1a1b3a"], angle: 180, fg: "#fcd34d", tile: "flip", tileBg: "#1f2033", tileFg: "#fef3c7", tileLabel: "#fcd34d", tileBorder: "#fcd34d", font: "abril-fatface", numFont: "bebas-neue", pattern: "sunburst", patternColors: ["rgba(252,211,77,0.10)"], radius: 10 },
  { id: "festive-winter", name: "Festive winter", group: msg("Holidays"), description: "Pine green with falling snow and red numbers on white cards.", sample: "Christmas morning", stops: ["#0f3d2e", "#14532d"], angle: 170, fg: "#ffffff", tile: "card", tileBg: "#ffffff", tileFg: "#b91c1c", tileLabel: "#14532d", tileBorder: "#052e16", font: "young-serif", numFont: "young-serif", pattern: "snow", patternColors: ["rgba(255,255,255,0.55)"], radius: 12 },
  { id: "festival-lights", name: "Festival of lights", group: msg("Holidays"), description: "Royal purple with glowing golden bokeh for Diwali and Eid nights.", sample: "Diwali at home", stops: ["#2e0854", "#4c1d95"], angle: 160, fg: "#fde68a", tile: "soft", tileBg: "#fff7d6", tileFg: "#3b0764", tileLabel: "#6b21a8", tileBorder: "#fff7d6", font: "rozha-one", numFont: "rozha-one", pattern: "bokeh", patternColors: ["rgba(251,191,36,0.28)", "rgba(244,114,182,0.2)"], radius: 16 },
  { id: "spooky", name: "Spooky night", group: msg("Holidays"), description: "Pumpkin orange on near-black for costume parties.", sample: "Halloween party", stops: ["#0c0a09", "#1c1917"], angle: 180, fg: "#fb923c", tile: "outline", tileBg: "transparent", tileFg: "#fdba74", tileLabel: "#fb923c", tileBorder: "#fb923c", font: "shrikhand", numFont: "anton", pattern: "stars", patternColors: ["rgba(251,146,60,0.35)"], radius: 8 },
  { id: "summer", name: "Summer break", group: msg("Holidays"), description: "Butter yellow and peach rays for school's out and summer plans.", sample: "School's out", stops: ["#fff3b0", "#ffcf99"], angle: 180, fg: "#4a2300", tile: "card", tileBg: "#ffffff", tileFg: "#4a2300", tileLabel: "#7a4a1f", tileBorder: "#4a2300", font: "righteous", numFont: "righteous", pattern: "sunburst", patternColors: ["rgba(255,255,255,0.5)"], radius: 20 },

  // ── Work & study ──
  { id: "product-launch", name: "Product launch", group: msg("Work"), description: "Deep space with stars and glassy cards for launches and drops.", sample: "Launch day", stops: ["#020617", "#1e1b4b"], angle: 165, fg: "#e0e7ff", tile: "soft", tileBg: "#1e2350", tileFg: "#ffffff", tileLabel: "#c7d2fe", tileBorder: "#3b4380", font: "space-grotesk", numFont: "space-grotesk", pattern: "stars", patternColors: ["rgba(224,231,255,0.7)"], radius: 14 },
  { id: "conference", name: "Conference", group: msg("Work"), description: "Slate blueprint grid with sky-blue accents for events and summits.", sample: "Design Summit", stops: ["#0f172a", "#1e293b"], angle: 180, fg: "#f1f5f9", tile: "card", tileBg: "#f8fafc", tileFg: "#0f172a", tileLabel: "#0369a1", tileBorder: "#38bdf8", font: "plus-jakarta-sans", numFont: "plus-jakarta-sans", pattern: "grid", patternColors: ["rgba(56,189,248,0.16)"], radius: 10 },
  { id: "deadline", name: "Project deadline", group: msg("Work"), description: "Plain paper and ink with a mono clock for deliverables.", sample: "Q4 report due", stops: ["#fafaf9", "#f5f5f4"], angle: 180, fg: "#1c1917", tile: "minimal", tileBg: "transparent", tileFg: "#1c1917", tileLabel: "#b91c1c", tileBorder: "#1c1917", font: "ibm-plex-mono", numFont: "ibm-plex-mono", pattern: "grid", patternColors: ["rgba(28,25,23,0.06)"], radius: 0 },
  { id: "exam", name: "Exam countdown", group: msg("Work"), description: "Calm notebook paper with dotted lines to keep revision on track.", sample: "Board exams", stops: ["#f8fbff", "#eef4ff"], angle: 180, fg: "#1e3a8a", tile: "card", tileBg: "#ffffff", tileFg: "#1e3a8a", tileLabel: "#475569", tileBorder: "#1e3a8a", font: "lexend", numFont: "lexend", pattern: "dots", patternColors: ["rgba(30,58,138,0.12)"], radius: 8 },
  { id: "sale-ending", name: "Sale ends", group: msg("Work"), description: "Hot red to orange with bold stripes for flash sales.", sample: "Flash sale ends", stops: ["#b91c1c", "#c2410c"], angle: 135, fg: "#ffffff", tile: "card", tileBg: "#ffffff", tileFg: "#111111", tileLabel: "#b91c1c", tileBorder: "#111111", font: "anton", numFont: "anton", pattern: "stripes", patternColors: ["rgba(255,255,255,0.12)"], radius: 4 },
  { id: "livestream", name: "Live stream", group: msg("Work"), description: "Violet to pink glow for premieres, webinars and live shows.", sample: "Going live", stops: ["#4c1d95", "#9d174d"], angle: 135, fg: "#ffffff", tile: "soft", tileBg: "#ffffff", tileFg: "#4c1d95", tileLabel: "#9d174d", tileBorder: "#ffffff", font: "outfit", numFont: "outfit", pattern: "bokeh", patternColors: ["rgba(255,255,255,0.14)"], radius: 16 },

  // ── Life & travel ──
  { id: "trip", name: "Trip countdown", group: msg("Life"), description: "Ocean teal with rolling waves for holidays and flights.", sample: "Goa trip", stops: ["#0e7490", "#155e75"], angle: 180, fg: "#ffffff", tile: "soft", tileBg: "#ecfeff", tileFg: "#164e63", tileLabel: "#0e7490", tileBorder: "#ecfeff", font: "josefin-sans", numFont: "josefin-sans", pattern: "waves", patternColors: ["rgba(255,255,255,0.16)"], radius: 14 },
  { id: "match-day", name: "Match day", group: msg("Life"), description: "Pitch green stripes and tall condensed numbers for big games.", sample: "Cup final", stops: ["#14532d", "#166534"], angle: 90, fg: "#ffffff", tile: "flip", tileBg: "#0b2b18", tileFg: "#ffffff", tileLabel: "#bbf7d0", tileBorder: "#bbf7d0", font: "oswald", numFont: "bebas-neue", pattern: "stripes", patternColors: ["rgba(255,255,255,0.07)"], radius: 6 },
  { id: "game-release", name: "Game release", group: msg("Life"), description: "Neon lime on black with a retro grid for releases and tournaments.", sample: "Season 5 drops", stops: ["#030712", "#111827"], angle: 180, fg: "#a3e635", tile: "outline", tileBg: "transparent", tileFg: "#d9f99d", tileLabel: "#a3e635", tileBorder: "#a3e635", font: "rubik-mono-one", numFont: "space-mono", pattern: "grid", patternColors: ["rgba(163,230,53,0.14)"], radius: 4 },
  { id: "fitness", name: "Fitness challenge", group: msg("Life"), description: "Charcoal and lime energy for races, challenges and transformations.", sample: "Marathon day", stops: ["#18181b", "#27272a"], angle: 160, fg: "#ecfccb", tile: "card", tileBg: "#bef264", tileFg: "#1a2e05", tileLabel: "#365314", tileBorder: "#ecfccb", font: "league-spartan", numFont: "league-spartan", pattern: "stripes", patternColors: ["rgba(190,242,100,0.08)"], radius: 10 },
  { id: "moving-day", name: "Moving day", group: msg("Life"), description: "Terracotta and sand for a new home or a housewarming.", sample: "Keys to the new flat", stops: ["#fde7d6", "#f8d3bc"], angle: 160, fg: "#5a2412", tile: "card", tileBg: "#fffaf6", tileFg: "#5a2412", tileLabel: "#8a4a33", tileBorder: "#5a2412", font: "dm-serif-display", numFont: "dm-sans", pattern: "petals", patternColors: ["rgba(154,52,18,0.10)"], radius: 12 },
  { id: "handwritten", name: "Handwritten note", group: msg("Life"), description: "Cream paper and a friendly script for personal countdowns.", sample: "See you soon", stops: ["#fffbf2", "#fdf3e1"], angle: 180, fg: "#3f2a14", tile: "minimal", tileBg: "transparent", tileFg: "#3f2a14", tileLabel: "#7a5634", tileBorder: "#3f2a14", font: "caveat", numFont: "caveat", pattern: "dots", patternColors: ["rgba(63,42,20,0.10)"], radius: 0 },
];

/** mulberry32: a tiny seeded generator so patterns look the same on every render. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Background pattern as SVG markup in a 400 × 240 box (scaled to cover). */
export function patternSvg(pattern: CountdownPattern, colors: string[]): string {
  const c = (i: number) => colors[i % colors.length] ?? "rgba(255,255,255,0.15)";
  const r = seeded(pattern.length * 7919 + 17);
  const parts: string[] = [];
  const f = (v: number) => v.toFixed(1);
  switch (pattern) {
    case "dots":
      for (let y = 10; y < 240; y += 20) for (let x = 10; x < 400; x += 20) parts.push(`<circle cx="${x}" cy="${y}" r="1.4" fill="${c(0)}"/>`);
      break;
    case "grid":
      for (let x = 0; x <= 400; x += 24) parts.push(`<path d="M${x} 0V240" stroke="${c(0)}" stroke-width="1"/>`);
      for (let y = 0; y <= 240; y += 24) parts.push(`<path d="M0 ${y}H400" stroke="${c(0)}" stroke-width="1"/>`);
      break;
    case "stripes":
      for (let x = -240; x < 400; x += 26) parts.push(`<path d="M${x} 240L${x + 240} 0" stroke="${c(0)}" stroke-width="9"/>`);
      break;
    case "confetti":
      for (let i = 0; i < 70; i++) {
        const x = r() * 400;
        const y = r() * 240;
        const rot = r() * 180;
        parts.push(i % 3 === 0 ? `<circle cx="${f(x)}" cy="${f(y)}" r="${f(2 + r() * 2.5)}" fill="${c(i)}" opacity="0.75"/>` : `<rect x="${f(x)}" y="${f(y)}" width="${f(4 + r() * 5)}" height="${f(2 + r() * 2)}" fill="${c(i)}" opacity="0.75" transform="rotate(${f(rot)} ${f(x)} ${f(y)})"/>`);
      }
      break;
    case "stars":
      for (let i = 0; i < 60; i++) {
        const x = r() * 400;
        const y = r() * 240;
        const s = 0.6 + r() * (i % 9 === 0 ? 3.2 : 1.2);
        parts.push(`<path d="M${f(x)} ${f(y - s * 2)}L${f(x + s * 0.5)} ${f(y - s * 0.5)}L${f(x + s * 2)} ${f(y)}L${f(x + s * 0.5)} ${f(y + s * 0.5)}L${f(x)} ${f(y + s * 2)}L${f(x - s * 0.5)} ${f(y + s * 0.5)}L${f(x - s * 2)} ${f(y)}L${f(x - s * 0.5)} ${f(y - s * 0.5)}Z" fill="${c(i)}"/>`);
      }
      break;
    case "rings":
      for (const [cx, cy] of [[30, 30], [370, 210]]) for (let k = 1; k <= 7; k++) parts.push(`<circle cx="${cx}" cy="${cy}" r="${k * 16}" fill="none" stroke="${c(0)}" stroke-width="1"/>`);
      break;
    case "waves":
      for (let k = 0; k < 6; k++) {
        const y = 150 + k * 18;
        parts.push(`<path d="M0 ${y} Q 50 ${y - 14} 100 ${y} T 200 ${y} T 300 ${y} T 400 ${y} V240 H0Z" fill="${c(k)}" opacity="${f(0.35 + k * 0.05)}"/>`);
      }
      break;
    case "sunburst":
      for (let k = 0; k < 24; k++) {
        const a0 = (k / 24) * Math.PI * 2;
        const a1 = a0 + Math.PI / 24;
        parts.push(`<path d="M200 240L${f(200 + Math.cos(a0) * 600)} ${f(240 + Math.sin(a0) * 600)}L${f(200 + Math.cos(a1) * 600)} ${f(240 + Math.sin(a1) * 600)}Z" fill="${c(0)}"/>`);
      }
      break;
    case "petals":
      for (let i = 0; i < 26; i++) {
        const x = r() * 400;
        const y = r() * 240;
        parts.push(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(6 + r() * 6)}" ry="${f(2.5 + r() * 2.5)}" fill="${c(i)}" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})"/>`);
      }
      break;
    case "bokeh":
      for (let i = 0; i < 22; i++) parts.push(`<circle cx="${f(r() * 400)}" cy="${f(r() * 240)}" r="${f(8 + r() * 26)}" fill="${c(i)}"/>`);
      break;
    case "snow":
      for (let i = 0; i < 90; i++) parts.push(`<circle cx="${f(r() * 400)}" cy="${f(r() * 240)}" r="${f(0.8 + r() * (i % 11 === 0 ? 3 : 1.6))}" fill="${c(i)}"/>`);
      break;
    case "none":
      break;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">${parts.join("")}</svg>`;
}

export const THEME_BY_ID = new Map(COUNTDOWN_THEMES.map((t) => [t.id, t]));
