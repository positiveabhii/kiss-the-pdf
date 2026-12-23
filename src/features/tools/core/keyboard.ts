/**
 * Keyboard equivalents for the pointer interactions on a page (move, resize,
 * place, delete, step between objects) and the wording of what gets announced
 * to screen readers. Pure and DOM-free so it can be unit-tested from Node;
 * the PDF editor and the form field designer both build on it.
 *
 * Units: every rect here is in one consistent unit with the origin at the
 * top-left and y pointing down — visual page points for the form designer,
 * CSS pixels of the page overlay for the editor.
 *
 * Key bindings (documented in docs/accessibility-audit-editor.md):
 *   Arrow keys            move the selected object by 1 pt
 *   Shift + Arrow         move by 10 pt
 *   Alt/Option + Arrow    resize by 1 pt (Right/Down grow, Left/Up shrink)
 *   Alt + Shift + Arrow   resize by 10 pt
 *   Delete / Backspace    remove
 *   Escape                deselect
 *   Enter                 place the active tool's object / open the focused one
 *   Tab / Shift+Tab       next / previous object in reading order
 *
 * Alt was chosen for resizing because Ctrl+Arrow is taken by macOS (Mission
 * Control / Spaces) and Cmd+Arrow by browser history and scrolling, neither
 * of which a page can override. Ctrl and Cmd combinations are never handled,
 * so VoiceOver's Ctrl+Option+Arrow navigation passes straight through.
 */

import { makeTranslate, type Translate } from "@/i18n/format";

const english = makeTranslate(undefined);

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Point {
  x: number;
  y: number;
}

/** Points moved / resized per key press. */
export const STEP = 1;
/** …and with Shift held. */
export const STEP_LARGE = 10;
/** Smallest box side the form designer allows. */
export const MIN_SIZE = 6;

export function stepFor(shift: boolean | undefined): number {
  return shift ? STEP_LARGE : STEP;
}

// ------------------------------------------------------------------ keys

export interface KeyLike {
  key: string;
  shiftKey?: boolean;
  altKey?: boolean;
  ctrlKey?: boolean;
  metaKey?: boolean;
  repeat?: boolean;
}

export type KeyIntent =
  | { kind: "move"; dx: number; dy: number }
  | { kind: "resize"; dw: number; dh: number }
  | { kind: "delete" }
  | { kind: "deselect" }
  | { kind: "activate" }
  | { kind: "tab"; dir: 1 | -1 };

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** What a key press means for an object on a page, or null when it isn't ours. */
export function keyIntent(e: KeyLike): KeyIntent | null {
  // Ctrl / Cmd combinations belong to the browser, the OS and screen readers.
  if (e.ctrlKey || e.metaKey) return null;
  const arrow = ARROWS[e.key];
  if (arrow) {
    const step = stepFor(e.shiftKey);
    // `+ 0` turns -0 into 0 so results compare cleanly.
    const a = arrow[0] * step + 0;
    const b = arrow[1] * step + 0;
    return e.altKey ? { kind: "resize", dw: a, dh: b } : { kind: "move", dx: a, dy: b };
  }
  if (e.altKey) return null;
  switch (e.key) {
    case "Delete":
    case "Backspace":
      // Shift+Delete is "cut"; a held key must not eat through a whole page.
      return e.shiftKey || e.repeat ? null : { kind: "delete" };
    case "Escape":
      return { kind: "deselect" };
    case "Enter":
      return e.shiftKey ? null : { kind: "activate" };
    case "Tab":
      return { kind: "tab", dir: e.shiftKey ? -1 : 1 };
    default:
      return null;
  }
}

/**
 * True when the event target takes typed text (or handles arrow keys itself),
 * so page shortcuts must stay out of the way. Duck-typed to stay DOM-free.
 */
export function isEditableTarget(t: unknown): boolean {
  if (!t || typeof t !== "object") return false;
  const el = t as { tagName?: unknown; isContentEditable?: unknown };
  if (el.isContentEditable === true) return true;
  return typeof el.tagName === "string" && /^(INPUT|TEXTAREA|SELECT)$/i.test(el.tagName);
}

// ------------------------------------------------------------------ geometry

/** Keep a rect on the page and no smaller than `min` (the form designer's rule). */
export function clampRect(r: Rect, page: Size, min = MIN_SIZE): Rect {
  const width = Math.min(Math.max(min, r.width), page.width);
  const height = Math.min(Math.max(min, r.height), page.height);
  return {
    x: Math.min(Math.max(0, r.x), page.width - width),
    y: Math.min(Math.max(0, r.y), page.height - height),
    width,
    height,
  };
}

