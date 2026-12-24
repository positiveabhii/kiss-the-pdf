/**
 * Collage layouts. Each template is a grid of `cols × rows` units and a list
 * of cells `[x, y, w, h]` in those units, so one layout works at any canvas
 * size. Every layout covers its whole area with no overlaps (tested).
 * All layouts are original to KissThePDF.
 */

import type { TemplateMeta } from "@/features/tools/kit/templates/TemplateGallery";
import { msg } from "@/i18n/msg";

export type CanvasPreset = { id: string; label: string; width: number; height: number };

/** Output sizes. Print sizes are at 300 dpi. */
export const CANVAS_PRESETS: CanvasPreset[] = [
  { id: "square", label: msg("Square post 1:1 (1080 × 1080)"), width: 1080, height: 1080 },
  { id: "portrait", label: msg("Portrait post 4:5 (1080 × 1350)"), width: 1080, height: 1350 },
  { id: "story", label: msg("Story 9:16 (1080 × 1920)"), width: 1080, height: 1920 },
  { id: "landscape", label: msg("Landscape 16:9 (1920 × 1080)"), width: 1920, height: 1080 },
  { id: "banner", label: msg("Banner 3:1 (1500 × 500)"), width: 1500, height: 500 },
  { id: "print-6x4", label: msg("6 × 4 in print, landscape (1800 × 1200)"), width: 1800, height: 1200 },
  { id: "print-4x6", label: msg("4 × 6 in print, portrait (1200 × 1800)"), width: 1200, height: 1800 },
  { id: "strip-2x6", label: msg("2 × 6 in photo strip (600 × 1800)"), width: 600, height: 1800 },
  { id: "a4-portrait", label: msg("A4 portrait, 300 dpi (2480 × 3508)"), width: 2480, height: 3508 },
  { id: "a4-landscape", label: msg("A4 landscape, 300 dpi (3508 × 2480)"), width: 3508, height: 2480 },
];

export const CANVAS_BY_ID = new Map(CANVAS_PRESETS.map((p) => [p.id, p]));

export type Cell = [x: number, y: number, w: number, h: number];

export type CollageTemplate = TemplateMeta & {
  cols: number;
  rows: number;
  cells: Cell[];
  /** Canvas preset chosen with the layout (the size can still be changed). */
  canvas: string;
};

/** Every cell of a plain `cols × rows` grid, row by row. */
function grid(cols: number, rows: number): Cell[] {
  const out: Cell[] = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) out.push([x, y, 1, 1]);
  return out;
}

