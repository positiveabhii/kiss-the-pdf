// Copied from kissthepdf-web/src/features/tools/social/avatar-templates.ts by scripts/sync-from-web.mjs (source sha256 8106992b2191).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Profile picture templates: rings, status banners with original wording,
 * backgrounds for cut-out photos, professional looks and photo effects. Each
 * is data drawn by tpl-visual-avatar.ts; picking one keeps your photo, zoom
 * and position.
 */

import type { TemplateMeta } from "@/kit/template-types";
import type { Avatar } from "./tpl-visual-avatar";

export type AvatarStyle = Omit<Avatar, "zoom" | "focusX" | "focusY" | "transparent" | "shape"> & { shape?: Avatar["shape"] };
export type AvatarTemplate = TemplateMeta & { style: AvatarStyle; group: string; description: string };

const WHITE = "#ffffff";

const a = (p: Partial<AvatarStyle>): AvatarStyle => ({
  bg: "#ffd45c",
  bg2: "#ff9ccf",
  bgGradient: false,
  pattern: "none",
  patA: "#1a1625",
  ring: 0,
  ringColor: "#5b3df5",
  ringColor2: "#ff9ccf",
  ringGradient: false,
  ringStyle: "solid",
  gap: true,
  gapColor: WHITE,
  bannerText: "",
  bannerBg: "#166534",
  bannerInk: WHITE,
  look: "none",
  duoDark: "#1a1625",
  duoLight: "#ffd45c",
  dot: false,
  dotColor: "#16a34a",
  ...p,
});

