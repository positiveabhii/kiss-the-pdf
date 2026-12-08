// Copied from kissthepdf-web/src/features/tools/reading/qr-templates.ts by scripts/sync-from-web.mjs (source sha256 cb31ef5b6023).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import type { TemplateMeta } from "@/kit/template-types";
import type { QrLevel } from "./ops/qr";

/**
 * Where and how a QR code sits on a document, for real uses. A template sets
 * size, error correction, colours, quiet zone, position and which pages get
 * it; your link or text and your PDF are never changed by picking one.
 *
 * Colours are always a dark code on a light background (phones need that),
 * and every pair passes `contrastOk` (checked in qr-templates.test.ts).
 * Positions are fractions of the page from its top-left, worked out for A4
 * with about 28 pt of edge margin; they stay sensible on Letter and others.
 */
export type QrScope = "this" | "all";

export interface QrTemplate extends TemplateMeta {
  size: number;
  level: QrLevel;
  dark: string;
  light: string;
  margin: number;
  left: number;
  top: number;
  scope: QrScope;
}

const W = 595.28;
const H = 841.89;
const EDGE = 28;

type Anchor = "top-left" | "top-center" | "top-right" | "center" | "bottom-left" | "bottom-center" | "bottom-right";

/** Fractions for a square of `size` points at an anchor, `edge` points in from the page edge. */
export function anchorAt(anchor: Anchor, size: number, edge = EDGE): { left: number; top: number } {
  const x = anchor.endsWith("left") ? edge : anchor.endsWith("right") ? W - size - edge : (W - size) / 2;
  const y = anchor.startsWith("top") ? edge : anchor.startsWith("bottom") ? H - size - edge : (H - size) / 2;
  return { left: +(x / W).toFixed(4), top: +(y / H).toFixed(4) };
}

const t = (
  meta: TemplateMeta,
  o: { size: number; level?: QrLevel; dark?: string; light?: string; margin?: number; at: Anchor; edge?: number; scope?: QrScope }
): QrTemplate => ({
  ...meta,
  size: o.size,
  level: o.level ?? "M",
  dark: o.dark ?? "#000000",
  light: o.light ?? "#ffffff",
  margin: o.margin ?? 2,
  scope: o.scope ?? "this",
  ...anchorAt(o.at, o.size, o.edge),
});

export const QR_TEMPLATES: QrTemplate[] = [
  // Payments & invoices
  t({ id: "invoice-pay-corner", name: "Invoice payment", group: "Payments", description: "Bottom-right payment code on the invoice page, 3.2 cm, easy to scan from a printout." }, { size: 90, at: "bottom-right" }),
  t({ id: "upi-pay-block", name: "UPI / pay-now block", group: "Payments", description: "Larger 4.2 cm code with high error correction for payment apps, bottom right." }, { size: 120, level: "Q", at: "bottom-right", margin: 3 }),
  t({ id: "receipt-verify", name: "Receipt check", group: "Payments", description: "Small 2.3 cm code bottom left to look up or verify a receipt." }, { size: 64, at: "bottom-left" }),
  t({ id: "quote-accept", name: "Quote acceptance", group: "Payments", description: "Top-right link to accept a quotation online, in deep navy." }, { size: 80, dark: "#0b2545", at: "top-right" }),
  // Documents
  t({ id: "report-footer-link", name: "Report footer link", group: "Documents", description: "Discreet 1.7 cm code in the bottom-right corner of every page, linking to the online version.", tags: ["all pages"] }, { size: 48, level: "L", at: "bottom-right", edge: 20, scope: "all" }),
  t({ id: "certificate-verify", name: "Certificate verification", group: "Documents", description: "Navy code bottom left with high error correction, for verifying a certificate's ID." }, { size: 72, level: "Q", dark: "#0b2a6f", at: "bottom-left", edge: 36 }),
  t({ id: "contract-reference", name: "Contract reference", group: "Documents", description: "Small code top right on every page, linking to the signed record.", tags: ["all pages"] }, { size: 54, at: "top-right", edge: 22, scope: "all" }),
  t({ id: "paper-doi", name: "Paper or DOI link", group: "Documents", description: "Top-right code on the first page pointing to a paper's DOI or dataset." }, { size: 58, at: "top-right" }),
  t({ id: "manual-help", name: "Manual help link", group: "Documents", description: "Bottom-right code on every page to the online help or video for that manual.", tags: ["all pages"] }, { size: 64, at: "bottom-right", scope: "all" }),
  t({ id: "resume-portfolio", name: "Resume portfolio", group: "Documents", description: "Slate code in the top-right corner of a CV, linking to a portfolio or profile." }, { size: 62, dark: "#1e293b", at: "top-right", edge: 30 }),
  t({ id: "letterhead-contact", name: "Letterhead contact", group: "Documents", description: "Small code top left on every page that saves your contact card.", tags: ["all pages"] }, { size: 52, at: "top-left", edge: 24, scope: "all" }),
  // Events
  t({ id: "ticket-entry", name: "Event ticket", group: "Events", description: "Bottom-centre entry code, 3.9 cm with quartile correction, on every ticket page.", tags: ["all pages"] }, { size: 110, level: "Q", at: "bottom-center", edge: 36, scope: "all" }),
  t({ id: "poster-large", name: "Poster", group: "Events", description: "Big 8 cm code low on the page so it scans from a few metres away." }, { size: 230, level: "Q", at: "bottom-center", edge: 60, margin: 3 }),
  t({ id: "flyer-rsvp", name: "Flyer RSVP", group: "Events", description: "Bottom-right RSVP or registration code on a flyer, in deep plum." }, { size: 110, dark: "#4a1d5c", at: "bottom-right", edge: 34 }),
  t({ id: "badge-profile", name: "Name badge", group: "Events", description: "Centred code for badges and lanyard cards, sized to the middle of the card." }, { size: 140, level: "Q", at: "center" }),
  // Retail & venues
  t({ id: "menu-table", name: "Restaurant menu", group: "Retail & venues", description: "Bottom-centre code on a menu or table tent, for ordering or the full menu." }, { size: 150, level: "Q", dark: "#3b2314", light: "#fffaf2", at: "bottom-center", edge: 44, margin: 3 }),
  t({ id: "wifi-sign", name: "Wi-Fi sign", group: "Retail & venues", description: "Large centred code for a Wi-Fi or check-in sign at reception." }, { size: 240, level: "Q", at: "center", margin: 3 }),
  t({ id: "product-label", name: "Product label", group: "Retail & venues", description: "High-correction code bottom right for labels that may get scuffed." }, { size: 72, level: "H", at: "bottom-right", edge: 18 }),
  t({ id: "feedback-card", name: "Feedback card", group: "Retail & venues", description: "Forest-green code centred low on a feedback or review card." }, { size: 120, dark: "#14532d", light: "#f7f5ef", at: "bottom-center", edge: 48 }),
  t({ id: "property-flyer", name: "Property flyer", group: "Retail & venues", description: "Bottom-left code to the listing or virtual tour, in charcoal on light grey." }, { size: 104, dark: "#1f2937", light: "#f3f4f6", at: "bottom-left", edge: 32 }),
  t({ id: "business-card-back", name: "Business card back", group: "Retail & venues", description: "Centred code that fills the back of a small card page (it shrinks to fit)." }, { size: 130, level: "Q", at: "center", margin: 2 }),
  t({ id: "packaging-burgundy", name: "Packaging insert", group: "Retail & venues", description: "Burgundy code top centre on an insert or warranty card, linking to registration." }, { size: 96, level: "Q", dark: "#7f1d1d", at: "top-center", edge: 40 }),
];
