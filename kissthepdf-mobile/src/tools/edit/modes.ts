/**
 * Which editor tools each tool screen shows. Matches the website's
 * edit/modes.ts for the 18 Edit & annotate ids; the extra presets reuse the
 * same editor for Redact PDF, signatures, initials and form fields.
 */

export type ToolId =
  | "select"
  | "text"
  | "image"
  | "rect"
  | "ellipse"
  | "line"
  | "arrow"
  | "polygon"
  | "draw"
  | "pen"
  | "eraser"
  | "highlight"
  | "underline"
  | "strikeout"
  | "whiteout"
  | "sticky"
  | "comment"
  | "redact"
  | "field"
  | "stamp";

/** Tools that create by dragging a box or a line on the page. */
export const DRAG_TOOLS: ReadonlySet<ToolId> = new Set(["rect", "ellipse", "line", "arrow", "highlight", "underline", "strikeout", "whiteout", "redact", "field"]);
/** Tools that create where you tap (also offered as "Add in the middle"). */
export const TAP_TOOLS: ReadonlySet<ToolId> = new Set(["text", "image", "sticky", "comment", "stamp", "field"]);
export const INK_TOOLS: ReadonlySet<ToolId> = new Set(["draw", "pen"]);

export const ALL_EDIT_TOOLS: ToolId[] = ["select", "text", "image", "rect", "ellipse", "line", "arrow", "polygon", "draw", "pen", "eraser", "highlight", "underline", "strikeout", "whiteout", "sticky", "comment"];

export type EditorMode = {
  tools: ToolId[];
  initial: ToolId;
  /** Show comments already in the PDF. */
  comments?: boolean;
  /** Output file name suffix. */
  suffix: string;
};

export type EditModeId =
  | "edit-pdf"
  | "add-text"
  | "add-image"
  | "add-shape"
  | "draw-on-pdf"
  | "pen-tool"
  | "eraser"
  | "highlight-pdf"
  | "underline-pdf"
  | "strikethrough-pdf"
  | "add-arrow"
  | "add-line"
  | "add-rectangle"
  | "add-circle"
  | "add-polygon"
  | "sticky-notes"
  | "pdf-comments"
  | "whiteout-pdf";

const focused = (tool: ToolId, suffix: string, extra: ToolId[] = []): EditorMode => ({ tools: ["select", tool, ...extra], initial: tool, suffix });

export const EDIT_MODES: Record<EditModeId, EditorMode> = {
  "edit-pdf": { tools: ALL_EDIT_TOOLS, initial: "select", comments: true, suffix: "edited" },
  "add-text": focused("text", "text"),
  "add-image": focused("image", "image"),
  "add-shape": { tools: ["select", "rect", "ellipse", "line", "arrow", "polygon"], initial: "rect", suffix: "shapes" },
  "draw-on-pdf": focused("draw", "drawing"),
  "pen-tool": focused("pen", "pen"),
  // The eraser removes things added in this session, so the page also offers the pens to draw something to erase.
  eraser: { tools: ["select", "eraser", "pen", "draw"], initial: "eraser", suffix: "edited" },
  "highlight-pdf": focused("highlight", "highlighted"),
  "underline-pdf": focused("underline", "underlined"),
  "strikethrough-pdf": focused("strikeout", "strikethrough"),
  "add-arrow": focused("arrow", "arrows"),
  "add-line": focused("line", "lines"),
  "add-rectangle": focused("rect", "rectangles"),
  "add-circle": focused("ellipse", "circles"),
  "add-polygon": focused("polygon", "polygons"),
  "sticky-notes": focused("sticky", "notes"),
  "pdf-comments": { tools: ["select", "comment"], initial: "comment", comments: true, suffix: "comments" },
  "whiteout-pdf": focused("whiteout", "whiteout"),
};

export const TOOL_LABEL: Record<ToolId, string> = {
  select: "Select",
  text: "Text",
  image: "Image",
  rect: "Rectangle",
  ellipse: "Circle",
  line: "Line",
  arrow: "Arrow",
  polygon: "Polygon",
  draw: "Draw",
  pen: "Pen",
  eraser: "Eraser",
  highlight: "Highlight",
  underline: "Underline",
  strikeout: "Strike",
  whiteout: "Whiteout",
  sticky: "Note",
  comment: "Comment",
  redact: "Redact",
  field: "Field",
  stamp: "Place",
};

/** One-line instruction shown over the page for the current tool. */
export const TOOL_HINT: Record<ToolId, string> = {
  select: "Tap to select. Drag to move; use the handles to resize or turn.",
  text: "Tap where the text should go.",
  image: "Pick an image, then tap where it should go.",
  rect: "Drag to draw a rectangle.",
  ellipse: "Drag to draw a circle or oval.",
  line: "Drag to draw a line.",
  arrow: "Drag to draw an arrow; it points where you lift your finger.",
  polygon: "Tap each corner, then tap Done (or the first corner).",
  draw: "Draw with your finger: straight segments.",
  pen: "Draw with your finger: smoothed strokes.",
  eraser: "Swipe over anything added here to remove it.",
  highlight: "Drag across the text to highlight it.",
  underline: "Drag along the bottom of the text.",
  strikeout: "Drag through the middle of the text.",
  whiteout: "Drag over what you want to cover.",
  sticky: "Tap where the note should go.",
  comment: "Tap where the comment should go.",
  redact: "Drag over everything that must disappear.",
  field: "Drag to draw the field, or tap to drop one.",
  stamp: "Tap where it should go. Tap other pages to place it there too.",
};
