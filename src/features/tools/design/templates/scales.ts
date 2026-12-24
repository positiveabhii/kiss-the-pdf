import type { TemplateMeta } from "@/features/tools/kit/templates/TemplateGallery";
import type { SpacingMode } from "../type-core";
import { msg } from "@/i18n/msg";

/* ------------------------------------------------------------------ type scale */

export type TypeScaleTemplate = TemplateMeta & { base: number; ratio: number; up: number; down: number; font: string; sample: string };

/** Type systems by product. `ratio` must be one of RATIOS in type-core. */
export const TYPE_SCALE_TEMPLATES: TypeScaleTemplate[] = [
  // Product UI
  { id: "saas-app", name: "SaaS App", group: msg("Product UI"), description: "16 px base, Major Second: tight hierarchy for dense app screens.", base: 16, ratio: 1.125, up: 5, down: 2, font: "neo-grotesque", sample: "Project settings" },
  { id: "admin-dashboard", name: "Admin Dashboard", group: msg("Product UI"), description: "14 px base, Minor Second: compact tables and metrics.", base: 14, ratio: 1.067, up: 6, down: 2, font: "system-ui", sample: "Monthly revenue" },
  { id: "mobile-app", name: "Mobile App", group: msg("Product UI"), description: "17 px base, Minor Third: comfortable on phones.", base: 17, ratio: 1.2, up: 4, down: 2, font: "system-ui", sample: "Good morning" },
  { id: "design-system-core", name: "Design System Core", group: msg("Product UI"), description: "16 px base, Minor Third: balanced default for component libraries.", base: 16, ratio: 1.2, up: 6, down: 2, font: "neo-grotesque", sample: "Components" },
  { id: "developer-docs", name: "Developer Docs", group: msg("Product UI"), description: "16 px base, Major Second with mono-friendly steps.", base: 16, ratio: 1.125, up: 4, down: 2, font: "humanist", sample: "Getting started" },
  // Marketing
  { id: "landing-page", name: "Landing Page", group: msg("Marketing"), description: "18 px base, Perfect Fourth: big hero, readable body.", base: 18, ratio: 1.333, up: 6, down: 2, font: "geometric", sample: "Ship faster" },
  { id: "startup-bold", name: "Startup Bold", group: msg("Marketing"), description: "16 px base, Perfect Fifth: dramatic display sizes.", base: 16, ratio: 1.5, up: 5, down: 1, font: "neo-grotesque", sample: "Built for teams" },
  { id: "ecommerce", name: "E-commerce", group: msg("Marketing"), description: "16 px base, Major Third for product titles and prices.", base: 16, ratio: 1.25, up: 5, down: 2, font: "geometric", sample: "New arrivals" },
  { id: "event-poster-web", name: "Event Site", group: msg("Marketing"), description: "18 px base, Golden Ratio for poster-like headlines.", base: 18, ratio: 1.618, up: 4, down: 1, font: "industrial", sample: "Live in 2027" },
  { id: "portfolio", name: "Portfolio", group: msg("Marketing"), description: "17 px base, Augmented Fourth for confident case studies.", base: 17, ratio: 1.414, up: 5, down: 1, font: "classical-humanist", sample: "Selected work" },
  // Editorial
  { id: "blog-reading", name: "Blog Reading", group: msg("Editorial"), description: "19 px base, Major Third: long-form reading.", base: 19, ratio: 1.25, up: 5, down: 2, font: "transitional", sample: "The quiet web" },
  { id: "magazine", name: "Magazine", group: msg("Editorial"), description: "18 px base, Perfect Fourth with a Didone display.", base: 18, ratio: 1.333, up: 6, down: 2, font: "didone", sample: "Autumn issue" },
  { id: "newspaper", name: "Newsroom", group: msg("Editorial"), description: "17 px base, Minor Third: many headline levels.", base: 17, ratio: 1.2, up: 7, down: 2, font: "old-style", sample: "Breaking news" },
  { id: "book-interior", name: "Book Interior", group: msg("Editorial"), description: "18 px base, Major Second: subtle chapter headings.", base: 18, ratio: 1.125, up: 4, down: 1, font: "old-style", sample: "Chapter one" },
  { id: "newsletter-email", name: "Email Newsletter", group: msg("Editorial"), description: "16 px base, Minor Third: safe in email clients.", base: 16, ratio: 1.2, up: 4, down: 1, font: "system-ui", sample: "This week" },
  // Presentation and print
  { id: "slides", name: "Presentation Slides", group: msg("Slides & print"), description: "28 px base, Perfect Fifth: readable from the back row.", base: 28, ratio: 1.5, up: 4, down: 1, font: "geometric", sample: "Q3 results" },
  { id: "keynote-display", name: "Keynote Display", group: msg("Slides & print"), description: "32 px base, Golden Ratio for big statements.", base: 32, ratio: 1.618, up: 3, down: 1, font: "neo-grotesque", sample: "One more thing" },
  { id: "print-report", name: "Print Report", group: msg("Slides & print"), description: "15 px base (11 pt), Major Second for annual reports.", base: 15, ratio: 1.125, up: 5, down: 2, font: "transitional", sample: "Annual report" },
  { id: "poster", name: "Poster", group: msg("Slides & print"), description: "24 px base, Octave: huge headline contrast.", base: 24, ratio: 2, up: 3, down: 1, font: "industrial", sample: "SALE" },
  // Personality
  { id: "kids-friendly", name: "Kids & Learning", group: msg("Personality"), description: "20 px base, Major Third in a rounded face.", base: 20, ratio: 1.25, up: 4, down: 1, font: "rounded", sample: "Let's learn" },
  { id: "luxury-brand", name: "Luxury Brand", group: msg("Personality"), description: "16 px base, Minor Sixth with an elegant serif.", base: 16, ratio: 1.6, up: 4, down: 1, font: "didone", sample: "Maison" },
  { id: "terminal-tech", name: "Terminal Tech", group: msg("Personality"), description: "15 px base, Minor Third in monospace.", base: 15, ratio: 1.2, up: 5, down: 1, font: "monospace-code", sample: "> hello world" },
  { id: "craft-handmade", name: "Handmade", group: msg("Personality"), description: "18 px base, Perfect Fourth with a slab display.", base: 18, ratio: 1.333, up: 4, down: 1, font: "slab", sample: "Small batch" },
];

