import { boxFromDrag, snapStraight, type Pt } from "./geometry";
import { FIELD_SIZE, newId, NOTE_ICON, type EditObject, type FieldSpec, type Family, type NoteObj, type TextObj } from "./model";
import type { ToolId } from "./modes";

/** Current pen settings for new objects (the style bar edits these). */
export type ToolStyle = {
  ink: string;
  width: number;
  fill: "none" | "white" | "colour";
  opacity: number;
  highlight: string;
  text: string;
  textSize: number;
  family: Family;
};

export const DEFAULT_STYLE: ToolStyle = { ink: "#d92d20", width: 2, fill: "none", opacity: 1, highlight: "#ffd400", text: "#111111", textSize: 14, family: "sans" };

/** Fill colour for shapes from the style's fill choice. */
export function fillOf(style: ToolStyle): string | null {
  return style.fill === "none" ? null : style.fill === "white" ? "#ffffff" : style.ink;
}

/** Smallest drag (points) that makes a shape; shorter drags are taken as slips. */
export const MIN_DRAG = 3;

/**
 * The object a drag from `a` to `b` (visual points) makes with a drag tool,
 * or null when the drag is too small or the tool doesn't drag.
 */
export function dragObject(tool: ToolId, page: number, a: Pt, b: Pt, style: ToolStyle, field?: FieldSpec): EditObject | null {
  const box = boxFromDrag(a, b);
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const base = { id: newId(), page, opacity: style.opacity };
  switch (tool) {
    case "rect":
    case "ellipse":
      if (box.w < MIN_DRAG || box.h < MIN_DRAG) return null;
      return { ...base, type: tool, ...box, stroke: style.ink, fill: fillOf(style), strokeWidth: style.width };
    case "whiteout":
      if (box.w < MIN_DRAG || box.h < MIN_DRAG) return null;
      return { ...base, opacity: 1, type: "whiteout", ...box, fill: "#ffffff" };
    case "highlight":
      if (box.w < MIN_DRAG || box.h < MIN_DRAG) return null;
      return { ...base, opacity: 0.45, type: "highlight", ...box, color: style.highlight };
    case "redact":
      if (box.w < MIN_DRAG || box.h < MIN_DRAG) return null;
      return { ...base, opacity: 1, type: "redact", ...box };
    case "field": {
      if (!field) return null;
      if (box.w < 8 || box.h < 8) return null;
      return { ...base, opacity: 1, type: "field", ...box, spec: field };
    }
    case "line":
    case "arrow":
      if (len < MIN_DRAG) return null;
      return { ...base, type: tool, a, b, stroke: style.ink, strokeWidth: style.width };
    case "underline":
    case "strikeout":
      if (len < MIN_DRAG) return null;
      return { ...base, type: tool, a, b: snapStraight(a, b), stroke: style.ink, strokeWidth: Math.max(0.75, style.width * 0.6) };
    default:
      return null;
  }
}

/**
 * A default-size object centred on `c` for "Add in the middle" (and for
 * screen-reader users, who can't drag on the page). Null for tools that need
 * a finger path (draw, pen, eraser) or a picked image.
 */
export function defaultObject(tool: ToolId, page: number, c: Pt, style: ToolStyle, field?: FieldSpec): EditObject | null {
  const around = (w: number, h: number) => [{ x: c.x - w / 2, y: c.y - h / 2 }, { x: c.x + w / 2, y: c.y + h / 2 }] as const;
  switch (tool) {
    case "rect":
    case "ellipse":
      return dragObject(tool, page, ...around(120, tool === "ellipse" ? 120 : 70), style);
    case "whiteout":
    case "redact":
      return dragObject(tool, page, ...around(140, 24), style);
    case "highlight":
      return dragObject(tool, page, ...around(160, 16), style);
    case "line":
    case "arrow":
    case "underline":
    case "strikeout":
      return dragObject(tool, page, { x: c.x - 70, y: c.y }, { x: c.x + 70, y: c.y }, style);
    case "polygon":
      return { id: newId(), page, opacity: style.opacity, type: "polygon", points: [{ x: c.x, y: c.y - 50 }, { x: c.x + 55, y: c.y + 40 }, { x: c.x - 55, y: c.y + 40 }], stroke: style.ink, fill: fillOf(style), strokeWidth: style.width };
    case "field": {
      if (!field) return null;
      const s = FIELD_SIZE[field.type];
      return dragObject("field", page, ...around(s.w, s.h), style, field);
    }
    default:
      return null;
  }
}

export function newText(page: number, at: Pt, style: ToolStyle): TextObj {
  return { id: newId(), page, opacity: 1, type: "text", x: at.x, y: at.y, w: 0, h: 0, text: "", family: style.family, bold: false, italic: false, size: style.textSize, color: style.text, align: "left" };
}

export function newNote(kind: NoteObj["kind"], page: number, at: Pt, author: string, now = new Date()): NoteObj {
  return { id: newId(), page, opacity: 1, type: "note", kind, x: at.x - NOTE_ICON / 2, y: at.y - NOTE_ICON / 2, contents: "", author, color: "#ffd400", createdAt: now.toISOString() };
}
