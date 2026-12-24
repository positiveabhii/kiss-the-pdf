import type { TemplateMeta } from "@/features/tools/kit/templates/TemplateGallery";
import type { BrutalOptions, Corners, GlassOptions, NeuOptions } from "../css-core";
import { msg } from "@/i18n/msg";

/* --------------------------------------------------------------- glassmorphism */

export type GlassTemplate = TemplateMeta & { o: GlassOptions; backdrop: string };

const blobs = (a: string, b: string, c: string, base: string) =>
  `radial-gradient(circle at 20% 25%, ${a} 0 18%, transparent 19%), radial-gradient(circle at 80% 70%, ${b} 0 22%, transparent 23%), radial-gradient(circle at 70% 15%, ${c} 0 12%, transparent 13%), ${base}`;

export const GLASS_BACKDROPS = {
  aurora: blobs("#ff9ccf", "#7fdbe0", "#ffd45c", "linear-gradient(135deg, #5b3df5, #a06bff)"),
  sunset: "radial-gradient(circle at 30% 70%, #ffd45c 0 20%, transparent 21%), radial-gradient(circle at 75% 30%, #ff3cac 0 18%, transparent 19%), linear-gradient(160deg, #ff8a6b, #784ba0)",
  ocean: "radial-gradient(circle at 25% 30%, #9bebc2 0 16%, transparent 17%), radial-gradient(circle at 70% 75%, #2b86c5 0 24%, transparent 25%), linear-gradient(200deg, #0f2027, #2c5364)",
  stripes: "repeating-linear-gradient(45deg, #111 0 18px, #ffd45c 18px 36px)",
  night: blobs("#7c3aed", "#0ea5e9", "#db2777", "linear-gradient(160deg, #0b0820, #111827)"),
  mint: blobs("#bbf7d0", "#67e8f9", "#fde68a", "linear-gradient(135deg, #10b981, #0ea5e9)"),
  blush: blobs("#fecdd3", "#ddd6fe", "#fde68a", "linear-gradient(135deg, #fda4af, #c4b5fd)"),
  ember: blobs("#fb923c", "#f43f5e", "#fde047", "linear-gradient(160deg, #431407, #1c1917)"),
};

const g = (o: Partial<GlassOptions>): GlassOptions => ({ tint: "#ffffff", opacity: 20, blur: 14, saturation: 180, borderOpacity: 35, radius: 20, shadow: true, ...o });

