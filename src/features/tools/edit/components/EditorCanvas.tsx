"use client";

import { useEffect, useId, useRef, useState } from "react";

import type { Announce } from "../../core/a11y";
import {
  cascadePoint,
  centredRect,
  clampGrowDelta,
  clampMoveDelta,
  focusAfterDelete,
  isEditableTarget,
  keyIntent,
  msgAdded,
  msgDeleted,
  msgMoved,
  msgResized,
  neighbourId,
  pageLabel,
  positionedName,
  readingOrder,
  visibleCenter,
  type Rect,
} from "../../core/keyboard";
import type { PageGeometry } from "../../core/PageViewer";
import { describeObject, typeName } from "../a11y";
import {
  FONT_CSS,
  LINE_HEIGHT,
  layoutText,
  newId,
  polylinesTouch,
  simplifyPoints,
  translateObject,
  type EditObject,
  type MeasureFn,
  type NoteObj,
  type Pt,
  type TextObj,
} from "../model";
import type { ToolId } from "../modes";
import { snapToText, strikeY, underlineY, type TextBox } from "../text-snap";
import { NOTE_PX, ObjectView, screenBounds, type ScreenRect } from "./ObjectView";
import { protoFor, type Protos } from "./protos";
import { capturePointer } from "../../core/pointer";
import { useT } from "@/i18n/client";

export interface HistoryApi {
  commit: (next: EditObject[], key?: string) => void;
  begin: () => void;
  preview: (next: EditObject[]) => void;
  end: () => void;
}

export interface ExistingMarker {
  rect: number[];
  label: string;
}

interface Props {
  g: PageGeometry;
  page: number;
  pageCount: number;
  /** Every object in the document (commits replace this list). */
  objects: EditObject[];
  tool: ToolId;
  protos: Protos;
  measure: MeasureFn;
  imageUrls: Record<string, string>;
  /** Text on this page in visual points (scale 1), for snapping markup. */
  textBoxes: TextBox[] | null;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  history: HistoryApi;
  /**
   * Image tool clicked on the page: open the picker and place at `at`.
   * `centred` (keyboard placement): `at` is where the image's centre goes.
   */
  onPlaceImage: (at: Pt, pageWidthPt: number, centred?: boolean) => void;
  /** Delete pressed on a focused object. */
  onDelete: (id: string) => void;
  /** Speaks through the editor's live region. */
  announce: Announce;
  /** Move keyboard focus to this object (e.g. an image placed from the keyboard). */
  focusObjectId?: string | null;
  /** A note was just created: focus its text. */
  focusNoteId: string | null;
  onNoteCreated: (id: string) => void;
  onNoteChange: (id: string, patch: Partial<NoteObj>) => void;
  markers?: ExistingMarker[];
}

type HandleId = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w" | "a" | "b";

type Gesture =
  | { kind: "box"; start: Pt; cur: Pt }
  | { kind: "ink"; pts: Pt[] }
  | { kind: "move"; id: string; start: Pt; orig: EditObject; base: EditObject[]; moved: boolean }
  | { kind: "resize"; id: string; handle: HandleId; start: Pt; orig: EditObject; rect: ScreenRect; base: EditObject[] }
  | { kind: "erase"; path: Pt[]; base: EditObject[]; removed: Set<string> };

const BOX_TOOLS: ToolId[] = ["rect", "ellipse", "whiteout", "line", "arrow", "highlight", "underline", "strikeout"];
const INK_TOOLS: ToolId[] = ["draw", "pen"];

function handlesFor(o: EditObject): HandleId[] {
  switch (o.type) {
    case "line":
    case "arrow":
      return ["a", "b"];
    case "text":
      return ["nw", "ne", "se", "sw"];
    case "image":
    case "rect":
    case "ellipse":
    case "whiteout":
    case "stamp":
    case "polygon":
    case "ink":
      return ["nw", "n", "ne", "e", "se", "s", "sw", "w"];
    default:
      return [];
  }
}

function handlePos(h: HandleId, r: ScreenRect, o: EditObject, g: PageGeometry): Pt {
  if (o.type === "line" || o.type === "arrow") {
    const p = h === "a" ? o.a : o.b;
    return g.toScreen(p.x, p.y);
  }
  const x = h.includes("w") ? r.x : h.includes("e") ? r.x + r.w : r.x + r.w / 2;
  const y = h.includes("n") ? r.y : h.includes("s") ? r.y + r.h : r.y + r.h / 2;
  return { x, y };
}

const HANDLE_CURSOR: Record<HandleId, string> = {
  nw: "nwse-resize",
  se: "nwse-resize",
  ne: "nesw-resize",
  sw: "nesw-resize",
  n: "ns-resize",
  s: "ns-resize",
  e: "ew-resize",
  w: "ew-resize",
  a: "move",
  b: "move",
};

/** Screen rect of a raw point set (no stroke padding). */
function pointsRect(list: Pt[]): ScreenRect {
  const xs = list.map((p) => p.x);
  const ys = list.map((p) => p.y);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}

/** Size in points of a shape placed with a single click or from the keyboard. */
const defaultBox = (kind: ToolId) => (kind === "whiteout" ? { w: 120, h: 24 } : { w: 120, h: 80 });
const DEFAULT_LINE = 100;
/** Sweep in points used to mark up text from the keyboard. */
const KEY_MARKUP = { w: 160, h: 14 };

/** Marks a pending "focus the page itself" request. */
const ROOT = "#page";
/** Widgets that use the arrow keys themselves when focus is inside them. */
const ARROW_OWNERS = "[role='toolbar'], [role='slider'], [role='tablist'], [role='radiogroup'], [role='listbox'], [role='menu']";

const findProxy = (root: HTMLElement | null, id: string) => root?.querySelector<HTMLElement>(`[data-okey="${id}"]`) ?? null;

