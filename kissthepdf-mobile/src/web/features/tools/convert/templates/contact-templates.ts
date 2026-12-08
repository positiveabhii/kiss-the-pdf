// Copied from kissthepdf-web/src/features/tools/convert/templates/contact-templates.ts by scripts/sync-from-web.mjs (source sha256 61d55b721b92).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import type { TemplateMeta } from "@/kit/template-types";
import type { FitMode } from "../ops/layout";

/**
 * Contact-sheet layouts for real jobs: proofing, casting, storyboards,
 * inventories, scan indexes. A template sets the grid, thumbnail shape,
 * labels, note lines and page colour; your images, their order and your
 * title stay as they are.
 */
export type LabelMode = "none" | "filename" | "number" | "number-filename";

export interface ContactSettings {
  cols: number;
  pageSize: "A4" | "Letter";
  orientation: "portrait" | "landscape";
  /** Box height ÷ width. */
  aspect: number;
  fit: FitMode;
  labelMode: LabelMode;
  noteLines: number;
  pageNumbers: boolean;
  background: string;
  marginPt: number;
  gapPt: number;
}

export interface ContactTemplate extends TemplateMeta {
  settings: ContactSettings;
  /** Suggested title (placeholder only). */
  titleHint?: string;
}

const c = (o: Partial<ContactSettings>): ContactSettings => ({
  cols: 5,
  pageSize: "A4",
  orientation: "portrait",
  aspect: 0.75,
  fit: "fit",
  labelMode: "filename",
  noteLines: 0,
  pageNumbers: true,
  background: "#ffffff",
  marginPt: 28,
  gapPt: 8,
  ...o,
});

export const ASPECTS: { value: number; label: string }[] = [
  { value: 0.75, label: "4:3" },
  { value: 2 / 3, label: "3:2" },
  { value: 0.5625, label: "16:9" },
  { value: 1, label: "1:1" },
  { value: 1.25, label: "4:5" },
  { value: 4 / 3, label: "3:4" },
  { value: 1.5, label: "2:3" },
  { value: 1.414, label: "Document (A4)" },
];