/** Frosted-glass surfaces by component, each with a backdrop that shows it off. */
export const GLASS_TEMPLATES: GlassTemplate[] = [
  { id: "frosted-card", name: "Frosted Card", group: msg("Cards"), description: "The classic frosted panel for feature cards.", o: g({}), backdrop: GLASS_BACKDROPS.aurora },
  { id: "pricing-glass", name: "Pricing Tier", group: msg("Cards"), description: "Brighter glass for a highlighted pricing plan.", o: g({ opacity: 28, blur: 18, borderOpacity: 50, radius: 24 }), backdrop: GLASS_BACKDROPS.blush },
  { id: "profile-card", name: "Profile Card", group: msg("Cards"), description: "Subtle glass for team and creator profile cards.", o: g({ opacity: 14, blur: 10, saturation: 150, borderOpacity: 30, radius: 18 }), backdrop: GLASS_BACKDROPS.mint },
  { id: "crypto-wallet", name: "Wallet Card", group: msg("Cards"), description: "Dark tinted glass for crypto and banking cards.", o: g({ tint: "#0f172a", opacity: 35, blur: 20, saturation: 160, borderOpacity: 18, radius: 22 }), backdrop: GLASS_BACKDROPS.night },
  { id: "credit-card", name: "Credit Card", group: msg("Cards"), description: "Thin glass with sharp border for payment cards.", o: g({ opacity: 12, blur: 8, saturation: 200, borderOpacity: 60, radius: 16 }), backdrop: GLASS_BACKDROPS.sunset },
  { id: "navbar-glass", name: "Sticky Navbar", group: msg("Navigation"), description: "Light blur for a header that floats over content.", o: g({ opacity: 60, blur: 12, saturation: 180, borderOpacity: 40, radius: 14, shadow: false }), backdrop: GLASS_BACKDROPS.aurora },
  { id: "dock-bar", name: "App Dock", group: msg("Navigation"), description: "Translucent dock or tab bar for mobile apps.", o: g({ opacity: 30, blur: 24, saturation: 200, borderOpacity: 40, radius: 28 }), backdrop: GLASS_BACKDROPS.ocean },
  { id: "sidebar-dark", name: "Dark Sidebar", group: msg("Navigation"), description: "Smoky dark glass for dashboard sidebars.", o: g({ tint: "#111827", opacity: 45, blur: 16, saturation: 140, borderOpacity: 10, radius: 12 }), backdrop: GLASS_BACKDROPS.night },
  { id: "control-centre", name: "Control Tile", group: msg("Widgets"), description: "Heavy frosted tile like an OS control panel.", o: g({ opacity: 35, blur: 30, saturation: 200, borderOpacity: 50, radius: 26 }), backdrop: GLASS_BACKDROPS.sunset },
  { id: "weather-widget", name: "Weather Widget", group: msg("Widgets"), description: "Airy blue-tinted glass for weather and stats.", o: g({ tint: "#bae6fd", opacity: 22, blur: 16, saturation: 170, borderOpacity: 40, radius: 24 }), backdrop: GLASS_BACKDROPS.ocean },
  { id: "music-player", name: "Music Player", group: msg("Widgets"), description: "Pink-tinted glass for now-playing cards.", o: g({ tint: "#f472b6", opacity: 18, blur: 20, saturation: 190, borderOpacity: 30, radius: 22 }), backdrop: GLASS_BACKDROPS.night },
  { id: "notification-toast", name: "Notification", group: msg("Widgets"), description: "Compact frosted toast for alerts.", o: g({ opacity: 40, blur: 22, saturation: 180, borderOpacity: 45, radius: 16 }), backdrop: GLASS_BACKDROPS.mint },
  { id: "login-panel", name: "Login Panel", group: msg("Forms & modals"), description: "Readable glass for a sign-in form over a photo.", o: g({ opacity: 32, blur: 20, saturation: 160, borderOpacity: 40, radius: 20 }), backdrop: GLASS_BACKDROPS.aurora },
  { id: "modal-sheet", name: "Modal Sheet", group: msg("Forms & modals"), description: "Dense frosted sheet for dialogs.", o: g({ opacity: 55, blur: 28, saturation: 180, borderOpacity: 50, radius: 24 }), backdrop: GLASS_BACKDROPS.blush },
  { id: "search-bar", name: "Search Bar", group: msg("Forms & modals"), description: "Pill-shaped clear glass for a hero search box.", o: g({ opacity: 16, blur: 12, saturation: 150, borderOpacity: 45, radius: 40, shadow: false }), backdrop: GLASS_BACKDROPS.sunset },
  { id: "violet-tint", name: "Violet Tint", group: msg("Tinted"), description: "Brand-coloured glass for SaaS heroes.", o: g({ tint: "#5b3df5", opacity: 25, blur: 12, saturation: 180, borderOpacity: 30, radius: 20 }), backdrop: GLASS_BACKDROPS.aurora },
  { id: "amber-tint", name: "Amber Tint", group: msg("Tinted"), description: "Warm amber glass for food and hospitality.", o: g({ tint: "#f59e0b", opacity: 20, blur: 14, saturation: 170, borderOpacity: 35, radius: 18 }), backdrop: GLASS_BACKDROPS.ember },
  { id: "emerald-tint", name: "Emerald Tint", group: msg("Tinted"), description: "Green glass for finance and eco dashboards.", o: g({ tint: "#10b981", opacity: 22, blur: 14, saturation: 170, borderOpacity: 30, radius: 18 }), backdrop: GLASS_BACKDROPS.ocean },
  { id: "clear-minimal", name: "Clear Minimal", group: msg("Minimal"), description: "Almost invisible glass with just an edge.", o: g({ opacity: 8, blur: 6, saturation: 120, borderOpacity: 25, radius: 16, shadow: false }), backdrop: GLASS_BACKDROPS.mint },
  { id: "milk-glass", name: "Milk Glass", group: msg("Minimal"), description: "Opaque, soft white glass for calm interfaces.", o: g({ opacity: 65, blur: 30, saturation: 120, borderOpacity: 60, radius: 22 }), backdrop: GLASS_BACKDROPS.blush },
  { id: "smoked-glass", name: "Smoked Glass", group: msg("Minimal"), description: "Neutral dark glass for photo overlays.", o: g({ tint: "#000000", opacity: 30, blur: 10, saturation: 110, borderOpacity: 12, radius: 14 }), backdrop: GLASS_BACKDROPS.stripes },
  { id: "warning-stripes", name: "Over Stripes", group: msg("Minimal"), description: "Heavy blur that tames a loud background.", o: g({ opacity: 35, blur: 30, saturation: 200, borderOpacity: 50, radius: 24 }), backdrop: GLASS_BACKDROPS.stripes },
];