/** Move a rect by (dx, dy), stopping at the page edges. Dragging and arrow keys both use it. */
export function moveRect(r: Rect, dx: number, dy: number, page: Size, min = MIN_SIZE): Rect {
  return clampRect({ ...r, x: r.x + dx, y: r.y + dy }, page, min);
}

export type Corner = "nw" | "ne" | "sw" | "se";

/**
 * Resize `orig` by taking `corner` to point `p`; the opposite corner stays
 * put. With `aspect` (width / height) the proportions are kept and the box is
 * shrunk to stay on the page. Dragging a handle and Alt+Arrow both use it.
 */
export function resizeFromCorner(orig: Rect, corner: Corner, p: Point, page: Size, aspect?: number, min = MIN_SIZE): Rect {
  const west = corner.includes("w");
  const north = corner.includes("n");
  const ax = west ? orig.x + orig.width : orig.x;
  const ay = north ? orig.y + orig.height : orig.y;
  let w = Math.max(min, Math.abs(p.x - ax));
  let h = Math.max(min, Math.abs(p.y - ay));
  if (aspect) {
    if (w / aspect > h) h = w / aspect;
    else w = h * aspect;
    const maxW = west ? ax : page.width - ax;
    const maxH = north ? ay : page.height - ay;
    const k = Math.min(1, maxW / w, maxH / h);
    w *= k;
    h *= k;
  }
  const x = west ? ax - w : ax;
  const y = north ? ay - h : ay;
  return aspect ? { x, y, width: w, height: h } : clampRect({ x, y, width: w, height: h }, page, min);
}

/**
 * Where the bottom-right handle would be dragged to for a keyboard resize of
 * (dw, dh). With `aspect` the other side follows, so shrinking works too.
 */
export function keyResizePoint(orig: Rect, dw: number, dh: number, aspect?: number): Point {
  let w = orig.width + dw;
  let h = orig.height + dh;
  if (aspect) {
    if (dw !== 0) h = w / aspect;
    else w = h * aspect;
  }
  return { x: orig.x + w, y: orig.y + h };
}

/**
 * Limit a keyboard move so the object doesn't leave the page. An object that
 * already pokes out (it can be dragged there) is never snapped back: it just
 * can't go any further out.
 */
export function clampMoveDelta(bounds: Rect, page: Size, dx: number, dy: number): Point {
  const limit = (d: number, before: number, after: number) => {
    if (d > 0) return Math.min(d, Math.max(0, after));
    if (d < 0) return 0 - Math.min(-d, Math.max(0, before));
    return 0;
  };
  return {
    x: limit(dx, bounds.x, page.width - (bounds.x + bounds.width)),
    y: limit(dy, bounds.y, page.height - (bounds.y + bounds.height)),
  };
}

/** Limit keyboard growth to the page; shrinking stops at `min`. */
export function clampGrowDelta(bounds: Rect, page: Size, dw: number, dh: number, min = 0): { dw: number; dh: number } {
  const limit = (d: number, size: number, room: number) => {
    if (d > 0) return Math.min(d, Math.max(0, room));
    if (d < 0) return 0 - Math.min(-d, Math.max(0, size - min));
    return 0;
  };
  return {
    dw: limit(dw, bounds.width, page.width - (bounds.x + bounds.width)),
    dh: limit(dh, bounds.height, page.height - (bounds.y + bounds.height)),
  };
}

/** Top-left for a `size` box centred on `centre`, kept on the page. */
export function centredRect(centre: Point, size: Size, page: Size): Rect {
  const width = Math.min(size.width, page.width);
  const height = Math.min(size.height, page.height);
  return {
    x: Math.min(Math.max(0, centre.x - width / 2), page.width - width),
    y: Math.min(Math.max(0, centre.y - height / 2), page.height - height),
    width,
    height,
  };
}

/**
 * Centre of the part of the page that is on screen, relative to the page's
 * own top-left. `page` and `clips` (the viewport, a scroll container…) are in
 * the same coordinate space. Falls back to the page centre when no part of
 * it is visible.
 */
export function visibleCenter(page: Rect, clips: Rect[]): Point {
  let left = page.x;
  let top = page.y;
  let right = page.x + page.width;
  let bottom = page.y + page.height;
  for (const c of clips) {
    left = Math.max(left, c.x);
    top = Math.max(top, c.y);
    right = Math.min(right, c.x + c.width);
    bottom = Math.min(bottom, c.y + c.height);
  }
  if (right <= left || bottom <= top) return { x: page.width / 2, y: page.height / 2 };
  return { x: (left + right) / 2 - page.x, y: (top + bottom) / 2 - page.y };
}

/**
 * A spot for a new object centred on `centre`: if something is already
 * centred there (within `near`), step diagonally until the spot is free, so
 * pressing Enter twice doesn't hide one object exactly under another.
 */