export const CONTACT_TEMPLATES: ContactTemplate[] = [
  // Photography
  {
    id: "proof-sheet-classic",
    name: "Proof sheet",
    group: "Photography",
    description: "Five 3:2 frames across with frame numbers and file names, for picking shots.",
    tags: ["proof", "photographer", "shoot"],
    settings: c({ cols: 5, aspect: 2 / 3, labelMode: "number-filename" }),
    titleHint: "Shoot 2026-10-04 · roll 1",
  },
  {
    id: "film-strip-dark",
    name: "Darkroom proof",
    group: "Photography",
    description: "Black page with dark frames and light frame numbers, like a film contact print.",
    tags: ["film", "dark", "negative", "proof"],
    settings: c({ cols: 6, orientation: "landscape", aspect: 2 / 3, labelMode: "number", background: "#0b0b0c", gapPt: 6 }),
  },
  {
    id: "client-proofing",
    name: "Client proofing",
    group: "Photography",
    description: "Four large frames across with numbers and a line under each for the client's picks.",
    tags: ["client", "selection", "proofing"],
    settings: c({ cols: 4, aspect: 2 / 3, labelMode: "number", noteLines: 1 }),
    titleHint: "Mehta family session · pick 20",
  },
  {
    id: "portrait-session",
    name: "Portrait session",
    group: "Photography",
    description: "Tall 2:3 frames, five across, for headshots and portrait sittings.",
    tags: ["portrait", "headshot", "vertical"],
    settings: c({ cols: 5, aspect: 1.5, labelMode: "number-filename" }),
  },
  {
    id: "event-coverage",
    name: "Event coverage",
    group: "Photography",
    description: "Seven small frames across on landscape pages to review a whole event at a glance.",
    tags: ["event", "wedding", "coverage", "overview"],
    settings: c({ cols: 7, orientation: "landscape", aspect: 2 / 3, labelMode: "number", gapPt: 5, marginPt: 22 }),
  },
  // Production
  {
    id: "storyboard-16x9",
    name: "Storyboard",
    group: "Production",
    description: "Three 16:9 frames across, numbered, with two ruled lines for action and dialogue.",
    tags: ["storyboard", "film", "video", "frames"],
    settings: c({ cols: 3, orientation: "landscape", aspect: 0.5625, labelMode: "number", noteLines: 2, gapPt: 10, marginPt: 24 }),
    titleHint: "Ad film · scene 3",
  },
  {
    id: "shot-list-review",
    name: "Shot list review",
    group: "Production",
    description: "Four 16:9 stills across with file names and a note line for retakes.",
    tags: ["shot list", "stills", "video"],
    settings: c({ cols: 4, orientation: "landscape", aspect: 0.5625, labelMode: "filename", noteLines: 1 }),
  },
  {
    id: "casting-sheet",
    name: "Casting sheet",
    group: "Production",
    description: "Tall headshots four across, cropped evenly, with the name and two lines for notes.",
    tags: ["casting", "audition", "talent", "headshots"],
    settings: c({ cols: 4, aspect: 1.5, fit: "fill", labelMode: "filename", noteLines: 2, gapPt: 12 }),
    titleHint: "Auditions · lead role",
  },
  {
    id: "location-scout",
    name: "Location scout",
    group: "Production",
    description: "Three wide frames across with file names and a line for address and access notes.",
    tags: ["location", "recce", "scouting"],
    settings: c({ cols: 3, orientation: "landscape", aspect: 2 / 3, labelMode: "filename", noteLines: 1, gapPt: 12 }),
  },
  {
    id: "moodboard-grid",
    name: "Moodboard",
    group: "Production",
    description: "Square crops five across with tight gaps and no labels, for references and moods.",
    tags: ["moodboard", "inspiration", "references"],
    settings: c({ cols: 5, aspect: 1, fit: "fill", labelMode: "none", gapPt: 4, pageNumbers: false }),
  },
  // Business
  {
    id: "product-inventory",
    name: "Product inventory",
    group: "Business",
    description: "Six square thumbnails across with file names, so SKUs named in the file read clearly.",
    tags: ["inventory", "sku", "stock", "products"],
    settings: c({ cols: 6, aspect: 1, labelMode: "filename" }),
    titleHint: "Stock check · December",
  },
  {
    id: "catalogue-check",
    name: "Catalogue check",
    group: "Business",
    description: "Square crops five across with numbers, to check listing photos are consistent.",
    tags: ["ecommerce", "catalogue", "listing"],
    settings: c({ cols: 5, aspect: 1, fit: "fill", labelMode: "number-filename", gapPt: 6 }),
  },
  {
    id: "insurance-inventory",
    name: "Home insurance inventory",
    group: "Business",
    description: "Three large frames across, numbered with file names and two lines for value and serial.",
    tags: ["insurance", "claim", "valuables", "home"],
    settings: c({ cols: 3, aspect: 0.75, labelMode: "number-filename", noteLines: 2, gapPt: 12 }),
    titleHint: "Home contents · flat 4B",
  },
  {
    id: "property-condition",
    name: "Property condition report",
    group: "Business",
    description: "Three frames across with a numbered label and two lines for the condition of each room.",
    tags: ["rental", "move in", "condition", "deposit"],
    settings: c({ cols: 3, aspect: 0.75, labelMode: "number", noteLines: 2, gapPt: 12 }),
    titleHint: "Move-in condition · 12 Jan",
  },
  {
    id: "asset-register",
    name: "Asset register",
    group: "Business",
    description: "Four frames across, numbered with file names, for office equipment and tagged assets.",
    tags: ["assets", "equipment", "audit"],
    settings: c({ cols: 4, aspect: 0.75, labelMode: "number-filename", noteLines: 1 }),
  },
  // Archive & review
  {
    id: "scan-index",
    name: "Scan index",
    group: "Archive & review",
    description: "Eight tall document thumbnails across with numbers, to index a batch of scans.",
    tags: ["scans", "documents", "index", "archive"],
    settings: c({ cols: 8, aspect: 1.414, labelMode: "number", gapPt: 5, marginPt: 22 }),
  },
  {
    id: "photo-archive-index",
    name: "Photo archive index",
    group: "Archive & review",
    description: "Seven frames across with file names, to catalogue a folder of old photos.",
    tags: ["archive", "family photos", "catalogue"],
    settings: c({ cols: 7, aspect: 0.75, labelMode: "filename", gapPt: 6, marginPt: 24 }),
  },
  {
    id: "receipt-index",
    name: "Receipt index",
    group: "Archive & review",
    description: "Six tall frames across with file names, so a month of receipts fits on one page.",
    tags: ["receipts", "expenses", "bills"],
    settings: c({ cols: 6, aspect: 1.5, labelMode: "filename", gapPt: 6 }),
    titleHint: "Expenses · November 2026",
  },
  {
    id: "screenshot-review",
    name: "Screenshot review",
    group: "Archive & review",
    description: "Three 16:9 screenshots across with file names and a line for feedback.",
    tags: ["screenshots", "ui review", "qa", "bugs"],
    settings: c({ cols: 3, orientation: "landscape", aspect: 0.5625, labelMode: "filename", noteLines: 1, gapPt: 12 }),
  },
  {
    id: "design-review",
    name: "Design review",
    group: "Archive & review",
    description: "Four 4:3 frames across, numbered with file names, on a soft grey page for critiques.",
    tags: ["design", "review", "critique", "options"],
    settings: c({ cols: 4, orientation: "landscape", aspect: 0.75, labelMode: "number-filename", noteLines: 1, background: "#f1f5f9" }),
  },
  {
    id: "social-grid-preview",
    name: "Social grid preview",
    group: "Archive & review",
    description: "Three 4:5 crops across with thin gaps, to see how a set of posts reads as a grid.",
    tags: ["social", "feed", "grid", "posts"],
    settings: c({ cols: 3, aspect: 1.25, fit: "fill", labelMode: "none", gapPt: 3, pageNumbers: false }),
  },
  {
    id: "texture-library",
    name: "Texture library",
    group: "Archive & review",
    description: "Eight square crops across with file names, for textures, patterns and swatches.",
    tags: ["textures", "patterns", "swatches", "materials"],
    settings: c({ cols: 8, aspect: 1, fit: "fill", labelMode: "filename", gapPt: 5, marginPt: 22 }),
  },
];
