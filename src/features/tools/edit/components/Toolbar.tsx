"use client";

import { useRef, useState } from "react";
import {
  Circle,
  Eraser,
  Highlighter,
  ImagePlus,
  MessageSquare,
  Minus,
  MousePointer2,
  MoveUpRight,
  Paintbrush,
  Pentagon,
  PenLine,
  PenTool,
  Redo2,
  Square,
  StickyNote,
  Strikethrough,
  Type,
  Underline,
  Undo2,
  type LucideIcon,
} from "lucide-react";

import type { ToolId } from "../modes";

export const TOOL_META: Record<ToolId, { label: string; hint: string; icon: LucideIcon; group: number }> = {
  select: { label: "Select", hint: "Select, move and resize (V)", icon: MousePointer2, group: 0 },
  text: { label: "Text", hint: "Click to add text; double-click text to edit (T)", icon: Type, group: 1 },
  image: { label: "Image", hint: "Click on the page to place a PNG or JPG image (I)", icon: ImagePlus, group: 1 },
  rect: { label: "Rectangle", hint: "Drag to draw a rectangle (R)", icon: Square, group: 2 },
  ellipse: { label: "Ellipse", hint: "Drag to draw an ellipse or circle — hold Shift while resizing for a circle (O)", icon: Circle, group: 2 },
  line: { label: "Line", hint: "Drag to draw a straight line (L)", icon: Minus, group: 2 },
  arrow: { label: "Arrow", hint: "Drag from the tail to the tip (A)", icon: MoveUpRight, group: 2 },
  polygon: { label: "Polygon", hint: "Click points; double-click or Enter to close (G)", icon: Pentagon, group: 2 },
  draw: { label: "Draw", hint: "Freehand drawing (D)", icon: PenLine, group: 3 },
  pen: { label: "Pen", hint: "Smoothed freehand pen (P)", icon: PenTool, group: 3 },
  eraser: { label: "Eraser", hint: "Click an added object to remove it, or drag across strokes (E)", icon: Eraser, group: 3 },
  highlight: { label: "Highlight", hint: "Drag across text to highlight it (H)", icon: Highlighter, group: 4 },
  underline: { label: "Underline", hint: "Drag across text to underline it (U)", icon: Underline, group: 4 },
  strikeout: { label: "Strikethrough", hint: "Drag across text to strike it through (K)", icon: Strikethrough, group: 4 },
  whiteout: { label: "Whiteout", hint: "Drag to cover an area with an opaque box (W)", icon: Paintbrush, group: 5 },
  sticky: { label: "Sticky note", hint: "Click to place a sticky note (N)", icon: StickyNote, group: 6 },
  comment: { label: "Comment", hint: "Click to place a comment (C)", icon: MessageSquare, group: 6 },
};

export const TOOL_KEYS: Record<string, ToolId> = {
  v: "select",
  t: "text",
  i: "image",
  r: "rect",
  o: "ellipse",
  l: "line",
  a: "arrow",
  g: "polygon",
  d: "draw",
  p: "pen",
  e: "eraser",
  h: "highlight",
  u: "underline",
  k: "strikeout",
  w: "whiteout",
  n: "sticky",
  c: "comment",
};

const btn =
  "inline-flex items-center justify-center gap-1.5 h-8 min-w-8 px-2 rounded-md text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet aria-disabled:opacity-35 aria-disabled:cursor-not-allowed";

/** Single-letter shortcut of each tool, for `aria-keyshortcuts`. */
const KEY_OF = Object.fromEntries(Object.entries(TOOL_KEYS).map(([k, t]) => [t, k.toUpperCase()])) as Partial<Record<ToolId, string>>;

export function Toolbar({
  tools,
  tool,
  onTool,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
}: {
  tools: ToolId[];
  tool: ToolId;
  onTool: (t: ToolId) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // Few tools: show their names. All tools: icons with tooltips.
  const showLabels = tools.length <= 7;

  // WAI-ARIA toolbar: one Tab stop, arrow keys move along it. The stop is the
  // button that has focus, or the active tool while focus is elsewhere.
  // Undo / Redo use aria-disabled (not disabled) so they stay reachable and
  // focus isn't thrown to the top of the page when one becomes unavailable.
  const [roving, setRoving] = useState<string | null>(null);
  const tabStop = roving ?? tool;
  const stop = (key: string) => ({
    tabIndex: key === tabStop ? 0 : -1,
    onFocus: () => setRoving(key),
  });

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key) || e.altKey || e.ctrlKey || e.metaKey) return;
    const buttons = Array.from(ref.current?.querySelectorAll<HTMLButtonElement>("button") ?? []);
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    e.preventDefault();
    const next =
      e.key === "Home" ? 0 : e.key === "End" ? buttons.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + buttons.length) % buttons.length;
    buttons[next]?.focus();
  };

  return (
    <div
      ref={ref}
      role="toolbar"
      aria-label="Editing tools"
      onKeyDown={onKeyDown}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setRoving(null);
      }}
      className="flex flex-wrap items-center gap-1 p-1.5 bg-cream border-2 border-ink rounded-lg"
    >
      {tools.map((t, i) => {
        const m = TOOL_META[t];
        const Icon = m.icon;
        const active = t === tool;
        const sep = i > 0 && TOOL_META[tools[i - 1]].group !== m.group;
        return (
          <span key={t} className="contents">
            {sep && <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-paper" />}
            <button
              type="button"
              aria-pressed={active}
              aria-label={m.label}
              aria-keyshortcuts={KEY_OF[t]}
              title={m.hint}
              onClick={() => onTool(t)}
              {...stop(t)}
              className={`${btn} ${
                active
                  ? "bg-ink text-white shadow-chunky-sm"
                  : "text-ink-soft hover:text-ink hover:bg-paper"
              }`}
            >
              <Icon size={15} aria-hidden="true" />
              {showLabels && <span>{m.label}</span>}
            </button>
          </span>
        );
      })}
      <span className="flex-1" />
      <button
        type="button"
        aria-label="Undo"
        aria-keyshortcuts="Control+Z Meta+Z"
        title="Undo (Ctrl/⌘+Z)"
        aria-disabled={!canUndo}
        onClick={() => {
          if (canUndo) onUndo();
        }}
        {...stop("undo")}
        className={`${btn} text-ink-soft hover:bg-paper`}
      >
        <Undo2 size={15} aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label="Redo"
        aria-keyshortcuts="Control+Shift+Z Meta+Shift+Z"
        title="Redo (Ctrl/⌘+Shift+Z)"
        aria-disabled={!canRedo}
        onClick={() => {
          if (canRedo) onRedo();
        }}
        {...stop("redo")}
        className={`${btn} text-ink-soft hover:bg-paper`}
      >
        <Redo2 size={15} aria-hidden="true" />
      </button>
    </div>
  );
}