export function EditorCanvas(props: Props) {
  const { g, page, objects, tool, protos, measure, imageUrls, textBoxes, selectedId, onSelect, history, announce, focusObjectId } = props;
  const t = useT();
  const s = g.scale;
  const hintId = useId();
  const overlayRef = useRef<HTMLDivElement>(null);
  /** Object id (or ROOT) to focus once it is on screen — set by keyboard actions only. */
  const pendingFocus = useRef<string | null>(null);
  const gesture = useRef<Gesture | null>(null);
  const [draft, setDraft] = useState<EditObject | null>(null);
  const [dragRect, setDragRect] = useState<ScreenRect | null>(null);
  const [erasePath, setErasePath] = useState<Pt[] | null>(null);
  const [poly, setPoly] = useState<Pt[]>([]); // screen points of a polygon being drawn
  const [hover, setHover] = useState<Pt | null>(null);
  const [editing, setEditing] = useState<{ obj: TextObj; isNew: boolean } | null>(null);

  const pageObjects = objects.filter((o) => o.page === page);
  const selected = pageObjects.find((o) => o.id === selectedId) ?? null;

  const local = (e: { clientX: number; clientY: number }): Pt => {
    const r = overlayRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const toPdf = (p: Pt) => g.toPdf(p.x, p.y);
  const replace = (list: EditObject[], next: EditObject) => list.map((o) => (o.id === next.id ? next : o));
  const pdfDelta = (dx: number, dy: number) => {
    const a = g.toPdf(0, 0);
    const b = g.toPdf(dx, dy);
    return { x: b.x - a.x, y: b.y - a.y };
  };
  /** `orig` moved by (dx, dy) screen px inside `base` — dragging and arrow keys both go through here. */
  const moved = (base: EditObject[], orig: EditObject, dx: number, dy: number) => {
    const d = pdfDelta(dx, dy);
    return replace(base, translateObject(orig, d.x, d.y));
  };
  const pagePx = { width: g.width, height: g.height };
  const asRect = (r: ScreenRect): Rect => ({ x: r.x, y: r.y, width: r.w, height: r.h });

  // Tab order: reading order (top to bottom, left to right), not creation order.
  const order = readingOrder(
    pageObjects.map((o) => {
      const r = screenBounds(o, g, measure);
      return { id: o.id, x: r.x / s, y: r.y / s };
    })
  );

  // ---------------------------------------------------------------- creation

  const add = (o: EditObject, select = true, viaKey = false) => {
    history.commit([...objects, o]);
    if (select) onSelect(o.id);
    if (viaKey) pendingFocus.current = o.id;
    announce(msgAdded(typeName(o, t), page + 1, t));
  };

  function boxFromRect(r: ScreenRect) {
    return { at: toPdf({ x: r.x, y: r.y }), w: r.w / s, h: r.h / s };
  }

  function normRect(a: Pt, b: Pt): ScreenRect {
    return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y) };
  }

  function makeBoxDraft(kind: ToolId, a: Pt, b: Pt, final: boolean): EditObject | null {
    const id = newId();
    const clickOnly = Math.abs(b.x - a.x) < 4 && Math.abs(b.y - a.y) < 4;
    if (kind === "line" || kind === "arrow") {
      let end = b;
      if (clickOnly) {
        if (!final) return null;
        end = { x: a.x + DEFAULT_LINE * s, y: a.y };
      }
      return { ...protoFor(protos, kind), id, page, type: kind, a: toPdf(a), b: toPdf(end) } as EditObject;
    }
    let r = normRect(a, b);
    if (clickOnly) {
      if (!final) return null;
      const size = defaultBox(kind);
      r = { x: a.x, y: a.y, w: size.w * s, h: size.h * s };
    }
    if (kind === "rect" || kind === "ellipse" || kind === "whiteout") {
      return { ...protoFor(protos, kind), id, page, type: kind, ...boxFromRect(r) } as EditObject;
    }
    return null;
  }

  function makeMarkup(kind: "highlight" | "underline" | "strikeout", a: Pt, b: Pt): EditObject | null {
    const lines = textBoxes ? snapToText(textBoxes, { x: a.x / s, y: a.y / s }, { x: b.x / s, y: b.y / s }) : [];
    const id = newId();
    const proto = protoFor(protos, kind);
    const tiny = Math.abs(b.x - a.x) < 4 && Math.abs(b.y - a.y) < 4;
    if (kind === "highlight") {
      const rects = lines.length
        ? lines.map((l) => ({ at: toPdf({ x: l.x * s, y: l.y * s }), w: l.w, h: l.h }))
        : tiny
          ? []
          : [boxFromRect(normRect(a, b))];
      return rects.length ? ({ ...proto, id, page, type: kind, rects } as EditObject) : null;
    }
    let thickness = 1.5;
    let segments: { a: Pt; b: Pt }[] = [];
    if (lines.length) {
      segments = lines.map((l) => {
        const y = (kind === "underline" ? underlineY(l) : strikeY(l)) * s;
        return { a: toPdf({ x: l.x * s, y }), b: toPdf({ x: (l.x + l.w) * s, y }) };
      });
      thickness = Math.max(0.75, Math.round(Math.max(...lines.map((l) => l.fontSize)) * 0.07 * 10) / 10);
    } else if (!tiny) {
      const r = normRect(a, b);
      const y = kind === "underline" ? r.y + r.h : r.y + r.h / 2;
      segments = [{ a: toPdf({ x: r.x, y }), b: toPdf({ x: r.x + r.w, y }) }];
    }
    return segments.length ? ({ ...proto, id, page, type: kind, segments, thickness } as EditObject) : null;
  }

  function finishPolygon(points: Pt[], viaKey = false) {
    // Double-click adds duplicate points; drop near-duplicates.
    const clean = points.filter((p, i) => i === 0 || Math.hypot(p.x - points[i - 1].x, p.y - points[i - 1].y) > 3);
    setPoly([]);
    setHover(null);
    if (clean.length < 3) return;
    add({ ...protoFor(protos, "polygon"), id: newId(), page, type: "polygon", points: clean.map(toPdf) } as EditObject, true, viaKey);
  }

  /** A new sticky note / comment with its icon's top-left at screen point `p`. */
  function addNote(kind: "sticky" | "comment", p: Pt) {
    const note = {
      ...protoFor(protos, kind),
      id: newId(),
      page,
      type: "note",
      kind,
      at: toPdf(p),
      contents: "",
      createdAt: new Date().toISOString(),
    } as NoteObj;
    add(note);
    props.onNoteCreated(note.id); // focuses the note's text
  }

  /** A new, empty text box being typed into, with its first line centred on screen y `p.y`. */
  function newTextAt(p: Pt) {
    const proto = protoFor(protos, "text") as Partial<TextObj>;
    const size = proto.size ?? 16;
    const obj = {
      ...proto,
      id: newId(),
      page,
      type: "text",
      text: "",
      // Put the caret's line roughly centred on the point.
      at: toPdf({ x: p.x, y: p.y - size * LINE_HEIGHT * s * 0.5 }),
    } as TextObj;
    startEditing(obj, true);
  }

  // ---------------------------------------------------------------- text editing

  function startEditing(obj: TextObj, isNew: boolean) {
    setEditing({ obj, isNew });
    onSelect(isNew ? null : obj.id);
  }

  /** `viaKey`: typing was ended with Escape / Ctrl+Enter, so focus goes back to the object. */
  function finishEditing(viaKey: boolean) {
    if (!editing) return;
    const { obj, isNew } = editing;
    setEditing(null);
    const empty = !obj.text.trim();
    if (isNew) {
      if (!empty) add(obj, true, viaKey);
      else if (viaKey) pendingFocus.current = ROOT;
      return;
    }
    if (empty) {
      history.commit(objects.filter((o) => o.id !== obj.id));
      onSelect(null);
      announce(msgDeleted(typeName(obj, t), t));
      if (viaKey) pendingFocus.current = ROOT;
      return;
    }
    const prev = objects.find((o) => o.id === obj.id);
    if (prev && prev.type === "text" && prev.text !== obj.text) history.commit(replace(objects, obj));
    onSelect(obj.id);
    if (viaKey) pendingFocus.current = obj.id;
  }

  // ---------------------------------------------------------------- pointer

  function hitObjectId(e: React.PointerEvent): string | null {
    const el = (e.target as Element).closest?.("[data-oid]");
    return el ? el.getAttribute("data-oid") : null;
  }

  function topTextAt(p: Pt): TextObj | null {
    for (let i = pageObjects.length - 1; i >= 0; i--) {
      const o = pageObjects[i];
      if (o.type !== "text") continue;
      const r = screenBounds(o, g, measure);
      if (p.x >= r.x - 2 && p.x <= r.x + r.w + 2 && p.y >= r.y - 2 && p.y <= r.y + r.h + 2) return o;
    }
    return null;
  }

  function eraseAlong(gs: Extract<Gesture, { kind: "erase" }>, from: Pt, to: Pt) {
    const tolPx = 6;
    const a = toPdf(from);
    const b = toPdf(to);
    let changed = false;
    for (const o of gs.base) {
      if (o.page !== page || o.type !== "ink" || gs.removed.has(o.id)) continue;
      if (polylinesTouch(o.points, [a, b], o.strokeWidth / 2 + tolPx / s)) {
        gs.removed.add(o.id);
        changed = true;
      }
    }
    if (changed) history.preview(gs.base.filter((o) => !gs.removed.has(o.id)));
  }

  /** The rectangle a resize scales from (no stroke padding); null when the object can't be resized. */
  function resizeRect(o: EditObject): ScreenRect | null {
    switch (o.type) {
      case "polygon":
      case "ink":
        return pointsRect(o.points.map((q) => g.toScreen(q.x, q.y)));
      case "highlight": {
        if (o.rects.length !== 1) return null;
        const p = g.toScreen(o.rects[0].at.x, o.rects[0].at.y);
        return { x: p.x, y: p.y, w: o.rects[0].w * s, h: o.rects[0].h * s };
      }
      case "underline":
      case "strikeout":
        if (o.segments.length !== 1) return null;
        return pointsRect([g.toScreen(o.segments[0].a.x, o.segments[0].a.y), g.toScreen(o.segments[0].b.x, o.segments[0].b.y)]);
      case "note":
        return null;
      default:
        return screenBounds(o, g, measure);
    }
  }

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || (e.pointerType === "mouse" && e.button !== 0)) return;
    if (editing) return; // the textarea's blur finishes editing first
    pendingFocus.current = null;
    const p = local(e);
    const handleEl = (e.target as Element).closest?.("[data-handle]");

    // Handles work with any tool.
    if (handleEl && selected) {
      e.preventDefault();
      capturePointer(overlayRef.current, e.pointerId);
      const handle = handleEl.getAttribute("data-handle") as HandleId;
      const rect = resizeRect(selected) ?? screenBounds(selected, g, measure);
      history.begin();
      gesture.current = { kind: "resize", id: selected.id, handle, start: p, orig: selected, rect, base: objects };
      return;
    }

    if (tool === "select") {
      const id = hitObjectId(e);
      if (!id) {
        onSelect(null);
        return;
      }
      const orig = objects.find((o) => o.id === id);
      if (!orig) return;
      e.preventDefault();
      capturePointer(overlayRef.current, e.pointerId);
      onSelect(id);
      history.begin();
      gesture.current = { kind: "move", id, start: p, orig, base: objects, moved: false };
      return;
    }

    if (tool === "eraser") {
      e.preventDefault();
      capturePointer(overlayRef.current, e.pointerId);
      const id = hitObjectId(e);
      const gs: Extract<Gesture, { kind: "erase" }> = { kind: "erase", path: [p], base: objects, removed: new Set() };
      history.begin();
      if (id) {
        gs.removed.add(id);
        history.preview(objects.filter((o) => o.id !== id));
      }
      eraseAlong(gs, p, p);
      gesture.current = gs;
      setErasePath([p]);
      onSelect(null);
      return;
    }

    if (tool === "text") {
      e.preventDefault();
      const existing = topTextAt(p);
      if (existing) {
        startEditing(existing, false);
        return;
      }
      newTextAt(p);
      return;
    }

    if (tool === "image") {
      props.onPlaceImage(toPdf(p), g.width / s);
      return;
    }

    if (tool === "sticky" || tool === "comment") {
      e.preventDefault();
      addNote(tool, { x: p.x - NOTE_PX / 2, y: p.y - NOTE_PX / 2 });
      return;
    }

    if (tool === "polygon") {
      e.preventDefault();
      if (poly.length >= 3 && Math.hypot(p.x - poly[0].x, p.y - poly[0].y) < 10) {
        finishPolygon(poly);
        return;
      }
      setPoly([...poly, p]);
      onSelect(null);
      return;
    }

    if (INK_TOOLS.includes(tool)) {
      e.preventDefault();
      capturePointer(overlayRef.current, e.pointerId);
      gesture.current = { kind: "ink", pts: [p] };
      onSelect(null);
      setDraft({
        ...protoFor(protos, "ink"),
        id: "draft",
        page,
        type: "ink",
        smooth: tool === "pen",
        points: [toPdf(p)],
      } as EditObject);
      return;
    }

    if (BOX_TOOLS.includes(tool)) {
      e.preventDefault();
      capturePointer(overlayRef.current, e.pointerId);
      gesture.current = { kind: "box", start: p, cur: p };
      onSelect(null);
    }
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary) return;
    const p = local(e);
    const gs = gesture.current;
    if (!gs) {
      if (tool === "polygon" && poly.length) setHover(p);
      return;
    }
    switch (gs.kind) {
      case "box": {
        gs.cur = p;
        if (tool === "highlight" || tool === "underline" || tool === "strikeout") {
          setDragRect(normRect(gs.start, p));
          setDraft(makeMarkup(tool, gs.start, p));
        } else setDraft(makeBoxDraft(tool, gs.start, p, false));
        break;
      }
      case "ink": {
        const native = e.nativeEvent as PointerEvent;
        const evs = typeof native.getCoalescedEvents === "function" ? native.getCoalescedEvents() : [];
        const pts = evs.length ? evs.map((ev) => local(ev)) : [p];
        gs.pts.push(...pts);
        setDraft((d) => (d && d.type === "ink" ? { ...d, points: [...d.points, ...pts.map(toPdf)] } : d));
        break;
      }
      case "move": {
        const dx = p.x - gs.start.x;
        const dy = p.y - gs.start.y;
        if (!gs.moved && Math.hypot(dx, dy) < 2) return;
        gs.moved = true;
        history.preview(moved(gs.base, gs.orig, dx, dy));
        break;
      }
      case "resize": {
        history.preview(replace(gs.base, resized(gs, p, e.shiftKey)));
        break;
      }
      case "erase": {
        const last = gs.path[gs.path.length - 1];
        gs.path.push(p);
        eraseAlong(gs, last, p);
        setErasePath([...gs.path]);
        break;
      }
    }
  }

  function onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary) return;
    const gs = gesture.current;
    gesture.current = null;
    if (!gs) return;
    const p = local(e);
    switch (gs.kind) {
      case "box": {
        setDraft(null);
        setDragRect(null);
        const o =
          tool === "highlight" || tool === "underline" || tool === "strikeout"
            ? makeMarkup(tool, gs.start, e.type === "pointercancel" ? gs.cur : p)
            : makeBoxDraft(tool, gs.start, e.type === "pointercancel" ? gs.cur : p, true);
        if (o) add(o);
        break;
      }
      case "ink": {
        setDraft(null);
        const minPx = tool === "pen" ? 2.5 : 0.75;
        const pts = simplifyPoints(gs.pts, minPx).map(toPdf);
        if (pts.length) {
          add(
            {
              ...protoFor(protos, "ink"),
              id: newId(),
              page,
              type: "ink",
              smooth: tool === "pen",
              points: pts,
            } as EditObject,
            false
          );
        }
        break;
      }
      case "move":
      case "resize":
        history.end();
        break;
      case "erase":
        history.end();
        setErasePath(null);
        break;
    }
  }

  function resized(gs: Extract<Gesture, { kind: "resize" }>, p: Pt, shift: boolean): EditObject {
    const o = gs.orig;
    if (o.type === "line" || o.type === "arrow") {
      return gs.handle === "a" ? { ...o, a: toPdf(p) } : { ...o, b: toPdf(p) };
    }
    const r = gs.rect;
    const h = gs.handle;
    const dx = p.x - gs.start.x;
    const dy = p.y - gs.start.y;
    let x = r.x;
    let y = r.y;
    let w = r.w;
    let hh = r.h;
    const min = 4;
    if (h.includes("w")) w = Math.max(min, r.w - dx);
    if (h.includes("e")) w = Math.max(min, r.w + dx);
    if (h.includes("n")) hh = Math.max(min, r.h - dy);
    if (h.includes("s")) hh = Math.max(min, r.h + dy);
    const corner = h.length === 2;
    const lock = o.type === "text" || (corner && ((o.type === "image" && o.lockAspect) || shift));
    if (lock && r.w > 0 && r.h > 0) {
      const ratio = r.w / r.h;
      if (w / r.w > hh / r.h) hh = w / ratio;
      else w = hh * ratio;
    }
    if (h.includes("w")) x = r.x + r.w - w;
    if (h.includes("n")) y = r.y + r.h - hh;

    switch (o.type) {
      case "text": {
        const size = Math.min(400, Math.max(4, Math.round(o.size * (hh / r.h) * 10) / 10));
        return { ...o, size, at: toPdf({ x, y }) };
      }
      case "image":
      case "rect":
      case "ellipse":
      case "whiteout":
      case "stamp":
        return { ...o, at: toPdf({ x, y }), w: w / s, h: hh / s };
      case "polygon":
      case "ink": {
        const fx = r.w > 0.5 ? w / r.w : 1;
        const fy = r.h > 0.5 ? hh / r.h : 1;
        const nx = r.w > 0.5 ? x : r.x + (w - r.w) / 2;
        const ny = r.h > 0.5 ? y : r.y + (hh - r.h) / 2;
        return {
          ...o,
          points: o.points.map((q) => {
            const sp = g.toScreen(q.x, q.y);
            return toPdf({ x: nx + (sp.x - r.x) * fx, y: ny + (sp.y - r.y) * fy });
          }),
        };
      }
      // Markup has no drag handles; a single box / line can be resized from the keyboard.
      case "highlight":
        return o.rects.length === 1 ? { ...o, rects: [{ at: toPdf({ x, y }), w: w / s, h: hh / s }] } : o;
      case "underline":
      case "strikeout":
        return o.segments.length === 1 ? { ...o, segments: [{ a: toPdf({ x, y: r.y }), b: toPdf({ x: x + w, y: r.y }) }] } : o;
      default:
        return o;
    }
  }

  function onDoubleClick(e: React.MouseEvent<HTMLDivElement>) {
    const p = local(e);
    if (tool === "polygon") {
      finishPolygon(poly);
      return;
    }
    if (tool === "select") {
      const hit = topTextAt(p);
      if (hit) startEditing(hit, false);
    }
  }

  // ---------------------------------------------------------------- keys

  /** Arrow keys: the same translation as a drag, in whole points, kept on the page. */
  function keyMove(o: EditObject, dxPt: number, dyPt: number) {
    const b = screenBounds(o, g, measure);
    const d = clampMoveDelta(asRect(b), pagePx, dxPt * s, dyPt * s);
    if (d.x || d.y) history.commit(moved(objects, o, d.x, d.y), `nudge:${o.id}`);
    announce(msgMoved((b.x + d.x) / s, (b.y + d.y) / s, t), { settle: true });
  }

  /**
   * Alt+Arrow: what dragging a handle does (`resized`), driven from the
   * bottom-right — the top-left corner stays put. Lines and arrows move
   * their end point.
   */
  function keyResize(o: EditObject, dwPt: number, dhPt: number) {
    const rect = resizeRect(o);
    if (!rect) {
      announce(t("{name} can't be resized", { name: typeName(o, t) }));
      return;
    }
    const grab = (handle: HandleId, start: Pt) => ({ kind: "resize" as const, id: o.id, handle, start, orig: o, rect, base: objects });
    let next: EditObject;
    if (o.type === "line" || o.type === "arrow") {
      const end = g.toScreen(o.b.x, o.b.y);
      const d = clampMoveDelta({ x: end.x, y: end.y, width: 0, height: 0 }, pagePx, dwPt * s, dhPt * s);
      if (!d.x && !d.y) return;
      next = resized(grab("b", end), { x: end.x + d.x, y: end.y + d.y }, false);
    } else {
      const c = clampGrowDelta(asRect(rect), pagePx, dwPt * s, dhPt * s, 4);
      let dx = c.dw;
      let dy = o.type === "underline" || o.type === "strikeout" ? 0 : c.dh;
      let handle: HandleId = dx ? "e" : "s";
      const locked = o.type === "text" || (o.type === "image" && o.lockAspect);
      if (locked && rect.w > 0 && rect.h > 0) {
        // Proportional: one arrow drives both sides (text scales by its height).
        const ratio = rect.w / rect.h;
        if (o.type === "text") {
          dy = dx || dy;
          dx = dy * ratio;
        } else if (dx) dy = dx / ratio;
        else dx = dy * ratio;
        const k = Math.min(
          1,
          dx > 0 ? Math.max(0, g.width - rect.x - rect.w) / dx : 1,
          dy > 0 ? Math.max(0, g.height - rect.y - rect.h) / dy : 1
        );
        dx *= k;
        dy *= k;
        handle = "se";
      } else if (!handlesFor(o).includes(handle)) {
        handle = "se";
      }
      if (!dx && !dy) {
        announce(msgResized(rect.w / s, rect.h / s, t), { settle: true });
        return;
      }
      const start = { x: rect.x + rect.w, y: rect.y + rect.h };
      next = resized(grab(handle, start), { x: start.x + dx, y: start.y + dy }, false);
    }
    history.commit(replace(objects, next), `resize:${o.id}`);
    const nb = resizeRect(next) ?? screenBounds(next, g, measure);
    announce(msgResized(nb.w / s, nb.h / s, t), { settle: true });
  }

  /** Enter on the page: add the current tool's object at the centre of what's visible. */
  function placeFromKeyboard() {
    const root = overlayRef.current;
    if (!root || editing) return;
    const clips: Rect[] = [{ x: 0, y: 0, width: window.innerWidth, height: window.innerHeight }];
    const scroller = root.closest("[data-page-scroller]");
    if (scroller) clips.push(scroller.getBoundingClientRect());
    // The middle of what's on screen — stepped aside if an object already sits exactly there.
    const c = cascadePoint(
      visibleCenter(root.getBoundingClientRect(), clips),
      pageObjects.map((o) => {
        const r = screenBounds(o, g, measure);
        return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
      }),
      pagePx,
      12 * s,
      2 * s
    );
    const boxAt = (wPt: number, hPt: number) => centredRect(c, { width: wPt * s, height: hPt * s }, pagePx);
    let made: EditObject | null = null;
    switch (tool) {
      case "select":
        announce(t("Select tool. Press Tab to reach the objects on this page, or choose a tool to add one."));
        return;
      case "eraser":
        announce(t("To remove an object, press Tab to reach it, then Delete."));
        return;
      case "draw":
      case "pen":
        announce(t("Freehand drawing needs a mouse, finger or pen. The line and shape tools work from the keyboard."));
        return;
      case "text":
        newTextAt({ x: Math.max(0, c.x - 60 * s), y: c.y });
        return;
      case "image":
        props.onPlaceImage(toPdf(c), g.width / s, true);
        return;
      case "sticky":
      case "comment": {
        const r = centredRect(c, { width: NOTE_PX, height: NOTE_PX }, pagePx);
        addNote(tool, { x: r.x, y: r.y });
        return;
      }
      case "polygon": {
        // A regular pentagon; its corners can't be placed one by one without a pointer.
        const r = boxAt(100, 100);
        const centre = { x: r.x + r.width / 2, y: r.y + r.height / 2 };
        const radius = Math.min(r.width, r.height) / 2;
        const points = Array.from({ length: 5 }, (_, i) => {
          const angle = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
          return { x: centre.x + radius * Math.cos(angle), y: centre.y + radius * Math.sin(angle) };
        });
        finishPolygon(points, true);
        return;
      }
      case "line":
      case "arrow": {
        const r = boxAt(DEFAULT_LINE, 0);
        const a = { x: r.x, y: c.y };
        made = makeBoxDraft(tool, a, a, true);
        break;
      }
      case "rect":
      case "ellipse":
      case "whiteout": {
        const size = defaultBox(tool);
        const r = boxAt(size.w, size.h);
        const a = { x: r.x, y: r.y };
        made = makeBoxDraft(tool, a, a, true);
        break;
      }
      case "highlight":
      case "underline":
      case "strikeout": {
        // Sweep across the middle like a drag would: it snaps to a line of
        // text there, or falls back to a plain box / line where there is none.
        const r = boxAt(KEY_MARKUP.w, KEY_MARKUP.h);
        const a = { x: r.x, y: c.y };
        const b = { x: r.x + r.width, y: c.y };
        const onText = !!textBoxes && snapToText(textBoxes, { x: a.x / s, y: a.y / s }, { x: b.x / s, y: b.y / s }).length > 0;
        made = onText ? makeMarkup(tool, a, b) : makeMarkup(tool, { x: r.x, y: r.y }, { x: r.x + r.width, y: r.y + r.height });
        break;
      }
    }
    if (made) add(made, true, true);
  }

  /** Enter / Space on a focused object. */
  function activateObject(o: EditObject) {
    if (editing) return;
    if (o.type === "text") startEditing(o, false);
    else if (o.type === "note") overlayRef.current?.querySelector<HTMLTextAreaElement>("[data-note-text]")?.focus();
  }

  function handleKey(e: KeyboardEvent) {
    if (isEditableTarget(e.target)) return;
    const root = overlayRef.current;
    const el = e.target instanceof Element ? e.target : null;
    const inCanvas = !!root && !!el && root.contains(el);
    pendingFocus.current = null;

    if (poly.length) {
      if (e.key === "Enter") {
        e.preventDefault();
        finishPolygon(poly, inCanvas);
      } else if (e.key === "Escape") {
        e.preventDefault();
        setPoly([]);
        setHover(null);
      } else if (e.key === "Backspace" || e.key === "Delete") {
        e.preventDefault();
        setPoly((pl) => pl.slice(0, -1));
      }
      return;
    }

    const intent = keyIntent(e);
    if (!intent || !root) return;

    const focusedId = inCanvas ? (el?.closest("[data-okey]")?.getAttribute("data-okey") ?? null) : null;
    const obj = (focusedId ? pageObjects.find((o) => o.id === focusedId) : null) ?? selected;

    switch (intent.kind) {
      case "tab": {
        // Objects aren't Tab stops themselves (their order on the page changes
        // as they move); Tab walks them in reading order and then leaves the
        // page natively, so there is no trap.
        if (!inCanvas || editing) return;
        const next = neighbourId(order, focusedId, intent.dir);
        const el = next ? findProxy(root, next) : null;
        if (el) {
          e.preventDefault();
          el.focus();
        }
        return;
      }
      case "activate":
        // On an object, Enter is that button's own click (see activateObject).
        if (el !== root || e.repeat) return;
        e.preventDefault();
        placeFromKeyboard();
        return;
      case "deselect":
        // The editor clears the selection; focus goes back to the page.
        if (inCanvas && el !== root) root.focus({ preventScroll: true });
        if (selected) announce(t("Selection cleared"));
        return;
      case "delete": {
        // Outside the page the editor's own handler deletes the selection.
        if (!inCanvas || !obj) return;
        e.preventDefault();
        const next = el === root ? null : focusAfterDelete(order, obj.id);
        props.onDelete(obj.id);
        if (el !== root) ((next && findProxy(root, next)) || root).focus();
        return;
      }
      case "move":
      case "resize": {
        // Nothing selected: the arrows scroll as usual. Resizing needs focus
        // on the page so Alt+Left stays "Back" for people using a mouse, and
        // arrows pressed in the toolbar move along the toolbar, not the object.
        if (!obj || editing || (intent.kind === "resize" && !inCanvas)) return;
        if (!inCanvas && el?.closest(ARROW_OWNERS)) return;
        e.preventDefault();
        if (obj.id !== selectedId) onSelect(obj.id);
        if (intent.kind === "move") keyMove(obj, intent.dx, intent.dy);
        else keyResize(obj, intent.dw, intent.dh);
        return;
      }
    }
  }

  // The listener is on window (capture) so a mouse user's selection still
  // answers to the arrow keys, and so Delete on a focused object is handled
  // here before the editor's own shortcut handler sees it.
  const keyHandler = useRef(handleKey);
  useEffect(() => {
    keyHandler.current = handleKey;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => keyHandler.current(e);
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, []);

  // Keyboard actions ask for focus on an object that only exists after the
  // next render (a new shape, the text box just typed).
  useEffect(() => {
    const want = pendingFocus.current;
    const root = overlayRef.current;
    if (!want || !root) return;
    if (want === ROOT) {
      pendingFocus.current = null;
      root.focus({ preventScroll: true });
      return;
    }
    const el = findProxy(root, want);
    if (el) {
      pendingFocus.current = null;
      el.focus();
    }
  });
  useEffect(() => {
    if (focusObjectId) findProxy(overlayRef.current, focusObjectId)?.focus();
  }, [focusObjectId]);

  // ---------------------------------------------------------------- render

  const interactive = tool === "select" || tool === "eraser";
  const cursor =
    tool === "select" ? "default" : tool === "text" ? "text" : tool === "eraser" ? "cell" : tool === "image" ? "copy" : "crosshair";
  const selRect = selected && !editing ? screenBounds(selected, g, measure) : null;
  const handles = selected && !editing ? handlesFor(selected) : [];

  return (
    <div
      ref={overlayRef}
      data-editor-page=""
      role="application"
      aria-label={t("{page}, editing area", { page: pageLabel(page + 1, props.pageCount, t) })}
      aria-describedby={hintId}
      tabIndex={0}
      className="absolute inset-0 outline-none focus-visible:ring-2 focus-visible:ring-violet focus-visible:ring-offset-2"
      // Touch: in Select mode with nothing selected, one finger scrolls the page;
      // once something is selected (or another tool is active) it edits instead.
      style={{ cursor, touchAction: tool === "select" && !selected ? "pan-x pan-y pinch-zoom" : "none" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerLeave={() => setHover(null)}
      onDoubleClick={onDoubleClick}
    >
      <p id={hintId} className="sr-only">
        {order.length} {order.length === 1 ? "object" : "objects"} on this page. Enter adds one with the current tool in the middle of the
        page. Tab moves through the objects. Arrow keys move the selected object, Alt plus arrow keys resize it, Delete removes it,
        Escape deselects.
      </p>
      {/* The drawing is described by the focusable stand-ins below. */}
      <svg width={g.width} height={g.height} aria-hidden="true" className="absolute inset-0 overflow-visible">
        {props.markers?.map((m, i) => {
          const a = g.toScreen(m.rect[0], m.rect[1]);
          const b = g.toScreen(m.rect[2], m.rect[3]);
          const r = normRect(a, b);
          return (
            <g key={`m${i}`} pointerEvents="none">
              <rect x={r.x - 2} y={r.y - 2} width={r.w + 4} height={r.h + 4} fill="none" stroke="#d97706" strokeDasharray="3 2" />
              <text x={r.x - 2} y={r.y - 5} fontSize={10} fill="#b45309" fontFamily="ui-monospace, monospace">
                {m.label}
              </text>
            </g>
          );
        })}
        {pageObjects.map((o) => (
          <g key={o.id} style={{ cursor: tool === "select" ? "move" : undefined }}>
            <ObjectView
              o={o}
              g={g}
              measure={measure}
              imageUrl={o.type === "image" ? imageUrls[o.imageId] : undefined}
              interactive={interactive}
              hidden={editing?.obj.id === o.id}
            />
          </g>
        ))}
        {draft && <ObjectView o={draft} g={g} measure={measure} interactive={false} />}
        {dragRect && (
          <rect x={dragRect.x} y={dragRect.y} width={dragRect.w} height={dragRect.h} fill="none" stroke="#64748b" strokeDasharray="4 3" pointerEvents="none" />
        )}
        {erasePath && erasePath.length > 1 && (
          <polyline
            points={erasePath.map((q) => `${q.x},${q.y}`).join(" ")}
            fill="none"
            stroke="#f43f5e"
            strokeOpacity={0.35}
            strokeWidth={12}
            strokeLinecap="round"
            strokeLinejoin="round"
            pointerEvents="none"
          />
        )}
        {poly.length > 0 && (
          <g pointerEvents="none">
            <polyline
              points={[...poly, ...(hover ? [hover] : [])].map((q) => `${q.x},${q.y}`).join(" ")}
              fill="none"
              stroke="#2563eb"
              strokeWidth={1.5}
              strokeDasharray="5 3"
            />
            {poly.map((q, i) => (
              <circle key={i} cx={q.x} cy={q.y} r={i === 0 ? 5 : 3} fill={i === 0 ? "#ffffff" : "#2563eb"} stroke="#2563eb" />
            ))}
          </g>
        )}
        {selRect && selected && (
          <g>
            <rect
              x={selRect.x - 3}
              y={selRect.y - 3}
              width={selRect.w + 6}
              height={selRect.h + 6}
              fill="none"
              stroke="#2563eb"
              strokeWidth={1}
              strokeDasharray="4 3"
              pointerEvents="none"
            />
            {handles.map((h) => {
              const hp = handlePos(h, { x: selRect.x - 3, y: selRect.y - 3, w: selRect.w + 6, h: selRect.h + 6 }, selected, g);
              return (
                <g key={h} data-handle={h} style={{ cursor: HANDLE_CURSOR[h] }}>
                  <rect x={hp.x - 11} y={hp.y - 11} width={22} height={22} fill="transparent" />
                  <rect x={hp.x - 4.5} y={hp.y - 4.5} width={9} height={9} rx={h === "a" || h === "b" ? 4.5 : 1.5} fill="#ffffff" stroke="#2563eb" strokeWidth={1.5} />
                </g>
              );
            })}
          </g>
        )}
      </svg>

      {/*
        Keyboard / screen-reader stand-ins: one focusable button per object,
        laid over it. They ignore the pointer, so mouse and touch still hit the
        drawing underneath. Focusing one selects its object.
      */}
      {pageObjects.map((o) => {
        const r = screenBounds(o, g, measure);
        return (
          <button
            key={o.id}
            type="button"
            data-okey={o.id}
            tabIndex={-1}
            aria-pressed={o.id === selectedId}
            aria-label={positionedName(describeObject(o, t), order.indexOf(o.id), order.length, t)}
            onFocus={() => {
              if (o.id !== selectedId) onSelect(o.id);
            }}
            onClick={() => activateObject(o)}
            className="pointer-events-none absolute rounded-sm bg-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-violet focus-visible:ring-offset-2"
            style={{ left: r.x - 5, top: r.y - 5, width: r.w + 10, height: r.h + 10 }}
          />
        );
      })}

      {editing && (
        <TextEditor
          key={editing.obj.id}
          obj={editing.obj}
          g={g}
          measure={measure}
          onChange={(text) => setEditing((ed) => (ed ? { ...ed, obj: { ...ed.obj, text } } : ed))}
          onDone={finishEditing}
        />
      )}

      {selected && selected.type === "note" && (
        <NotePopup
          note={selected}
          g={g}
          autoFocus={props.focusNoteId === selected.id}
          onChange={(patch) => props.onNoteChange(selected.id, patch)}
          onExit={() => findProxy(overlayRef.current, selected.id)?.focus()}
        />
      )}

      {tool === "polygon" && poly.length > 0 && (
        <div role="status" className="pointer-events-none absolute left-2 top-2 rounded bg-ink/85 px-2 py-1 text-[11px] text-white">
          Click to add points · double-click, Enter or click the first point to finish · Esc cancels
        </div>
      )}
    </div>
  );
}

function TextEditor({
  obj,
  g,
  measure,
  onChange,
  onDone,
}: {
  obj: TextObj;
  g: PageGeometry;
  measure: MeasureFn;
  onChange: (text: string) => void;
  /** `viaKey`: ended with Escape or Ctrl/⌘+Enter rather than by clicking away. */
  onDone: (viaKey: boolean) => void;
}) {
  const t = useT();
  const ref = useRef<HTMLTextAreaElement>(null);
  const viaKey = useRef(false);
  const s = g.scale;
  const p = g.toScreen(obj.at.x, obj.at.y);
  const l = layoutText({ ...obj, text: obj.text || " " }, measure);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Focus after the pointer gesture that opened the editor completes.
    const timer = window.setTimeout(() => {
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <textarea
      ref={ref}
      value={obj.text}
      aria-label={t("Text box content. Escape or Control Enter finishes.")}
      placeholder={t("Type here")}
      wrap="off"
      spellCheck={false}
      onChange={(e) => onChange(e.target.value)}
      onBlur={() => onDone(viaKey.current)}
      onPointerDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        if (e.key === "Escape" || (e.key === "Enter" && (e.metaKey || e.ctrlKey))) {
          e.preventDefault();
          viaKey.current = true;
          ref.current?.blur();
        }
      }}
      className="absolute m-0 resize-none overflow-hidden border-0 bg-white/60 p-0 outline outline-1 outline-dashed outline-blue-500 placeholder:text-ink-muted"
      style={{
        left: p.x,
        top: p.y,
        width: Math.max(l.w * s, 60) + obj.size * s,
        height: l.h * s + 2,
        fontFamily: FONT_CSS[obj.font],
        fontWeight: obj.bold ? 700 : 400,
        fontStyle: obj.italic ? "italic" : "normal",
        fontSize: obj.size * s,
        lineHeight: LINE_HEIGHT,
        color: obj.color,
        textAlign: obj.align,
        whiteSpace: "pre",
      }}
    />
  );
}

function NotePopup({
  note,
  g,
  autoFocus,
  onChange,
  onExit,
}: {
  note: NoteObj;
  g: PageGeometry;
  autoFocus: boolean;
  onChange: (patch: Partial<NoteObj>) => void;
  /** Escape in the text: hand focus back to the note on the page. */
  onExit: () => void;
}) {
  const t = useT();
  const p = g.toScreen(note.at.x, note.at.y);
  const width = 220;
  // Open to the right of the icon, or to the left near the page's right edge.
  const left = p.x + NOTE_PX + 6 + width > g.width && p.x - width - 6 > 0 ? p.x - width - 6 : p.x + NOTE_PX + 6;
  return (
    <div
      className="absolute z-10 space-y-1.5 rounded-md border-2 border-ink bg-white p-2 shadow-lg"
      style={{ left, top: Math.max(0, p.y), width }}
      onPointerDown={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
        <span>{note.kind === "sticky" ? t("Sticky note") : t("Comment")}</span>
        <span className="font-normal normal-case tracking-normal">{note.author || t("Anonymous")}</span>
      </div>
      <textarea
        aria-label={note.kind === "sticky" ? t("Note text. Escape returns to the page.") : t("Comment text. Escape returns to the page.")}
        data-note-text=""
        value={note.contents}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            onExit();
          }
        }}
        autoFocus={autoFocus}
        placeholder={t("Write your note…")}
        onChange={(e) => onChange({ contents: e.target.value })}
        className="block h-20 w-full resize-y rounded border-2 border-ink p-1.5 text-xs text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
      />
    </div>
  );
}
