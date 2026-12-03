import { FANCY_BY_ID } from "./fancy-text";

/**
 * Name and bio templates: a Unicode style plus a decorative frame, the way
 * people actually style a display name or a bio line. `build` takes the
 * person's text, so every template works with their own name.
 */
export type FancyTemplate = {
  id: string;
  name: string;
  group: string;
  description: string;
  /** Style id from FANCY_STYLES. */
  style: string;
  /** Frame around the styled text; "{t}" is replaced by it. */
  frame: string;
  /** How screen readers and search cope with it. */
  support: "good" | "fair" | "patchy";
  tags?: string[];
};

export function buildFancy(t: Pick<FancyTemplate, "style" | "frame">, text: string): string {
  const s = FANCY_BY_ID.get(t.style);
  const styled = s ? s.convert(text) : text;
  return t.frame.replace("{t}", styled);
}

export const FANCY_TEMPLATES: FancyTemplate[] = [
  // Clean and professional
  { id: "clean-bold", name: "Clean Bold", group: "Clean & pro", description: "Serif bold name, nothing else: readable and classy.", style: "bold", frame: "{t}", support: "good" },
  { id: "pro-divider", name: "Pro Divider", group: "Clean & pro", description: "Sans bold with a thin divider for a role or city.", style: "sans-bold", frame: "{t} | ", support: "good", tags: ["linkedin", "role"] },
  { id: "small-caps-label", name: "Quiet Label", group: "Clean & pro", description: "Small caps between thin bars, calm and minimal.", style: "small-caps", frame: "┃ {t} ┃", support: "fair" },
  { id: "mono-handle", name: "Dev Handle", group: "Clean & pro", description: "Monospace with a prompt for developers.", style: "monospace", frame: "> {t}_", support: "good", tags: ["developer", "github"] },
  // Aesthetic
  { id: "sparkle-script", name: "Sparkle Script", group: "Aesthetic", description: "Script letters between soft sparkles.", style: "script", frame: "✧ {t} ✧", support: "good", tags: ["instagram", "bio"] },
  { id: "cloud-soft", name: "Soft Clouds", group: "Aesthetic", description: "Small caps in dreamy dots and stars.", style: "small-caps", frame: "˚₊‧ {t} ‧₊˚", support: "fair" },
  { id: "moon-italic", name: "Moon Italic", group: "Aesthetic", description: "Italic name under a crescent moon.", style: "italic", frame: "☾ {t}", support: "good" },
  { id: "petal-frame", name: "Petal Frame", group: "Aesthetic", description: "Bold script wrapped in flower marks.", style: "bold-script", frame: "❀ {t} ❀", support: "good" },
  { id: "wide-vapor", name: "Vapor Wide", group: "Aesthetic", description: "Full-width letters, retro-futuristic.", style: "wide", frame: "░ {t} ░", support: "good" },
  // Bold statements
  { id: "gothic-bracket", name: "Gothic Bracket", group: "Bold statements", description: "Blackletter in corner brackets, for gaming and music.", style: "bold-fraktur", frame: "『{t}』", support: "good", tags: ["gamer", "metal"] },
  { id: "double-struck-star", name: "Outline Star", group: "Bold statements", description: "Double-struck letters with stars, poster feel.", style: "double-struck", frame: "★ {t} ★", support: "good" },
  { id: "bubble-badge", name: "Bubble Badge", group: "Bold statements", description: "Circled letters, playful and round.", style: "circled", frame: "• {t} •", support: "fair", tags: ["cute"] },
  { id: "block-tiles", name: "Block Tiles", group: "Bold statements", description: "Squared letters like keyboard tiles.", style: "squared", frame: "{t}", support: "fair" },
  { id: "lightning-sans", name: "Lightning", group: "Bold statements", description: "Sans bold between bolts, for fitness and sport.", style: "sans-bold", frame: "⚡ {t} ⚡", support: "good", tags: ["fitness"] },
  // Creator
  { id: "creator-arrow", name: "Creator Arrow", group: "Creator bios", description: "Bold italic name pointing to your link.", style: "bold-italic", frame: "{t} ↓", support: "good", tags: ["link in bio"] },
  { id: "verified-feel", name: "Signature", group: "Creator bios", description: "Bold script with a check mark, like a signature.", style: "bold-script", frame: "{t} ✔", support: "good" },
  { id: "line-bar", name: "Line Bar", group: "Creator bios", description: "Sans name between long bars for a header line.", style: "sans", frame: "—— {t} ——", support: "good" },
  { id: "dot-separated", name: "Dot Separated", group: "Creator bios", description: "Small caps with middle dots, tidy for a tagline.", style: "small-caps", frame: "· {t} ·", support: "fair" },
  // Fun
  { id: "flipped-fun", name: "Upside Down", group: "Fun & quirky", description: "Flipped text for jokes and replies.", style: "upside-down", frame: "{t}", support: "patchy" },
  { id: "struck-joke", name: "Crossed Out", group: "Fun & quirky", description: "Strikethrough for an ironic edit.", style: "strikethrough", frame: "{t}", support: "patchy" },
  { id: "spaced-wave", name: "Wave", group: "Fun & quirky", description: "Spaced mirror text between tildes.", style: "mirror-spaced", frame: "~ {t} ~", support: "patchy" },
  { id: "bracket-mono", name: "Code Bracket", group: "Fun & quirky", description: "Monospace in curly braces.", style: "monospace", frame: "{ {t} }", support: "good" },
  // Celebration
  { id: "party-script", name: "Party", group: "Celebration", description: "Script name with confetti, birthdays and events.", style: "script", frame: "\u{1F389} {t} \u{1F389}", support: "good" },
  { id: "festive-sans", name: "Festive Lights", group: "Celebration", description: "Sans bold between lamps for festival greetings.", style: "sans-bold", frame: "\u{1FA94} {t} \u{1FA94}", support: "fair", tags: ["diwali", "festival"] },
  { id: "heart-italic", name: "With Love", group: "Celebration", description: "Bold italic between hearts.", style: "bold-italic", frame: "♡ {t} ♡", support: "good", tags: ["love", "wedding"] },
];