/* ----------------------------------------------------------------- neumorphism */

export type NeuTemplate = TemplateMeta & { o: NeuOptions; size: number };

const n = (o: Partial<NeuOptions> & Pick<NeuOptions, "color">, size = 200): { o: NeuOptions; size: number } => ({
  size,
  o: { radius: 40, distance: 18, blur: 36, intensity: 0.15, shape: "flat", light: "top-left", ...o },
});

/** Soft-UI components on matching surfaces. */
export const NEU_TEMPLATES: NeuTemplate[] = [
  { id: "classic-card", name: "Classic Card", group: msg("Cards"), description: "The original soft-grey raised card.", ...n({ color: "#e0e5ec" }, 220) },
  { id: "pressed-panel", name: "Pressed Panel", group: msg("Cards"), description: "Inset panel for grouped settings.", ...n({ color: "#e0e5ec", shape: "pressed", radius: 28, distance: 10, blur: 20 }, 220) },
  { id: "warm-card", name: "Warm Card", group: msg("Cards"), description: "Cream surface for food and lifestyle apps.", ...n({ color: "#efe6d8", radius: 32, distance: 16, blur: 32, intensity: 0.14 }, 220) },
  { id: "dark-card", name: "Dark Card", group: msg("Cards"), description: "Charcoal soft UI for dark mode.", ...n({ color: "#2b2e36", radius: 32, distance: 14, blur: 28, intensity: 0.28 }, 220) },
  { id: "round-button", name: "Round Button", group: msg("Buttons"), description: "Circular play or power button.", ...n({ color: "#e0e5ec", radius: 150, distance: 12, blur: 24, shape: "convex" }, 120) },
  { id: "pill-button", name: "Pill Button", group: msg("Buttons"), description: "Pill-shaped raised action button.", ...n({ color: "#e6e9f0", radius: 60, distance: 8, blur: 16 }, 110) },
  { id: "pressed-button", name: "Pressed Button", group: msg("Buttons"), description: "Active state for a toggled button.", ...n({ color: "#e6e9f0", radius: 24, distance: 6, blur: 12, shape: "pressed" }, 110) },
  { id: "dark-knob", name: "Dark Knob", group: msg("Buttons"), description: "Convex dial for audio and smart-home apps.", ...n({ color: "#262a33", radius: 150, distance: 12, blur: 24, intensity: 0.3, shape: "convex" }, 140) },
  { id: "input-well", name: "Input Well", group: msg("Inputs"), description: "Concave field for search and forms.", ...n({ color: "#e0e5ec", radius: 18, distance: 6, blur: 12, shape: "pressed" }, 160) },
  { id: "toggle-track", name: "Toggle Track", group: msg("Inputs"), description: "Inset track for switches and sliders.", ...n({ color: "#dde3ea", radius: 40, distance: 5, blur: 10, shape: "pressed", intensity: 0.18 }, 140) },
  { id: "concave-dial", name: "Concave Dial", group: msg("Inputs"), description: "Dished control for volume or thermostat.", ...n({ color: "#e0e5ec", radius: 150, distance: 16, blur: 32, shape: "concave" }, 180) },
  { id: "mint-surface", name: "Mint Surface", group: msg("Colour surfaces"), description: "Soft mint for health and finance dashboards.", ...n({ color: "#cfeee2", radius: 36, distance: 16, blur: 32, intensity: 0.14 }) },
  { id: "lilac-surface", name: "Lilac Surface", group: msg("Colour surfaces"), description: "Pastel lilac for meditation apps.", ...n({ color: "#e4dcf5", radius: 36, distance: 16, blur: 32, intensity: 0.14 }) },
  { id: "peach-surface", name: "Peach Surface", group: msg("Colour surfaces"), description: "Peach for beauty and kids' apps.", ...n({ color: "#f8dccb", radius: 40, distance: 16, blur: 32, intensity: 0.13 }) },
  { id: "sky-surface", name: "Sky Surface", group: msg("Colour surfaces"), description: "Pale blue for weather and travel widgets.", ...n({ color: "#d6e6f5", radius: 36, distance: 16, blur: 32, intensity: 0.14 }) },
  { id: "navy-surface", name: "Navy Surface", group: msg("Colour surfaces"), description: "Deep navy soft UI for night dashboards.", ...n({ color: "#1e2a44", radius: 32, distance: 14, blur: 28, intensity: 0.3 }) },
  { id: "light-from-right", name: "Right Light", group: msg("Lighting"), description: "Light from the top right, for RTL or right-docked UIs.", ...n({ color: "#e0e5ec", light: "top-right" }) },
  { id: "low-sun", name: "Low Sun", group: msg("Lighting"), description: "Long, soft shadows for a dramatic lift.", ...n({ color: "#e0e5ec", distance: 30, blur: 60, intensity: 0.12 }) },
  { id: "flat-subtle", name: "Barely There", group: msg("Lighting"), description: "Very subtle depth that keeps contrast cleaner.", ...n({ color: "#eceff3", distance: 6, blur: 12, intensity: 0.08, radius: 24 }) },
  { id: "convex-tile", name: "Convex Tile", group: msg("Lighting"), description: "Pillowy convex tile for app icons and widgets.", ...n({ color: "#e0e5ec", radius: 48, shape: "convex" }, 180) },
  { id: "sharp-tile", name: "Sharp Tile", group: msg("Lighting"), description: "Square-cornered tile for dense grids.", ...n({ color: "#e0e5ec", radius: 8, distance: 10, blur: 20 }, 160) },
];