/* --------------------------------------------------------------- spacing scale */

export type SpacingTemplate = TemplateMeta & { mode: SpacingMode; base: number; count: number; ratio: number; zero: boolean; prefix: string };

/** Spacing systems by product type. */
export const SPACING_TEMPLATES: SpacingTemplate[] = [
  // Grids
  { id: "eight-point", name: "8-pt Grid", group: msg("Grid systems"), description: "The common 8 px grid: 8, 16, 24 … 96.", mode: "linear", base: 8, count: 12, ratio: 1.5, zero: true, prefix: "space" },
  { id: "four-point", name: "4-pt Grid", group: msg("Grid systems"), description: "Fine 4 px steps for dense interfaces.", mode: "linear", base: 4, count: 16, ratio: 1.5, zero: true, prefix: "space" },
  { id: "tailwind-like", name: "Utility Scale", group: msg("Grid systems"), description: "4 px base, 24 steps for utility-class frameworks.", mode: "linear", base: 4, count: 24, ratio: 1.5, zero: true, prefix: "spacing" },
  { id: "six-point", name: "6-pt Grid", group: msg("Grid systems"), description: "6 px rhythm for 12-column layouts.", mode: "linear", base: 6, count: 12, ratio: 1.5, zero: true, prefix: "space" },
  { id: "ten-point", name: "10-pt Grid", group: msg("Grid systems"), description: "Round 10 px numbers that are easy to reason about.", mode: "linear", base: 10, count: 10, ratio: 1.5, zero: true, prefix: "space" },
  // T-shirt
  { id: "tshirt-app", name: "T-shirt · App", group: msg("T-shirt tokens"), description: "3xs to 3xl on a 4 px base for product UI.", mode: "tshirt", base: 4, count: 9, ratio: 1.5, zero: true, prefix: "space" },
  { id: "tshirt-marketing", name: "T-shirt · Marketing", group: msg("T-shirt tokens"), description: "Full 3xs to 7xl range for roomy landing pages.", mode: "tshirt", base: 8, count: 13, ratio: 1.5, zero: true, prefix: "space" },
  { id: "tshirt-compact", name: "T-shirt · Compact", group: msg("T-shirt tokens"), description: "xs to 2xl only, on 4 px, for small components.", mode: "tshirt", base: 4, count: 8, ratio: 1.5, zero: false, prefix: "gap" },
  { id: "tshirt-email", name: "T-shirt · Email", group: msg("T-shirt tokens"), description: "Simple sizes for email templates.", mode: "tshirt", base: 8, count: 9, ratio: 1.5, zero: false, prefix: "pad" },
  // Ratio
  { id: "golden-space", name: "Golden Space", group: msg("Modular ratio"), description: "Golden-ratio spacing for editorial layouts.", mode: "ratio", base: 16, count: 9, ratio: 1.618, zero: true, prefix: "space" },
  { id: "fifth-space", name: "Perfect Fifth", group: msg("Modular ratio"), description: "1.5× steps that pair with a Perfect Fifth type scale.", mode: "ratio", base: 16, count: 9, ratio: 1.5, zero: true, prefix: "space" },
  { id: "fourth-space", name: "Perfect Fourth", group: msg("Modular ratio"), description: "1.333× steps, calmer growth for apps.", mode: "ratio", base: 16, count: 10, ratio: 1.333, zero: true, prefix: "space" },
  { id: "octave-space", name: "Octave", group: msg("Modular ratio"), description: "Doubling steps: 4, 8, 16, 32, 64 …", mode: "ratio", base: 16, count: 7, ratio: 2, zero: true, prefix: "space" },
  { id: "minor-third-space", name: "Minor Third", group: msg("Modular ratio"), description: "1.2× steps for subtle, harmonious spacing.", mode: "ratio", base: 16, count: 11, ratio: 1.2, zero: true, prefix: "space" },
  // Product
  { id: "dashboard-dense", name: "Dense Dashboard", group: msg("Product presets"), description: "4 px steps up to 48 px for data-heavy screens.", mode: "linear", base: 4, count: 12, ratio: 1.5, zero: true, prefix: "space" },
  { id: "mobile-touch", name: "Mobile Touch", group: msg("Product presets"), description: "8 px grid up to 64 px for thumb-friendly layouts.", mode: "linear", base: 8, count: 8, ratio: 1.5, zero: true, prefix: "space" },
  { id: "landing-roomy", name: "Roomy Landing", group: msg("Product presets"), description: "12 px base for generous marketing sections.", mode: "linear", base: 12, count: 12, ratio: 1.5, zero: true, prefix: "section" },
  { id: "print-baseline", name: "Print Baseline", group: msg("Product presets"), description: "6 px baseline for print documents and PDFs.", mode: "linear", base: 6, count: 16, ratio: 1.5, zero: true, prefix: "baseline" },
  { id: "game-ui", name: "Game UI", group: msg("Product presets"), description: "5 px grid for pixel-art and game HUDs.", mode: "linear", base: 5, count: 12, ratio: 1.5, zero: true, prefix: "space" },
  { id: "layout-sections", name: "Layout Sections", group: msg("Product presets"), description: "Ratio steps from 16 px to page-section gaps.", mode: "ratio", base: 24, count: 7, ratio: 1.5, zero: false, prefix: "layout" },
  { id: "inset-tokens", name: "Inset Tokens", group: msg("Product presets"), description: "Padding tokens on a 4 px base, xs to xl.", mode: "tshirt", base: 4, count: 7, ratio: 1.5, zero: false, prefix: "inset" },
];
