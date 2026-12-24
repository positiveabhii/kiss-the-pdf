import type { TemplateMeta } from "@/features/tools/kit/templates/TemplateGallery";
import type { PatternKind } from "../gen-pattern";
import { msg } from "@/i18n/msg";

export type BackgroundState = {
  base: "solid" | "linear" | "radial" | "mesh";
  colors: [string, string, string];
  angle: number;
  seed: number;
  softness: number;
  pattern: PatternKind | "none";
  patternColor: string;
  patternOpacity: number;
  patternSize: number;
  grain: number;
  vignette: boolean;
};

export type BackgroundTemplate = TemplateMeta & { size: { label: string; w: number; h: number }; state: BackgroundState };

const PHONE = { label: "iPhone", w: 1179, h: 2556 };
const ANDROID = { label: "Android", w: 1080, h: 2400 };
const FHD = { label: "Full HD", w: 1920, h: 1080 };
const QHD = { label: "QHD", w: 2560, h: 1440 };
const MAC = { label: "MacBook", w: 2880, h: 1800 };
const UHD = { label: "4K", w: 3840, h: 2160 };
const SQUARE = { label: "Square post", w: 1080, h: 1080 };
const STORY = { label: "Story / Reel", w: 1080, h: 1920 };
const X_HEADER = { label: "X header", w: 1500, h: 500 };
const LINKEDIN = { label: "LinkedIn banner", w: 1584, h: 396 };
const YOUTUBE = { label: "YouTube banner", w: 2560, h: 1440 };
const MEET = { label: "Zoom / Meet", w: 1920, h: 1080 };

const st = (s: Partial<BackgroundState> & Pick<BackgroundState, "base" | "colors">): BackgroundState => ({
  angle: 135,
  seed: 12,
  softness: 0.6,
  pattern: "none",
  patternColor: "#ffffff",
  patternOpacity: 0.12,
  patternSize: 48,
  grain: 0.08,
  vignette: false,
  ...s,
});

