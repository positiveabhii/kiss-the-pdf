import { msg } from "@/i18n/msg";
/**
 * Typed-signature styles for Draw Signature's "Type" mode: a handwriting
 * face from the site's font library, an ink, a slant, and an optional
 * underline or flourish. Original combinations; nothing imitates a brand.
 */

export type SignatureFinish = "none" | "line" | "swash";

export interface SignatureStyle {
  id: string;
  name: string;
  group: "Elegant script" | "Confident" | "Everyday handwriting" | "Bold";
  description: string;
  /** HAND_FONTS id. */
  font: string;
  color: string;
  /** Extra slant in degrees (positive leans right). */
  slant: number;
  finish: SignatureFinish;
  /** Relative size, 1 = default. Some faces draw small. */
  scale: number;
}

const BLACK = "#111827";
const BLUE = "#1d3fb8";
const NAVY = "#0b2a6f";

export const SIGNATURE_STYLES: SignatureStyle[] = [
  { id: "classic-allura", name: "Classic", group: msg("Elegant script"), description: "Flowing formal script for contracts and letters.", font: "allura", color: NAVY, slant: 0, finish: "none", scale: 1.15 },
  { id: "flourish-vibes", name: "Flourish", group: msg("Elegant script"), description: "Rich capitals with a pen stroke underneath.", font: "great-vibes", color: BLACK, slant: 0, finish: "swash", scale: 1.1 },
  { id: "parisienne-blue", name: "Parisienne blue", group: msg("Elegant script"), description: "Light, upright script in blue ink.", font: "parisienne", color: BLUE, slant: 0, finish: "none", scale: 1 },
  { id: "fine-sacramento", name: "Fine pen", group: msg("Elegant script"), description: "Thin monoline script, like a fine fountain pen.", font: "sacramento", color: NAVY, slant: 0, finish: "none", scale: 1.3 },
  { id: "vibes-blue", name: "Ceremony", group: msg("Elegant script"), description: "Great Vibes in blue for certificates and invitations.", font: "great-vibes", color: BLUE, slant: 0, finish: "none", scale: 1.1 },
  { id: "allura-swash", name: "Leaning flourish", group: msg("Elegant script"), description: "Allura with extra lean and a closing flourish.", font: "allura", color: BLACK, slant: 8, finish: "swash", scale: 1.15 },
  { id: "parisienne-line", name: "Underlined script", group: msg("Elegant script"), description: "Parisienne over a neat rule.", font: "parisienne", color: NAVY, slant: 0, finish: "line", scale: 1 },
  { id: "sacramento-swash", name: "Monoline flourish", group: msg("Elegant script"), description: "Fine script with a sweep below.", font: "sacramento", color: BLUE, slant: 4, finish: "swash", scale: 1.3 },

  { id: "executive", name: "Executive", group: msg("Confident"), description: "Fast, connected strokes with an underline.", font: "yellowtail", color: BLACK, slant: 0, finish: "line", scale: 1 },
  { id: "yellowtail-blue", name: "Quick sign-off", group: msg("Confident"), description: "Yellowtail with a forward lean in blue.", font: "yellowtail", color: BLUE, slant: 6, finish: "none", scale: 1 },
  { id: "dancing-bold", name: "Assured", group: msg("Confident"), description: "Heavier script that stays clear on scans and faxes.", font: "dancing-bold", color: BLUE, slant: 0, finish: "none", scale: 1 },
  { id: "dancing-line", name: "Signed and ruled", group: msg("Confident"), description: "Dancing Script on a signature line.", font: "dancing", color: NAVY, slant: 0, finish: "line", scale: 1 },
  { id: "kaushan", name: "Brush pen", group: msg("Confident"), description: "Brush-pen energy for creative work and quotes.", font: "kaushan", color: BLACK, slant: 0, finish: "none", scale: 0.95 },
  { id: "satisfy", name: "Friendly", group: msg("Confident"), description: "Rounded, easy-to-read connected script.", font: "satisfy", color: BLUE, slant: 0, finish: "none", scale: 1 },

  { id: "homemade", name: "Ink pen", group: msg("Everyday handwriting"), description: "Looks like a real ballpoint signature.", font: "homemade-apple", color: NAVY, slant: 0, finish: "none", scale: 0.8 },
  { id: "dancing-light", name: "Light script", group: msg("Everyday handwriting"), description: "Everyday joined-up writing in black.", font: "dancing", color: BLACK, slant: 0, finish: "none", scale: 1 },
  { id: "caveat", name: "Quick note", group: msg("Everyday handwriting"), description: "Casual print for forms, delivery notes and receipts.", font: "caveat", color: BLUE, slant: 0, finish: "none", scale: 1.1 },
  { id: "kalam", name: "Neat print", group: msg("Everyday handwriting"), description: "Clear, upright handwriting that reads easily.", font: "kalam", color: NAVY, slant: 0, finish: "none", scale: 0.9 },
  { id: "indie", name: "Relaxed", group: msg("Everyday handwriting"), description: "Loose, friendly handwriting.", font: "indie-flower", color: BLUE, slant: 0, finish: "none", scale: 0.95 },
  { id: "shadows", name: "Pencil", group: msg("Everyday handwriting"), description: "Light, narrow handwriting like a pencil note.", font: "shadows", color: BLACK, slant: 0, finish: "none", scale: 1 },

  { id: "marker", name: "Marker", group: msg("Bold"), description: "Thick marker for approvals that must stand out.", font: "marker", color: BLACK, slant: 0, finish: "none", scale: 0.85 },
  { id: "caveat-bold", name: "Felt tip", group: msg("Bold"), description: "Bold casual handwriting in blue felt tip.", font: "caveat-bold", color: BLUE, slant: 0, finish: "line", scale: 1.1 },
  { id: "kalam-bold", name: "Firm print", group: msg("Bold"), description: "Bold upright handwriting for initials-style signatures.", font: "kalam-bold", color: BLACK, slant: 0, finish: "none", scale: 0.9 },
  { id: "pacifico", name: "Rounded bold", group: msg("Bold"), description: "Round, heavy script for cards and creative work.", font: "pacifico", color: NAVY, slant: 0, finish: "none", scale: 0.85 },
];
