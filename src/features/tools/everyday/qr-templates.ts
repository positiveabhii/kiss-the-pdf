import type { TemplateMeta } from "@/features/tools/kit/templates/TemplateGallery";
import type { QrLook } from "./qr-styles";
import { msg } from "@/i18n/msg";

/**
 * Ready-made QR code designs, by use case. Each is only a look: picking one
 * never touches the encoded data, logo or error correction. Every design keeps
 * dark modules on a light background (contrast at least 4.5:1) and a full
 * quiet zone; qr-templates.test.ts renders each one and decodes it with jsQR.
 */
export type QrDesign = TemplateMeta & { look: QrLook };

const base: QrLook = {
  module: "square",
  eyeFrame: "square",
  eyeBall: "square",
  dark: "#111111",
  dark2: "",
  eye: "",
  light: "#ffffff",
  frame: "none",
  frameColor: "#111111",
  frameText: "#ffffff",
  caption: "",
};
const look = (p: Partial<QrLook>): QrLook => ({ ...base, ...p });

export const QR_DESIGNS: QrDesign[] = [
  // ── Classic ──
  { id: "classic", name: "Classic black", group: msg("Classic"), description: "Plain square modules: the most reliable code for any printer.", tags: ["simple", "print"], look: look({}) },
  { id: "soft-rounded", name: "Soft rounded", group: msg("Classic"), description: "Rounded modules and eyes in deep slate for a friendlier look.", tags: ["rounded", "modern"], look: look({ module: "rounded", eyeFrame: "rounded", eyeBall: "rounded", dark: "#1f2937" }) },
  { id: "dot-matrix", name: "Dot matrix", group: msg("Classic"), description: "Round dots with circular eyes, clean on posters and screens.", tags: ["dots", "circle"], look: look({ module: "dots", eyeFrame: "circle", eyeBall: "circle", dark: "#15112e" }) },
  { id: "streamline", name: "Streamline", group: msg("Classic"), description: "Horizontal pill bars for a sleek, technical feel.", tags: ["bars", "lines"], look: look({ module: "hbars", eyeFrame: "soft", eyeBall: "rounded", dark: "#0f172a" }) },
  { id: "liquid-ink", name: "Liquid ink", group: msg("Classic"), description: "Fluid modules that melt into each other, with soft eyes.", tags: ["fluid", "blob"], look: look({ module: "fluid", eyeFrame: "rounded", eyeBall: "circle", dark: "#1e1b4b" }) },

  // ── Hospitality ──
  { id: "restaurant-menu", name: "Restaurant menu", group: msg("Hospitality"), description: "Forest green on cream with a 'Scan for menu' bubble for table tents.", tags: ["menu", "table", "cafe", "food"], look: look({ module: "classy", eyeFrame: "leaf", eyeBall: "leaf", dark: "#14532d", light: "#fffbeb", frame: "bubble", frameColor: "#14532d", frameText: "#fffbeb", caption: "SCAN FOR MENU" }) },
  { id: "cafe-wifi", name: "Cafe Wi-Fi", group: msg("Hospitality"), description: "Coffee-brown dots on a ticket card that says 'Join our Wi-Fi'.", tags: ["wifi", "coffee", "guest"], look: look({ module: "dots", eyeFrame: "rounded", eyeBall: "rounded", dark: "#3b2416", light: "#fdf6ec", frame: "ticket", frameColor: "#3b2416", frameText: "#fdf6ec", caption: "JOIN OUR WI-FI" }) },
  { id: "hotel-guest", name: "Hotel guest card", group: msg("Hospitality"), description: "Navy with a gold banner for room cards and lobby signs.", tags: ["hotel", "wifi", "room"], look: look({ module: "rounded", eyeFrame: "soft", eyeBall: "square", dark: "#172554", light: "#ffffff", frame: "banner", frameColor: "#fbbf24", frameText: "#172554", caption: "GUEST WI-FI" }) },
  { id: "audio-guide", name: "Museum audio guide", group: msg("Hospitality"), description: "Quiet charcoal bars with a banner for exhibit labels.", tags: ["museum", "gallery", "tour"], look: look({ module: "vbars", eyeFrame: "soft", eyeBall: "rounded", dark: "#27272a", frame: "banner", frameColor: "#27272a", frameText: "#fafafa", caption: "AUDIO GUIDE" }) },

  // ── Business ──
  { id: "business-card", name: "Business card", group: msg("Business"), description: "Crisp slate code with blue eyes that sits neatly on a card back.", tags: ["vcard", "contact", "card"], look: look({ module: "fluid", eyeFrame: "soft", eyeBall: "square", dark: "#0f172a", eye: "#1d4ed8" }) },
  { id: "save-contact", name: "Save my contact", group: msg("Business"), description: "Viewfinder corners and a 'Save my contact' caption for vCards.", tags: ["vcard", "networking"], look: look({ module: "rounded", eyeFrame: "rounded", eyeBall: "circle", dark: "#111827", frame: "corners", frameColor: "#4338ca", caption: "SAVE MY CONTACT" }) },
  { id: "feedback-survey", name: "Feedback survey", group: msg("Business"), description: "Warm rust banner on top asking customers how you did.", tags: ["survey", "feedback", "form"], look: look({ module: "fluid", eyeFrame: "leaf", eyeBall: "leaf", dark: "#7c2d12", frame: "banner-top", frameColor: "#7c2d12", frameText: "#fff7ed", caption: "TELL US HOW WE DID" }) },
  { id: "property-tour", name: "Property tour", group: msg("Business"), description: "Royal blue banner for 'For sale' signs and open-house flyers.", tags: ["real estate", "house", "listing"], look: look({ module: "rounded", eyeFrame: "square", eyeBall: "rounded", dark: "#1e3a8a", frame: "banner", frameColor: "#1e3a8a", frameText: "#ffffff", caption: "VIEW THIS HOME" }) },

  // ── Payments & retail ──
  { id: "scan-to-pay", name: "Scan to pay", group: msg("Retail"), description: "Teal badge for UPI and payment stands at the counter.", tags: ["upi", "payment", "shop"], look: look({ module: "square", eyeFrame: "soft", eyeBall: "rounded", dark: "#134e4a", frame: "badge", frameColor: "#134e4a", frameText: "#ffffff", caption: "SCAN TO PAY" }) },
  { id: "tip-jar", name: "Tip jar", group: msg("Retail"), description: "Ruby dots and a bubble for tips at a cafe, salon or busking spot.", tags: ["tips", "donation"], look: look({ module: "dots", eyeFrame: "circle", eyeBall: "circle", dark: "#9f1239", frame: "bubble", frameColor: "#9f1239", frameText: "#ffffff", caption: "LEAVE A TIP" }) },
  { id: "leave-review", name: "Leave a review", group: msg("Retail"), description: "Amber banner with ink text for review stands and receipts.", tags: ["review", "rating", "stars"], look: look({ module: "classy", eyeFrame: "rounded", eyeBall: "leaf", dark: "#1a1625", frame: "banner", frameColor: "#f59e0b", frameText: "#1a1625", caption: "LEAVE A REVIEW" }) },
  { id: "product-info", name: "Product packaging", group: msg("Retail"), description: "Black square code in viewfinder corners for labels and boxes.", tags: ["packaging", "label", "product"], look: look({ module: "square", eyeFrame: "square", eyeBall: "square", dark: "#000000", frame: "corners", frameColor: "#000000", caption: "SCAN FOR DETAILS" }) },
  { id: "eco-info", name: "Recycling info", group: msg("Retail"), description: "Leaf-green dots on mint for sustainability and recycling notes.", tags: ["eco", "green", "recycle"], look: look({ module: "dots", eyeFrame: "leaf", eyeBall: "leaf", dark: "#166534", light: "#f0fdf4", frame: "bubble", frameColor: "#166534", frameText: "#f0fdf4", caption: "HOW TO RECYCLE" }) },

  // ── Marketing & social ──
  { id: "scan-me", name: "Scan me", group: msg("Marketing"), description: "Violet fluid code in a bold 'Scan me' banner. Works anywhere.", tags: ["poster", "flyer"], look: look({ module: "fluid", eyeFrame: "rounded", eyeBall: "rounded", dark: "#4c1d95", frame: "banner", frameColor: "#4c1d95", frameText: "#ffffff", caption: "SCAN ME" }) },
  { id: "get-the-app", name: "Get the app", group: msg("Marketing"), description: "Indigo-to-violet gradient with a top banner for app downloads.", tags: ["app", "download", "gradient"], look: look({ module: "rounded", eyeFrame: "rounded", eyeBall: "circle", dark: "#3730a3", dark2: "#6d28d9", frame: "banner-top", frameColor: "#3730a3", frameText: "#ffffff", caption: "GET THE APP" }) },
  { id: "follow-us", name: "Follow us", group: msg("Marketing"), description: "Magenta-to-purple gradient dots with a 'Follow us' bubble.", tags: ["social", "instagram", "gradient"], look: look({ module: "dots", eyeFrame: "circle", eyeBall: "rounded", dark: "#9d174d", dark2: "#6b21a8", frame: "bubble", frameColor: "#86198f", frameText: "#ffffff", caption: "FOLLOW US" }) },
  { id: "plum-diamond", name: "Plum diamond", group: msg("Marketing"), description: "Diamond modules with round eyes for a fashion or beauty brand.", tags: ["diamond", "luxury"], look: look({ module: "diamond", eyeFrame: "circle", eyeBall: "circle", dark: "#581c87", light: "#fdf4ff" }) },
  { id: "ocean-gradient", name: "Ocean gradient", group: msg("Marketing"), description: "Navy-to-teal gradient with leaf eyes for travel and wellness brands.", tags: ["gradient", "blue"], look: look({ module: "classy", eyeFrame: "leaf", eyeBall: "circle", dark: "#1e3a8a", dark2: "#0f766e" }) },

  // ── Events & education ──
  { id: "event-ticket", name: "Event ticket", group: msg("Events"), description: "Black ticket with a perforated stub that says 'Scan at entry'.", tags: ["ticket", "entry", "concert"], look: look({ module: "vbars", eyeFrame: "square", eyeBall: "square", dark: "#111111", frame: "ticket", frameColor: "#111111", frameText: "#ffffff", caption: "SCAN AT ENTRY" }) },
  { id: "wedding-rsvp", name: "Wedding RSVP", group: msg("Events"), description: "Warm stone code with a gold-brown banner for invitations.", tags: ["wedding", "invitation", "rsvp"], look: look({ module: "classy", eyeFrame: "leaf", eyeBall: "leaf", dark: "#44403c", light: "#fffdf7", frame: "banner", frameColor: "#854d0e", frameText: "#fffdf7", caption: "RSVP HERE" }) },
  { id: "conference-badge", name: "Conference badge", group: msg("Events"), description: "Sky-blue badge tab for name badges and speaker slides.", tags: ["conference", "badge", "networking"], look: look({ module: "square", eyeFrame: "soft", eyeBall: "square", dark: "#0c4a6e", eye: "#0369a1", frame: "badge", frameColor: "#0369a1", frameText: "#ffffff", caption: "LET'S CONNECT" }) },
  { id: "classroom", name: "Classroom resources", group: msg("Events"), description: "Bright blue corners for worksheets, notices and lab handouts.", tags: ["school", "teacher", "education"], look: look({ module: "rounded", eyeFrame: "rounded", eyeBall: "rounded", dark: "#1e293b", eye: "#1d4ed8", frame: "corners", frameColor: "#1d4ed8", caption: "CLASS RESOURCES" }) },
];