export const AVATAR_TEMPLATES: AvatarTemplate[] = [
  /* -------------------------------------------------------------- Rings */
  {
    id: "ring-sunset",
    name: "Sunset ring",
    group: "Rings",
    description: "Warm orange-to-pink gradient ring with a white gap.",
    tags: ["ring", "gradient", "story", "warm"],
    style: a({ bg: "#fde68a", ring: 0.05, ringGradient: true, ringColor: "#f97316", ringColor2: "#db2777" }),
  },
  {
    id: "ring-ocean",
    name: "Ocean ring",
    group: "Rings",
    description: "Cool teal-to-blue gradient ring.",
    tags: ["ring", "gradient", "blue", "cool"],
    style: a({ bg: "#cffafe", ring: 0.05, ringGradient: true, ringColor: "#14b8a6", ringColor2: "#2563eb" }),
  },
  {
    id: "ring-segments",
    name: "Story segments",
    group: "Rings",
    description: "Segmented gradient ring on a dark background, for a creator look.",
    tags: ["ring", "segments", "story", "creator"],
    style: a({ bg: "#111827", gapColor: "#111827", ring: 0.045, ringGradient: true, ringStyle: "segments", ringColor: "#a855f7", ringColor2: "#84cc16" }),
  },
  {
    id: "ring-gold-double",
    name: "Gold double ring",
    group: "Rings",
    description: "Two thin gold rings for a refined, formal look.",
    tags: ["ring", "gold", "double", "elegant"],
    style: a({ bg: "#1c1917", gapColor: "#1c1917", ring: 0.06, ringStyle: "double", ringGradient: true, ringColor: "#b45309", ringColor2: "#fcd34d" }),
  },
  {
    id: "ring-dashed",
    name: "Dashed mint",
    group: "Rings",
    description: "Playful dashed ring in mint on cream.",
    tags: ["ring", "dashed", "playful", "mint"],
    style: a({ bg: "#fffaf0", gapColor: "#fffaf0", ring: 0.04, ringStyle: "dashed", ringColor: "#059669" }),
  },
  {
    id: "ring-mono",
    name: "Bold black ring",
    group: "Rings",
    description: "A thick black ring that reads clearly at tiny sizes.",
    tags: ["ring", "black", "bold", "simple"],
    style: a({ bg: "#e5e7eb", ring: 0.06, ringColor: "#111111" }),
  },

  /* ------------------------------------------------------------- Status */
  {
    id: "status-open-roles",
    name: "Open to new roles",
    group: "Status banner",
    description: "Curved green banner telling recruiters you're looking.",
    tags: ["job search", "career", "banner", "recruiters"],
    style: a({ bg: "#dcfce7", bannerText: "Open to new roles", bannerBg: "#166534", bannerInk: WHITE }),
  },
  {
    id: "status-hiring",
    name: "We're hiring",
    group: "Status banner",
    description: "Violet banner for founders and recruiters with open roles.",
    tags: ["hiring", "recruiting", "banner", "founder"],
    style: a({ bg: "#ede9fe", bannerText: "We're hiring · Join us", bannerBg: "#5b21b6", bannerInk: WHITE }),
  },
  {
    id: "status-freelance",
    name: "Available for projects",
    group: "Status banner",
    description: "Orange banner for freelancers taking on new clients.",
    tags: ["freelance", "available", "clients", "banner"],
    style: a({ bg: "#ffedd5", bannerText: "Available for projects", bannerBg: "#c2410c", bannerInk: WHITE, ring: 0.03, ringColor: "#c2410c" }),
  },
  {
    id: "status-mentor",
    name: "Happy to mentor",
    group: "Status banner",
    description: "Blue banner inviting juniors to reach out.",
    tags: ["mentor", "teaching", "community", "banner"],
    style: a({ bg: "#dbeafe", bannerText: "Happy to mentor", bannerBg: "#1d4ed8", bannerInk: WHITE }),
  },
  {
    id: "status-volunteer",
    name: "Proud volunteer",
    group: "Status banner",
    description: "Rose banner for a cause or community you give time to.",
    tags: ["volunteer", "charity", "cause", "banner"],
    style: a({ bg: "#ffe4e6", bannerText: "Proud volunteer", bannerBg: "#be123c", bannerInk: WHITE }),
  },
  {
    id: "status-online",
    name: "Online dot",
    group: "Status banner",
    description: "A green status dot with a white border, for chat and community apps.",
    tags: ["online", "status", "dot", "available"],
    style: a({ bg: "#e0f2fe", dot: true, dotColor: "#16a34a" }),
  },

  /* -------------------------------------------------------- Backgrounds */
  {
    id: "bg-butter-halftone",
    name: "Butter halftone",
    group: "Backgrounds",
    description: "Yellow with halftone corners; best with a cut-out photo.",
    tags: ["background", "yellow", "halftone", "cut-out"],
    style: a({ bg: "#ffd45c", pattern: "halftone", patA: "#f97316" }),
  },
  {
    id: "bg-lilac-mesh",
    name: "Lilac mesh",
    group: "Backgrounds",
    description: "Soft colour mesh in lilac, pink and blue.",
    tags: ["background", "gradient", "mesh", "pastel"],
    style: a({ bg: "#ede9fe", bg2: "#bfdbfe", pattern: "mesh", patA: "#f9a8d4" }),
  },
  {
    id: "bg-sunburst",
    name: "Sunburst",
    group: "Backgrounds",
    description: "Radiating rays behind you, bright and confident.",
    tags: ["background", "rays", "sunburst", "bold"],
    style: a({ bg: "#fb923c", pattern: "rays", patA: "#fff7ed" }),
  },
  {
    id: "bg-grid-studio",
    name: "Grid studio",
    group: "Backgrounds",
    description: "Blueprint grid for designers, engineers and makers.",
    tags: ["background", "grid", "blueprint", "tech"],
    style: a({ bg: "#1e40af", pattern: "grid", patA: WHITE, ring: 0.025, ringColor: WHITE, gap: false }),
  },
  {
    id: "bg-confetti",
    name: "Confetti party",
    group: "Backgrounds",
    description: "Celebration confetti for birthdays and launches.",
    tags: ["background", "confetti", "party", "birthday"],
    style: a({ bg: "#fdf4ff", bg2: "#22c55e", pattern: "confetti", patA: "#d946ef" }),
  },
  {
    id: "bg-night",
    name: "Night sky",
    group: "Backgrounds",
    description: "Deep blue sky with small stars.",
    tags: ["background", "night", "stars", "dark"],
    style: a({ bg: "#0f172a", bg2: "#1e3a8a", bgGradient: true, pattern: "stars", patA: "#e2e8f0" }),
  },

  /* ------------------------------------------------------- Professional */
  {
    id: "pro-studio-grey",
    name: "Studio grey",
    group: "Professional",
    description: "Neutral studio-style grey gradient, no ring. Safe for any network.",
    tags: ["professional", "linkedin", "grey", "headshot"],
    style: a({ bg: "#9ca3af", bg2: "#f3f4f6", bgGradient: true }),
  },
  {
    id: "pro-navy",
    name: "Corporate navy",
    group: "Professional",
    description: "Navy background with a thin white ring.",
    tags: ["professional", "corporate", "navy", "business"],
    style: a({ bg: "#1e3a8a", bg2: "#0f172a", bgGradient: true, ring: 0.02, ringColor: WHITE, gap: false }),
  },
  {
    id: "pro-rounded",
    name: "Rounded app tile",
    group: "Professional",
    description: "Rounded square with a soft border, like an app icon.",
    tags: ["rounded", "square", "app", "clean"],
    style: a({ shape: "rounded", bg: "#f8fafc", ring: 0.02, ringColor: "#cbd5e1", gap: false }),
  },

  /* --------------------------------------------------------- Photo look */
  {
    id: "look-duotone-violet",
    name: "Duotone violet",
    group: "Photo look",
    description: "Turns your photo into a violet and yellow duotone.",
    tags: ["duotone", "effect", "filter", "violet"],
    style: a({ bg: "#5b3df5", look: "duotone", duoDark: "#2e1065", duoLight: "#fde047", ring: 0.035, ringColor: "#fde047", gap: false }),
  },
  {
    id: "look-duotone-sunset",
    name: "Duotone sunset",
    group: "Photo look",
    description: "Navy and coral duotone for a poster-like portrait.",
    tags: ["duotone", "effect", "sunset", "coral"],
    style: a({ bg: "#fb7185", look: "duotone", duoDark: "#172554", duoLight: "#fda4af" }),
  },
  {
    id: "look-mono",
    name: "Newsprint mono",
    group: "Photo look",
    description: "Crisp black and white with a thin black ring.",
    tags: ["black and white", "mono", "classic", "filter"],
    style: a({ bg: "#f5f5f4", look: "mono", ring: 0.02, ringColor: "#111111" }),
  },
  {
    id: "look-warm",
    name: "Warm film",
    group: "Photo look",
    description: "Gentle warm tone with a cream gap and terracotta ring.",
    tags: ["warm", "film", "vintage", "filter"],
    style: a({ bg: "#fef3c7", look: "warm", ring: 0.035, ringColor: "#c2410c", gapColor: "#fffbeb" }),
  },
];

export const AVATAR_TEMPLATE_BY_ID = new Map(AVATAR_TEMPLATES.map((x) => [x.id, x]));
