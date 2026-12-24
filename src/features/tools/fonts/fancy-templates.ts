import { FANCY_BY_ID } from "./fancy-text";
import { msg } from "@/i18n/msg";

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
  { id: "clean-bold", name: msg("Clean Bold"), group: msg("Clean & pro"), description: msg("Serif bold name, nothing else: readable and classy."), style: "bold", frame: "{t}", support: "good" },
  { id: "pro-divider", name: msg("Pro Divider"), group: msg("Clean & pro"), description: msg("Sans bold with a thin divider for a role or city."), style: "sans-bold", frame: "{t} | ", support: "good", tags: ["linkedin", "role"] },
  { id: "small-caps-label", name: msg("Quiet Label"), group: msg("Clean & pro"), description: msg("Small caps between thin bars, calm and minimal."), style: "small-caps", frame: "┃ {t} ┃", support: "fair" },
  { id: "mono-handle", name: msg("Dev Handle"), group: msg("Clean & pro"), description: msg("Monospace with a prompt for developers."), style: "monospace", frame: "> {t}_", support: "good", tags: ["developer", "github"] },
  // Aesthetic
  { id: "sparkle-script", name: msg("Sparkle Script"), group: msg("Aesthetic"), description: msg("Script letters between soft sparkles."), style: "script", frame: "✧ {t} ✧", support: "good", tags: ["instagram", "bio"] },
  { id: "cloud-soft", name: msg("Soft Clouds"), group: msg("Aesthetic"), description: msg("Small caps in dreamy dots and stars."), style: "small-caps", frame: "˚₊‧ {t} ‧₊˚", support: "fair" },
  { id: "moon-italic", name: msg("Moon Italic"), group: msg("Aesthetic"), description: msg("Italic name under a crescent moon."), style: "italic", frame: "☾ {t}", support: "good" },
  { id: "petal-frame", name: msg("Petal Frame"), group: msg("Aesthetic"), description: msg("Bold script wrapped in flower marks."), style: "bold-script", frame: "❀ {t} ❀", support: "good" },
  { id: "wide-vapor", name: msg("Vapor Wide"), group: msg("Aesthetic"), description: msg("Full-width letters, retro-futuristic."), style: "wide", frame: "░ {t} ░", support: "good" },
  // Bold statements
  { id: "gothic-bracket", name: msg("Gothic Bracket"), group: msg("Bold statements"), description: msg("Blackletter in corner brackets, for gaming and music."), style: "bold-fraktur", frame: "『{t}』", support: "good", tags: ["gamer", "metal"] },
  { id: "double-struck-star", name: msg("Outline Star"), group: msg("Bold statements"), description: msg("Double-struck letters with stars, poster feel."), style: "double-struck", frame: "★ {t} ★", support: "good" },
  { id: "bubble-badge", name: msg("Bubble Badge"), group: msg("Bold statements"), description: msg("Circled letters, playful and round."), style: "circled", frame: "• {t} •", support: "fair", tags: ["cute"] },
  { id: "block-tiles", name: msg("Block Tiles"), group: msg("Bold statements"), description: msg("Squared letters like keyboard tiles."), style: "squared", frame: "{t}", support: "fair" },
  { id: "lightning-sans", name: msg("Lightning"), group: msg("Bold statements"), description: msg("Sans bold between bolts, for fitness and sport."), style: "sans-bold", frame: "⚡ {t} ⚡", support: "good", tags: ["fitness"] },
  // Creator
  { id: "creator-arrow", name: msg("Creator Arrow"), group: msg("Creator bios"), description: msg("Bold italic name pointing to your link."), style: "bold-italic", frame: "{t} ↓", support: "good", tags: ["link in bio"] },
  { id: "verified-feel", name: msg("Signature"), group: msg("Creator bios"), description: msg("Bold script with a check mark, like a signature."), style: "bold-script", frame: "{t} ✔", support: "good" },
  { id: "line-bar", name: msg("Line Bar"), group: msg("Creator bios"), description: msg("Sans name between long bars for a header line."), style: "sans", frame: "—— {t} ——", support: "good" },
  { id: "dot-separated", name: msg("Dot Separated"), group: msg("Creator bios"), description: msg("Small caps with middle dots, tidy for a tagline."), style: "small-caps", frame: "· {t} ·", support: "fair" },
  // Fun
  { id: "flipped-fun", name: msg("Upside Down"), group: msg("Fun & quirky"), description: msg("Flipped text for jokes and replies."), style: "upside-down", frame: "{t}", support: "patchy" },
  { id: "struck-joke", name: msg("Crossed Out"), group: msg("Fun & quirky"), description: msg("Strikethrough for an ironic edit."), style: "strikethrough", frame: "{t}", support: "patchy" },
  { id: "spaced-wave", name: msg("Wave"), group: msg("Fun & quirky"), description: msg("Spaced mirror text between tildes."), style: "mirror-spaced", frame: "~ {t} ~", support: "patchy" },
  { id: "bracket-mono", name: msg("Code Bracket"), group: msg("Fun & quirky"), description: msg("Monospace in curly braces."), style: "monospace", frame: "{ {t} }", support: "good" },
  // Celebration
  { id: "party-script", name: msg("Party"), group: msg("Celebration"), description: msg("Script name with confetti, birthdays and events."), style: "script", frame: "\u{1F389} {t} \u{1F389}", support: "good" },
  { id: "festive-sans", name: msg("Festive Lights"), group: msg("Celebration"), description: msg("Sans bold between lamps for festival greetings."), style: "sans-bold", frame: "\u{1FA94} {t} \u{1FA94}", support: "fair", tags: ["diwali", "festival"] },
  { id: "heart-italic", name: msg("With Love"), group: msg("Celebration"), description: msg("Bold italic between hearts."), style: "bold-italic", frame: "♡ {t} ♡", support: "good", tags: ["love", "wedding"] },
];