/* --------------------------------------------------------------- neo-brutalism */

export type BrutalTemplate = TemplateMeta & { o: BrutalOptions; stage: string };

const b = (o: Partial<BrutalOptions> & Pick<BrutalOptions, "bg">, stage = "#f3efe6"): { o: BrutalOptions; stage: string } => ({
  stage,
  o: { text: "#111111", border: "#111111", borderWidth: 3, offsetX: 6, offsetY: 6, shadow: "#111111", radius: 10, hoverLift: true, ...o },
});

/** Neo-brutalist components: thick borders, flat fills, hard shadows. */
export const BRUTAL_TEMPLATES: BrutalTemplate[] = [
  { id: "butter-card", name: "Butter Card", group: msg("Cards"), description: "The signature yellow card on cream.", ...b({ bg: "#ffd45c" }) },
  { id: "pink-promo", name: "Pink Promo", group: msg("Cards"), description: "Hot-pink promo card for launches.", ...b({ bg: "#ff9ccf" }, "#fff7fb") },
  { id: "mint-feature", name: "Mint Feature", group: msg("Cards"), description: "Mint feature tile for landing grids.", ...b({ bg: "#9bebc2", radius: 14 }, "#f0fdf4") },
  { id: "sky-blog", name: "Sky Blog Card", group: msg("Cards"), description: "Blue blog-post card with square corners.", ...b({ bg: "#a9c8ff", radius: 0 }, "#ffffff") },
  { id: "white-pricing", name: "White Pricing", group: msg("Cards"), description: "White pricing card on a lilac page.", ...b({ bg: "#ffffff", offsetX: 8, offsetY: 8 }, "#c8bcff") },
  { id: "cta-violet", name: "Violet CTA", group: msg("Buttons"), description: "Primary button with white text.", ...b({ bg: "#5b3df5", text: "#ffffff", offsetX: 4, offsetY: 4, radius: 8 }, "#ffffff") },
  { id: "cta-lime", name: "Lime CTA", group: msg("Buttons"), description: "Acid lime button for sign-ups.", ...b({ bg: "#b8f35a", offsetX: 4, offsetY: 4, radius: 32 }, "#111111") },
  { id: "cta-coral", name: "Coral CTA", group: msg("Buttons"), description: "Coral button with a softer 3px drop.", ...b({ bg: "#ff8a6b", offsetX: 3, offsetY: 3, borderWidth: 2, radius: 6 }, "#fff7ed") },
  { id: "ghost-outline", name: "Ghost Outline", group: msg("Buttons"), description: "Transparent-look outlined secondary button.", ...b({ bg: "#f3efe6", offsetX: 3, offsetY: 3, borderWidth: 2 }) },
  { id: "dark-mode-card", name: "Dark Mode", group: msg("Dark"), description: "Black card with a lime shadow.", ...b({ bg: "#111111", text: "#ffffff", border: "#b8f35a", shadow: "#b8f35a" }, "#1f1f1f") },
  { id: "dark-violet", name: "Night Violet", group: msg("Dark"), description: "Violet card with white edges on near-black.", ...b({ bg: "#5b3df5", text: "#ffffff", border: "#ffffff", shadow: "#ffffff", offsetX: 5, offsetY: 5 }, "#0a0a0a") },
  { id: "terminal", name: "Terminal", group: msg("Dark"), description: "Green-on-black panel for dev tools.", ...b({ bg: "#0b0f0b", text: "#4ade80", border: "#4ade80", shadow: "#166534", radius: 4 }, "#000000") },
  { id: "color-shadow-pink", name: "Pink Shadow", group: msg("Coloured shadows"), description: "White card, pink hard shadow.", ...b({ bg: "#ffffff", shadow: "#ff3cac", offsetX: 8, offsetY: 8 }, "#fffbeb") },
  { id: "color-shadow-blue", name: "Blue Shadow", group: msg("Coloured shadows"), description: "Butter card with a blue drop.", ...b({ bg: "#ffd45c", shadow: "#2563eb", offsetX: 7, offsetY: 7 }, "#ffffff") },
  { id: "color-shadow-violet", name: "Violet Shadow", group: msg("Coloured shadows"), description: "Mint card with a violet drop.", ...b({ bg: "#9bebc2", shadow: "#5b3df5", offsetX: 6, offsetY: 6 }, "#ffffff") },
  { id: "thick-poster", name: "Poster", group: msg("Heavy"), description: "5px border and 10px drop for posters.", ...b({ bg: "#ff8a6b", borderWidth: 5, offsetX: 10, offsetY: 10, radius: 0 }, "#ffd45c") },
  { id: "sticker-round", name: "Sticker", group: msg("Heavy"), description: "Very round sticker card.", ...b({ bg: "#c8bcff", radius: 28, offsetX: 5, offsetY: 7 }, "#fff7e6") },
  { id: "left-shadow", name: "Left Drop", group: msg("Heavy"), description: "Shadow to the bottom left for variety in grids.", ...b({ bg: "#a9c8ff", offsetX: -6, offsetY: 6 }) },
  { id: "flat-no-shadow", name: "Flat Outline", group: msg("Light"), description: "Outline only, no shadow, for dense lists.", ...b({ bg: "#ffffff", offsetX: 0, offsetY: 0, borderWidth: 2, hoverLift: false }) },
  { id: "thin-line", name: "Thin Line", group: msg("Light"), description: "2px border and 3px drop, quieter brutalism.", ...b({ bg: "#ffffff", borderWidth: 2, offsetX: 3, offsetY: 3, radius: 12 }, "#f1f5f9") },
  { id: "paper-note", name: "Paper Note", group: msg("Light"), description: "Yellow sticky note with a tiny drop.", ...b({ bg: "#fff3a3", borderWidth: 2, offsetX: 2, offsetY: 3, radius: 2 }, "#e7e5e4") },
];