/** Wallpapers and banners by device and platform. Original colour and pattern picks. */
export const BACKGROUND_TEMPLATES: BackgroundTemplate[] = [
  // Phone
  { id: "phone-dusk-mesh", name: "Dusk Lock Screen", group: msg("Phone wallpaper"), description: "Soft violet-to-peach mesh that keeps the clock readable.", size: PHONE, state: st({ base: "mesh", colors: ["#4c1d95", "#f472b6", "#fdba74"], seed: 41, softness: 0.65, grain: 0.1 }) },
  { id: "phone-midnight-dots", name: "Midnight Dots", group: msg("Phone wallpaper"), description: "Dark navy with a faint dot grid for OLED screens.", size: PHONE, state: st({ base: "radial", colors: ["#1e293b", "#0f172a", "#020617"], pattern: "dots", patternColor: "#94a3b8", patternOpacity: 0.14, patternSize: 36, grain: 0.06 }) },
  { id: "android-sage", name: "Sage Calm", group: msg("Phone wallpaper"), description: "Muted green gradient that keeps icons calm.", size: ANDROID, state: st({ base: "linear", colors: ["#d9e4c3", "#94b49f", "#4d6b57"], angle: 170, grain: 0.1 }) },
  { id: "phone-candy-waves", name: "Candy Waves", group: msg("Phone wallpaper"), description: "Pastel mesh with soft white waves.", size: PHONE, state: st({ base: "mesh", colors: ["#fbcfe8", "#c4b5fd", "#a5f3fc"], seed: 7, softness: 0.7, pattern: "waves", patternColor: "#ffffff", patternOpacity: 0.22, patternSize: 90, grain: 0.04 }) },
  // Desktop
  { id: "desktop-focus", name: "Deep Focus", group: msg("Desktop wallpaper"), description: "Low-distraction slate mesh with a vignette.", size: QHD, state: st({ base: "mesh", colors: ["#1e293b", "#334155", "#0f766e"], seed: 202, softness: 0.7, grain: 0.12, vignette: true }) },
  { id: "desktop-sunrise", name: "Sunrise Desk", group: msg("Desktop wallpaper"), description: "Warm amber-rose gradient for a cheerful desktop.", size: MAC, state: st({ base: "linear", colors: ["#fde68a", "#fb923c", "#e11d48"], angle: 160, grain: 0.08 }) },
  { id: "desktop-blueprint", name: "Blueprint", group: msg("Desktop wallpaper"), description: "Engineering blue with a fine grid.", size: UHD, state: st({ base: "linear", colors: ["#1d4ed8", "#1e3a8a", "#172554"], angle: 180, pattern: "grid", patternColor: "#bfdbfe", patternOpacity: 0.16, patternSize: 64, grain: 0.04 }) },
  { id: "desktop-aurora", name: "Aurora Night", group: msg("Desktop wallpaper"), description: "Green and violet light over a dark sky.", size: UHD, state: st({ base: "mesh", colors: ["#022c22", "#10b981", "#6d28d9"], seed: 9001, softness: 0.55, grain: 0.14, vignette: true }) },
  { id: "desktop-paper", name: "Warm Paper", group: msg("Desktop wallpaper"), description: "Quiet cream with a fine diagonal texture.", size: FHD, state: st({ base: "solid", colors: ["#f5efe0", "#f5efe0", "#f5efe0"], pattern: "diagonal", patternColor: "#b8a88a", patternOpacity: 0.12, patternSize: 22, grain: 0.14 }) },
  // Video calls
  { id: "meet-studio", name: "Studio Neutral", group: msg("Video call"), description: "Soft grey studio backdrop that flatters faces.", size: MEET, state: st({ base: "radial", colors: ["#e7e5e4", "#a8a29e", "#57534e"], grain: 0.1, vignette: true }) },
  { id: "meet-brand-violet", name: "Brand Room", group: msg("Video call"), description: "Branded violet mesh, light enough for webcams.", size: MEET, state: st({ base: "mesh", colors: ["#ede9fe", "#c4b5fd", "#8b5cf6"], seed: 55, softness: 0.75, grain: 0.05 }) },
  { id: "meet-library", name: "Library Calm", group: msg("Video call"), description: "Deep green with a hint of warmth, office-friendly.", size: MEET, state: st({ base: "linear", colors: ["#14532d", "#1f3d2b", "#3f2d1d"], angle: 120, grain: 0.12, vignette: true }) },
  // Social
  { id: "post-quote-bg", name: "Quote Backdrop", group: msg("Social post"), description: "Calm peach square for quote and tip posts.", size: SQUARE, state: st({ base: "mesh", colors: ["#fff7ed", "#fed7aa", "#fecdd3"], seed: 77, softness: 0.75, grain: 0.06 }) },
  { id: "post-pop-checks", name: "Pop Checks", group: msg("Social post"), description: "Playful lemon checks for announcements.", size: SQUARE, state: st({ base: "solid", colors: ["#fde047", "#fde047", "#fde047"], pattern: "checks", patternColor: "#ffffff", patternOpacity: 0.35, patternSize: 120, grain: 0 }) },
  { id: "story-neon", name: "Neon Story", group: msg("Social post"), description: "Electric pink and blue mesh for story covers.", size: STORY, state: st({ base: "mesh", colors: ["#db2777", "#2563eb", "#0f0a2a"], seed: 314, softness: 0.5, grain: 0.14 }) },
  { id: "story-hex", name: "Honeycomb Story", group: msg("Social post"), description: "Amber gradient with a honeycomb overlay.", size: STORY, state: st({ base: "linear", colors: ["#fbbf24", "#f59e0b", "#b45309"], angle: 200, pattern: "hexagons", patternColor: "#ffffff", patternOpacity: 0.14, patternSize: 70, grain: 0.06 }) },
  // Banners
  { id: "x-header-gradient", name: "Creator Header", group: msg("Profile banner"), description: "Wide violet-to-sky header for X profiles.", size: X_HEADER, state: st({ base: "linear", colors: ["#7c3aed", "#6366f1", "#38bdf8"], angle: 90, grain: 0.06 }) },
  { id: "linkedin-pro", name: "LinkedIn Pro", group: msg("Profile banner"), description: "Professional navy with a subtle diagonal.", size: LINKEDIN, state: st({ base: "linear", colors: ["#0f172a", "#1e3a8a", "#0e7490"], angle: 100, pattern: "diagonal", patternColor: "#ffffff", patternOpacity: 0.06, patternSize: 28, grain: 0.04 }) },
  { id: "youtube-channel", name: "Channel Art", group: msg("Profile banner"), description: "Bold coral and plum mesh for YouTube channels.", size: YOUTUBE, state: st({ base: "mesh", colors: ["#fb7185", "#f97316", "#581c87"], seed: 808, softness: 0.55, grain: 0.1 }) },
  { id: "linkedin-mint-grid", name: "Mint Grid", group: msg("Profile banner"), description: "Fresh mint with a light grid for tech profiles.", size: LINKEDIN, state: st({ base: "linear", colors: ["#ecfdf5", "#a7f3d0", "#5eead4"], angle: 90, pattern: "grid", patternColor: "#047857", patternOpacity: 0.1, patternSize: 32, grain: 0.03 }) },
  // Slides and web
  { id: "slide-title-dark", name: "Keynote Dark", group: msg("Slides & web"), description: "Charcoal spotlight for title slides.", size: FHD, state: st({ base: "radial", colors: ["#3f3f46", "#18181b", "#09090b"], grain: 0.1, vignette: true }) },
  { id: "web-hero-rings", name: "Hero Rings", group: msg("Slides & web"), description: "Indigo hero background with faint rings.", size: FHD, state: st({ base: "linear", colors: ["#312e81", "#4338ca", "#6d28d9"], angle: 135, pattern: "circles", patternColor: "#c7d2fe", patternOpacity: 0.1, patternSize: 80, grain: 0.05 }) },
  { id: "web-section-sand", name: "Section Sand", group: msg("Slides & web"), description: "Warm sand mesh for testimonial sections.", size: FHD, state: st({ base: "mesh", colors: ["#fef3c7", "#e7d8c3", "#fde68a"], seed: 3, softness: 0.8, grain: 0.08 }) },
  { id: "slide-zigzag-fun", name: "Workshop Zigzag", group: msg("Slides & web"), description: "Teal with zigzags for workshop and class slides.", size: FHD, state: st({ base: "solid", colors: ["#0f766e", "#0f766e", "#0f766e"], pattern: "zigzag", patternColor: "#99f6e4", patternOpacity: 0.16, patternSize: 56, grain: 0.06 }) },
];