export const COLLAGE_TEMPLATES: CollageTemplate[] = [
  // Grids
  { id: "grid-2x2", name: "Four squares", group: msg("Grid"), description: "Two by two, for a quick set of four photos.", cols: 2, rows: 2, cells: grid(2, 2), canvas: "square" },
  { id: "grid-3x3", name: "Nine squares", group: msg("Grid"), description: "Three by three, a classic recap of a trip or month.", cols: 3, rows: 3, cells: grid(3, 3), canvas: "square" },
  { id: "grid-2x3", name: "Six tall", group: msg("Grid"), description: "Two columns, three rows on a portrait post.", cols: 2, rows: 3, cells: grid(2, 3), canvas: "portrait" },
  { id: "grid-3x2", name: "Six wide", group: msg("Grid"), description: "Three columns, two rows on a 16:9 canvas.", cols: 3, rows: 2, cells: grid(3, 2), canvas: "landscape" },
  { id: "grid-4x4", name: "Sixteen squares", group: msg("Grid"), description: "Four by four for a big batch of small photos.", cols: 4, rows: 4, cells: grid(4, 4), canvas: "square" },
  { id: "pair-side", name: "Side by side", group: msg("Grid"), description: "Two photos next to each other, for before and after.", cols: 2, rows: 1, cells: grid(2, 1), canvas: "landscape" },
  { id: "pair-stack", name: "Top and bottom", group: msg("Grid"), description: "Two photos stacked on a portrait post.", cols: 1, rows: 2, cells: grid(1, 2), canvas: "portrait" },

  // Mosaics
  {
    id: "feature-left",
    name: "Feature left",
    group: msg("Mosaic"),
    description: "One large photo with two smaller ones stacked on the right.",
    cols: 3,
    rows: 2,
    cells: [[0, 0, 2, 2], [2, 0, 1, 1], [2, 1, 1, 1]],
    canvas: "landscape",
  },
  {
    id: "feature-top",
    name: "Feature top",
    group: msg("Mosaic"),
    description: "A wide main photo with a row of three underneath.",
    cols: 3,
    rows: 3,
    cells: [[0, 0, 3, 2], [0, 2, 1, 1], [1, 2, 1, 1], [2, 2, 1, 1]],
    canvas: "portrait",
  },
  {
    id: "feature-centre",
    name: "Framed centre",
    group: msg("Mosaic"),
    description: "A main photo in the middle, ringed by ten smaller ones.",
    cols: 4,
    rows: 4,
    cells: [
      [1, 1, 2, 2],
      [0, 0, 1, 1], [1, 0, 1, 1], [2, 0, 1, 1], [3, 0, 1, 1],
      [0, 1, 1, 2], [3, 1, 1, 2],
      [0, 3, 1, 1], [1, 3, 1, 1], [2, 3, 1, 1], [3, 3, 1, 1],
    ],
    canvas: "square",
  },
  {
    id: "mosaic-five",
    name: "Five block",
    group: msg("Mosaic"),
    description: "A large corner photo, two squares beside it and two wide ones below.",
    cols: 6,
    rows: 6,
    cells: [[0, 0, 4, 4], [4, 0, 2, 2], [4, 2, 2, 2], [0, 4, 3, 2], [3, 4, 3, 2]],
    canvas: "square",
  },
  {
    id: "staggered",
    name: "Staggered rows",
    group: msg("Mosaic"),
    description: "Rows of three, two and three, like laid bricks.",
    cols: 6,
    rows: 3,
    cells: [[0, 0, 2, 1], [2, 0, 2, 1], [4, 0, 2, 1], [0, 1, 3, 1], [3, 1, 3, 1], [0, 2, 2, 1], [2, 2, 2, 1], [4, 2, 2, 1]],
    canvas: "landscape",
  },
  {
    id: "corner-l",
    name: "Corner L",
    group: msg("Mosaic"),
    description: "A big photo top left, wrapped by five squares.",
    cols: 3,
    rows: 3,
    cells: [[0, 0, 2, 2], [2, 0, 1, 1], [2, 1, 1, 1], [0, 2, 1, 1], [1, 2, 1, 1], [2, 2, 1, 1]],
    canvas: "square",
  },
  {
    id: "pinwheel",
    name: "Pinwheel",
    group: msg("Mosaic"),
    description: "Four oblongs turning around a square centre photo.",
    cols: 3,
    rows: 3,
    cells: [[1, 1, 1, 1], [0, 0, 2, 1], [2, 0, 1, 2], [1, 2, 2, 1], [0, 1, 1, 2]],
    canvas: "square",
  },
  {
    id: "columns-mixed",
    name: "Mixed columns",
    group: msg("Mosaic"),
    description: "Three columns that split at different heights.",
    cols: 3,
    rows: 6,
    cells: [[0, 0, 1, 4], [0, 4, 1, 2], [1, 0, 1, 2], [1, 2, 1, 4], [2, 0, 1, 3], [2, 3, 1, 3]],
    canvas: "portrait",
  },

  // Strips
  { id: "strip-three", name: "Three across", group: msg("Strip"), description: "Three panels in a row for a banner or header.", cols: 3, rows: 1, cells: grid(3, 1), canvas: "banner" },
  { id: "strip-four", name: "Four across", group: msg("Strip"), description: "Four panels in a row, a wide sequence.", cols: 4, rows: 1, cells: grid(4, 1), canvas: "banner" },
  { id: "booth-strip", name: "Booth strip", group: msg("Strip"), description: "Four frames down a 2 × 6 inch print strip.", cols: 1, rows: 4, cells: grid(1, 4), canvas: "strip-2x6" },

  // Story 9:16
  { id: "story-three", name: "Story in three", group: msg("Story"), description: "Three wide photos stacked on a 9:16 story.", cols: 1, rows: 3, cells: grid(1, 3), canvas: "story" },
  {
    id: "story-feature",
    name: "Story feature",
    group: msg("Story"),
    description: "A tall main photo with two squares under it.",
    cols: 2,
    rows: 3,
    cells: [[0, 0, 2, 2], [0, 2, 1, 1], [1, 2, 1, 1]],
    canvas: "story",
  },
  { id: "story-eight", name: "Story eight", group: msg("Story"), description: "Two columns of four on a 9:16 story.", cols: 2, rows: 4, cells: grid(2, 4), canvas: "story" },

  // Print
  { id: "a4-six", name: "A4 page of six", group: msg("Print"), description: "Six photos on an A4 page at 300 dpi.", cols: 2, rows: 3, cells: grid(2, 3), canvas: "a4-portrait" },
  { id: "a4-contact", name: "A4 contact sheet", group: msg("Print"), description: "Twelve small photos on one A4 page.", cols: 3, rows: 4, cells: grid(3, 4), canvas: "a4-portrait" },
  { id: "print-pair", name: "6 × 4 pair", group: msg("Print"), description: "Two photos on one 6 × 4 inch print.", cols: 2, rows: 1, cells: grid(2, 1), canvas: "print-6x4" },
  { id: "print-four", name: "6 × 4 four-up", group: msg("Print"), description: "Four photos on one 6 × 4 inch print.", cols: 2, rows: 2, cells: grid(2, 2), canvas: "print-6x4" },
  {
    id: "postcard",
    name: "Postcard",
    group: msg("Print"),
    description: "A main photo with a column of three on a 6 × 4 inch card.",
    cols: 4,
    rows: 3,
    cells: [[0, 0, 3, 3], [3, 0, 1, 1], [3, 1, 1, 1], [3, 2, 1, 1]],
    canvas: "print-6x4",
  },
];

export const COLLAGE_TEMPLATE_BY_ID = new Map(COLLAGE_TEMPLATES.map((t) => [t.id, t]));