/* ---------------------------------------------------------------- border-radius */

export type RadiusTemplate = TemplateMeta & { unit: "px" | "%"; corners: Corners; w: number; h: number; fill: string };

const all = (x: number, y = x): Corners => ({ tl: { x, y }, tr: { x, y }, br: { x, y }, bl: { x, y } });
const c4 = (tl: [number, number], tr: [number, number], br: [number, number], bl: [number, number]): Corners => ({
  tl: { x: tl[0], y: tl[1] },
  tr: { x: tr[0], y: tr[1] },
  br: { x: br[0], y: br[1] },
  bl: { x: bl[0], y: bl[1] },
});

/** Shapes that UI designers reach for, from button pills to organic blobs. */
export const RADIUS_TEMPLATES: RadiusTemplate[] = [
  { id: "ui-small", name: "Input · 6px", group: msg("UI components"), description: "Inputs, tags and compact buttons.", unit: "px", corners: all(6), w: 260, h: 64, fill: "#e2e8f0" },
  { id: "ui-card", name: "Card · 16px", group: msg("UI components"), description: "Standard card radius in most design systems.", unit: "px", corners: all(16), w: 260, h: 180, fill: "#5b3df5" },
  { id: "ui-modal", name: "Modal · 24px", group: msg("UI components"), description: "Large dialogs and bottom sheets.", unit: "px", corners: all(24), w: 280, h: 200, fill: "#0ea5e9" },
  { id: "ui-pill", name: "Pill Button", group: msg("UI components"), description: "Fully rounded buttons and chips.", unit: "px", corners: all(9999), w: 240, h: 72, fill: "#111827" },
  { id: "ui-sheet", name: "Bottom Sheet", group: msg("UI components"), description: "Rounded top, square bottom for mobile sheets.", unit: "px", corners: c4([28, 28], [28, 28], [0, 0], [0, 0]), w: 300, h: 180, fill: "#f472b6" },
  { id: "ui-tab", name: "Browser Tab", group: msg("UI components"), description: "Rounded top corners for tabs.", unit: "px", corners: c4([14, 14], [14, 14], [0, 0], [0, 0]), w: 240, h: 80, fill: "#a3e635" },
  { id: "chat-bubble-in", name: "Chat Bubble (in)", group: msg("Chat & badges"), description: "Incoming message with a sharp bottom-left.", unit: "px", corners: c4([20, 20], [20, 20], [20, 20], [4, 4]), w: 260, h: 110, fill: "#e5e7eb" },
  { id: "chat-bubble-out", name: "Chat Bubble (out)", group: msg("Chat & badges"), description: "Outgoing message with a sharp bottom-right.", unit: "px", corners: c4([20, 20], [20, 20], [4, 4], [20, 20]), w: 260, h: 110, fill: "#3b82f6" },
  { id: "ticket", name: "Ticket Stub", group: msg("Chat & badges"), description: "Alternating corners for coupons and tickets.", unit: "px", corners: c4([24, 24], [4, 4], [24, 24], [4, 4]), w: 280, h: 140, fill: "#fbbf24" },
  { id: "tag-label", name: "Price Tag", group: msg("Chat & badges"), description: "One rounded side for price tags and labels.", unit: "px", corners: c4([40, 40], [8, 8], [8, 8], [40, 40]), w: 240, h: 90, fill: "#ef4444" },
  { id: "avatar-circle", name: "Avatar Circle", group: msg("Avatars & media"), description: "Perfect circle for profile photos.", unit: "%", corners: all(50), w: 180, h: 180, fill: "#c4b5fd" },
  { id: "squircle", name: "Squircle", group: msg("Avatars & media"), description: "App-icon-like super-rounded square.", unit: "%", corners: all(30), w: 200, h: 200, fill: "#22c55e" },
  { id: "arch-window", name: "Arch", group: msg("Avatars & media"), description: "Arched top for editorial photos and frames.", unit: "%", corners: c4([50, 40], [50, 40], [0, 0], [0, 0]), w: 200, h: 260, fill: "#d6c3a5" },
  { id: "pebble", name: "Pebble", group: msg("Avatars & media"), description: "Soft oval pebble for product thumbnails.", unit: "%", corners: c4([60, 55], [40, 45], [55, 50], [45, 50]), w: 260, h: 200, fill: "#94a3b8" },
  { id: "leaf", name: "Leaf", group: msg("Organic"), description: "Two rounded opposite corners, natural and calm.", unit: "%", corners: c4([0, 0], [70, 70], [0, 0], [70, 70]), w: 220, h: 220, fill: "#4d7c0f" },
  { id: "drop", name: "Drop", group: msg("Organic"), description: "Teardrop for map pins and highlights.", unit: "%", corners: c4([50, 50], [0, 0], [50, 50], [50, 50]), w: 200, h: 200, fill: "#0ea5e9" },
  { id: "wobble", name: "Wobble Blob", group: msg("Organic"), description: "Irregular blob for playful backgrounds.", unit: "%", corners: c4([63, 25], [37, 50], [54, 75], [46, 50]), w: 260, h: 200, fill: "#5b3df5" },
  { id: "cloud", name: "Soft Cloud", group: msg("Organic"), description: "Gently uneven blob for hero accents.", unit: "%", corners: c4([40, 60], [60, 40], [30, 70], [70, 30]), w: 260, h: 200, fill: "#7dd3fc" },
  { id: "egg", name: "Egg", group: msg("Organic"), description: "Egg shape for illustrations and stickers.", unit: "%", corners: c4([50, 60], [50, 60], [50, 40], [50, 40]), w: 180, h: 240, fill: "#fde68a" },
  { id: "petal", name: "Petal", group: msg("Organic"), description: "One pointed corner, like a petal or speech mark.", unit: "%", corners: c4([0, 0], [100, 100], [100, 100], [100, 100]), w: 200, h: 200, fill: "#f9a8d4" },
  { id: "notch-card", name: "Corner Cut Card", group: msg("UI components"), description: "One square corner draws the eye to a badge.", unit: "px", corners: c4([0, 0], [24, 24], [24, 24], [24, 24]), w: 260, h: 180, fill: "#fb923c" },
];