export function cascadePoint(centre: Point, occupied: Point[], page: Size, step = 12, near = 2): Point {
  let p = centre;
  for (let i = 0; i < 20; i++) {
    const taken = occupied.some((o) => Math.abs(o.x - p.x) <= near && Math.abs(o.y - p.y) <= near);
    if (!taken) return p;
    const next = { x: p.x + step, y: p.y + step };
    if (next.x > page.width || next.y > page.height) return p;
    p = next;
  }
  return p;
}

// ------------------------------------------------------------------ order

/**
 * Ids in reading order: rows top to bottom, left to right within a row.
 * Objects whose tops are within `rowTolerance` of the row's first object
 * count as the same row. Ties keep their input order.
 */
export function readingOrder(items: { id: string; x: number; y: number }[], rowTolerance = 6): string[] {
  const byTop = items.map((it, i) => ({ ...it, i })).sort((a, b) => a.y - b.y || a.i - b.i);
  const out: string[] = [];
  let row: typeof byTop = [];
  const flush = () => {
    row.sort((a, b) => a.x - b.x || a.i - b.i);
    out.push(...row.map((r) => r.id));
    row = [];
  };
  for (const it of byTop) {
    if (row.length && it.y - row[0].y > rowTolerance) flush();
    row.push(it);
  }
  flush();
  return out;
}

/**
 * The id after (dir 1) or before (dir -1) `current` in `order`, or null at
 * either end — never wraps, so Tab can leave the page. With no current
 * object, forward gives the first one and backward gives null.
 */
export function neighbourId(order: string[], current: string | null, dir: 1 | -1): string | null {
  if (current === null) return dir === 1 ? (order[0] ?? null) : null;
  const i = order.indexOf(current);
  if (i < 0) return dir === 1 ? (order[0] ?? null) : null;
  return order[i + dir] ?? null;
}

/** Where focus should go after deleting `id`: the next object, else the previous, else null. */
export function focusAfterDelete(order: string[], id: string): string | null {
  return neighbourId(order, id, 1) ?? neighbourId(order, id, -1);
}

// ------------------------------------------------------------------ wording

/** One line of content, trimmed to `max` characters. */
export function shortText(text: string, max = 40): string {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1).trimEnd()}…` : flat;
}

/** "Text box: Invoice total", or just the type when there's no content. */
export function objectName(type: string, content?: string | null): string {
  const c = content ? shortText(content) : "";
  return c ? `${type}: ${c}` : type;
}

/** Accessible name of one object among `count` on the page (`index` is 0-based). */
export function positionedName(name: string, index: number, count: number, t: Translate = english): string {
  return count > 1 ? t("{name}, {n} of {count}", { name, n: index + 1, count }) : name;
}

const n0 = (v: number) => {
  const r = Math.round(v);
  return r === 0 ? 0 : r; // no "-0"
};

// Each wording helper takes the page's translator (useT()) last; English by default.

export function pageLabel(page: number, count: number, t: Translate = english): string {
  return count > 0 ? t("Page {n} of {total}", { n: page, total: count }) : t("Page {n}", { n: page });
}

/** `page` is 1-based. */
export function msgAdded(type: string, page: number, t: Translate = english): string {
  return t("{type} added on page {page}", { type, page });
}

export function msgDeleted(name: string, t: Translate = english): string {
  return t("{name} deleted", { name });
}

/** Position of the object's top-left corner, measured from the page's top-left. */
export function msgMoved(x: number, y: number, t: Translate = english): string {
  return t("Moved to {x}, {y} points", { x: n0(x), y: n0(y) });
}

export function msgResized(width: number, height: number, t: Translate = english): string {
  return t("Resized to {width} by {height} points", { width: n0(width), height: n0(height) });
}

// ------------------------------------------------------------------ announcing

export interface Announcer {
  /** Announce now (drops any pending settled message). */
  say(text: string): void;
  /** Announce once calls stop for `delay` ms — holding an arrow key speaks once. */
  settle(text: string): void;
  cancel(): void;
}

export interface TimerApi {
  set(fn: () => void, ms: number): unknown;
  clear(handle: unknown): void;
}

const defaultTimers: TimerApi = {
  set: (fn, ms) => setTimeout(fn, ms),
  clear: (h) => clearTimeout(h as ReturnType<typeof setTimeout>),
};

/** Debounces move / resize chatter in front of an aria-live region. */
export function createAnnouncer(emit: (text: string) => void, delay = 500, timers: TimerApi = defaultTimers): Announcer {
  let pending: unknown = null;
  const cancel = () => {
    if (pending !== null) timers.clear(pending);
    pending = null;
  };
  return {
    say(text) {
      cancel();
      emit(text);
    },
    settle(text) {
      cancel();
      pending = timers.set(() => {
        pending = null;
        emit(text);
      }, delay);
    },
    cancel,
  };
}
