import type { Corner } from "../ops/geometry";
import type { InitialsFont } from "../ops/stamp";
import { msg } from "@/i18n/msg";

/**
 * Ready-made looks for Add Initials: face, ink, box, corner and size. A face
 * is one of the three built-in PDF fonts or a handwriting face from the
 * site's font library (embedded in the PDF as vector text).
 */

export type InitialsFace = InitialsFont | `hand:${string}`;

export interface InitialsStyle {
  id: string;
  name: string;
  group: "Contracts" | "Handwritten" | "Boxed" | "Formal";
  description: string;
  face: InitialsFace;
  color: string;
  border: boolean;
  corner: Corner;
  /** Box height in points. */
  height: number;
}

const BLACK = "#111827";
const BLUE = "#1d3fb8";
const NAVY = "#0b2a6f";

export const INITIALS_STYLES: InitialsStyle[] = [
  { id: "contract-navy", name: "Contract corner", group: msg("Contracts"), description: "Handwritten initials, bottom right of every page.", face: "hand:allura", color: NAVY, border: false, corner: "bottom-right", height: 26 },
  { id: "contract-blue", name: "Blue ink", group: msg("Contracts"), description: "Blue ink proves the page was initialled by hand on a copy.", face: "hand:dancing-bold", color: BLUE, border: false, corner: "bottom-right", height: 24 },
  { id: "lease-left", name: "Lease, left margin", group: msg("Contracts"), description: "Bottom-left, away from page numbers on the right.", face: "hand:homemade-apple", color: NAVY, border: false, corner: "bottom-left", height: 22 },
  { id: "agreement-top", name: "Agreement header", group: msg("Contracts"), description: "Top right, where reviewers look first.", face: "hand:yellowtail", color: BLACK, border: false, corner: "top-right", height: 24 },
  { id: "loan-pages", name: "Loan papers", group: msg("Contracts"), description: "Plain neat print, easy to match on every page.", face: "hand:kalam", color: NAVY, border: false, corner: "bottom-right", height: 22 },
  { id: "nda-black", name: "NDA, black ink", group: msg("Contracts"), description: "Script initials in black for scanned agreements.", face: "hand:great-vibes", color: BLACK, border: false, corner: "bottom-right", height: 28 },

  { id: "fine-pen", name: "Fine pen", group: msg("Handwritten"), description: "Thin flowing script.", face: "hand:sacramento", color: NAVY, border: false, corner: "bottom-right", height: 30 },
  { id: "parisienne", name: "Light script", group: msg("Handwritten"), description: "Upright script, a little more formal.", face: "hand:parisienne", color: BLUE, border: false, corner: "bottom-right", height: 26 },
  { id: "quick-note", name: "Quick note", group: msg("Handwritten"), description: "Casual handwriting for internal reviews.", face: "hand:caveat", color: BLUE, border: false, corner: "top-right", height: 24 },
  { id: "brush", name: "Brush pen", group: msg("Handwritten"), description: "Lively brush strokes for creative proofs.", face: "hand:kaushan", color: BLACK, border: false, corner: "bottom-right", height: 24 },
  { id: "pencil", name: "Pencil", group: msg("Handwritten"), description: "Light handwriting for drafts.", face: "hand:shadows", color: BLACK, border: false, corner: "top-left", height: 24 },
  { id: "marker", name: "Marker", group: msg("Handwritten"), description: "Thick marker that survives low-quality scans.", face: "hand:marker", color: BLACK, border: false, corner: "bottom-right", height: 22 },

  { id: "boxed-print", name: "Boxed print", group: msg("Boxed"), description: "Bold print inside a box, like an initial field.", face: "hand:kalam-bold", color: NAVY, border: true, corner: "bottom-right", height: 24 },
  { id: "boxed-script", name: "Boxed script", group: msg("Boxed"), description: "Script initials in a ruled box.", face: "hand:dancing", color: BLUE, border: true, corner: "bottom-right", height: 26 },
  { id: "boxed-felt", name: "Felt tip box", group: msg("Boxed"), description: "Felt-tip handwriting in a box at the top right.", face: "hand:caveat-bold", color: BLUE, border: true, corner: "top-right", height: 24 },
  { id: "boxed-sans", name: "Approval box", group: msg("Boxed"), description: "Bold sans initials in a box for sign-off sheets.", face: "helvetica-bold", color: BLACK, border: true, corner: "bottom-right", height: 20 },
  { id: "boxed-mono", name: "Checker box", group: msg("Boxed"), description: "Monospace initials in a box for QA checklists.", face: "courier", color: NAVY, border: true, corner: "bottom-left", height: 20 },
  { id: "boxed-satisfy", name: "Rounded box", group: msg("Boxed"), description: "Rounded script in a box at the bottom left.", face: "hand:satisfy", color: NAVY, border: true, corner: "bottom-left", height: 24 },

  { id: "serif-italic", name: "Serif italic", group: msg("Formal"), description: "Classic bold italic serif, legible and formal.", face: "times-italic", color: NAVY, border: false, corner: "bottom-right", height: 22 },
  { id: "serif-black", name: "Legal serif", group: msg("Formal"), description: "Serif italic in black for court and legal bundles.", face: "times-italic", color: BLACK, border: false, corner: "bottom-left", height: 20 },
  { id: "sans-bold", name: "Clean sans", group: msg("Formal"), description: "Bold sans-serif for forms and technical documents.", face: "helvetica-bold", color: NAVY, border: false, corner: "top-right", height: 18 },
  { id: "typewriter", name: "Typewriter", group: msg("Formal"), description: "Monospace for records and engineering drawings.", face: "courier", color: BLACK, border: false, corner: "bottom-right", height: 18 },
];

export const handId = (face: InitialsFace): string | null => (face.startsWith("hand:") ? face.slice(5) : null);
