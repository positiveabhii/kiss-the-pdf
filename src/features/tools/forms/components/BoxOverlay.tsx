"use client";

import { useEffect, useId, useRef, useState } from "react";

import { LiveRegion, useAnnouncer, type Announce } from "../../core/a11y";
import {
  cascadePoint,
  clampRect as clampToPage,
  focusAfterDelete,
  isEditableTarget,
  keyIntent,
  keyResizePoint,
  moveRect,
  msgMoved,
  msgResized,
  neighbourId,
  positionedName,
  readingOrder,
  resizeFromCorner,
  visibleCenter,
} from "../../core/keyboard";
import type { PageGeometry } from "../../core/PageViewer";
import type { VisualRect } from "../ops/geometry";
import { capturePointer } from "../../core/pointer";
import { useT } from "@/i18n/client";

/**
 * Interactive rectangles over a PageViewer page: drag to move, corner
 * handles to resize (optionally aspect-locked), drag on empty space to draw a
 * new one, click empty space to place a default-size one. All rects are
 * visual page points (PageGeometry.scale converts).
 *
 * Keyboard (same geometry as the pointer, see core/keyboard.ts): Tab steps
 * through the boxes in reading order, Enter on the page places one in the
 * middle, arrow keys move, Alt+arrow keys resize, Delete removes, Escape
 * deselects. Each box is a focusable button with a name; focusing it selects
 * it. Moves and resizes are announced through a polite live region.
 */

export interface OverlayBox {
  id: string;
  rect: VisualRect;
  /** width / height to keep while resizing. */
  aspect?: number;
  /** Rendered inside the box (e.g. the signature image). */
  content?: React.ReactNode;
  label?: string;
  /** What a screen reader calls the box (defaults to `label`). */
  name?: string;
  /** Visual style. */
  tone?: "field" | "image";
}

type Corner = "nw" | "ne" | "sw" | "se";

type Drag =
  | { kind: "move"; id: string; startX: number; startY: number; orig: VisualRect }
  | { kind: "resize"; id: string; corner: Corner; orig: VisualRect; aspect?: number }
  | { kind: "create"; startX: number; startY: number; curX: number; curY: number };

const findBox = (root: HTMLElement | null, id: string) => root?.querySelector<HTMLElement>(`[data-box="${CSS.escape(id)}"]`) ?? null;

export function BoxOverlay({
  geom,
  boxes,
  selectedId,
  onSelect,
  onChange,
  onCreate,
  onDelete,
  ariaLabel,
  announce,
}: {
  geom: PageGeometry;
  boxes: OverlayBox[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onChange: (id: string, rect: VisualRect) => void;
  /** Without it, empty-space clicks only deselect. `click` = no drag happened. */
  onCreate?: (rect: VisualRect | null, at: { x: number; y: number }) => void;
  /** Delete / Backspace on the selected box. */
  onDelete?: (id: string) => void;
  ariaLabel: string;
  /** The tool's own announcer; without it the overlay brings its own live region. */
  announce?: Announce;
}) {
  const t = useT();
  const rootRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const pageW = geom.width / geom.scale;
  const pageH = geom.height / geom.scale;
  const s = geom.scale;
  const page = { width: pageW, height: pageH };
  const own = useAnnouncer();
  const say = announce ?? own.announce;
  const hintId = useId();
  // Tab order: reading order (top to bottom, left to right), not creation order.
  const order = readingOrder(boxes.map((b) => ({ id: b.id, x: b.rect.x, y: b.rect.y })));
  /** Set when Enter places a box: focus it once the parent has selected it. */
  const focusNew = useRef<{ prev: string | null } | null>(null);
  useEffect(() => {
    const want = focusNew.current;
    if (!want || !selectedId || selectedId === want.prev) return;
    const el = findBox(rootRef.current, selectedId);
    if (el) {
      focusNew.current = null;
      el.focus();
    }
  });

  const toPt = (e: React.PointerEvent) => {
    const r = rootRef.current!.getBoundingClientRect();
    return {
      x: Math.min(Math.max(0, (e.clientX - r.left) / s), pageW),
      y: Math.min(Math.max(0, (e.clientY - r.top) / s), pageH),
    };
  };

  const clampRect = (r: VisualRect): VisualRect => clampToPage(r, page);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    focusNew.current = null;
    const target = e.target as HTMLElement;
    const handle = target.closest<HTMLElement>("[data-handle]");
    const boxEl = target.closest<HTMLElement>("[data-box]");
    const p = toPt(e);
    capturePointer(rootRef.current, e.pointerId);
    rootRef.current?.focus({ preventScroll: true });
    if (handle && boxEl) {
      const box = boxes.find((b) => b.id === boxEl.dataset.box);
      if (!box) return;
      onSelect(box.id);
      setDrag({ kind: "resize", id: box.id, corner: handle.dataset.handle as Corner, orig: box.rect, aspect: box.aspect });
    } else if (boxEl) {
      const box = boxes.find((b) => b.id === boxEl.dataset.box);
      if (!box) return;
      onSelect(box.id);
      setDrag({ kind: "move", id: box.id, startX: p.x, startY: p.y, orig: box.rect });
    } else {
      setDrag({ kind: "create", startX: p.x, startY: p.y, curX: p.x, curY: p.y });
    }
    e.preventDefault();
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag) return;
    const p = toPt(e);
    if (drag.kind === "move") {
      onChange(drag.id, moveRect(drag.orig, p.x - drag.startX, p.y - drag.startY, page));
    } else if (drag.kind === "resize") {
      // The opposite corner stays put; aspect-locked boxes stay inside the page.
      onChange(drag.id, resizeFromCorner(drag.orig, drag.corner, p, page, drag.aspect));
    } else {
      setDrag({ ...drag, curX: p.x, curY: p.y });
    }
  };

  const onPointerUp = () => {
    if (drag?.kind === "create") {
      const w = Math.abs(drag.curX - drag.startX);
      const h = Math.abs(drag.curY - drag.startY);
      if (w * s < 4 && h * s < 4) {
        onSelect(null);
        onCreate?.(null, { x: drag.startX, y: drag.startY });
      } else if (onCreate) {
        onCreate(
          clampRect({
            x: Math.min(drag.startX, drag.curX),
            y: Math.min(drag.startY, drag.curY),
            width: w,
            height: h,
          }),
          { x: drag.startX, y: drag.startY }
        );
      }
    }
    setDrag(null);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (isEditableTarget(e.target)) return;
    focusNew.current = null;
    const intent = keyIntent(e);
    if (!intent) return;
    const root = e.currentTarget;
    const target = e.target as HTMLElement;
    const focusedId = target.closest<HTMLElement>("[data-box]")?.dataset.box ?? null;
    // The focused box, or (focus on the page itself) the selected one.
    const box = boxes.find((b) => b.id === (focusedId ?? selectedId)) ?? null;

    switch (intent.kind) {
      case "tab": {
        // Boxes aren't Tab stops themselves (their order changes as they
        // move); Tab walks them in reading order, then leaves the page
        // natively — no trap.
        const next = neighbourId(order, focusedId, intent.dir);
        const el = next ? findBox(root, next) : null;
        if (el) {
          e.preventDefault();
          el.focus();
        }
        return;
      }
      case "activate": {
        // Enter on the page: what a click in the middle of the visible page does.
        if (target !== root || e.repeat || !onCreate) return;
        e.preventDefault();
        const viewport = { x: 0, y: 0, width: window.innerWidth, height: window.innerHeight };
        const c = visibleCenter(root.getBoundingClientRect(), [viewport]);
        const at = cascadePoint(
          { x: c.x / s, y: c.y / s },
          boxes.map((b) => ({ x: b.rect.x + b.rect.width / 2, y: b.rect.y + b.rect.height / 2 })),
          page
        );
        focusNew.current = { prev: selectedId };
        onCreate(null, at);
        return;
      }
      case "deselect":
        if (target !== root) root.focus({ preventScroll: true });
        onSelect(null);
        return;
      case "delete": {
        if (!box || !onDelete) return;
        e.preventDefault();
        const next = target === root ? null : focusAfterDelete(order, box.id);
        onDelete(box.id);
        if (target !== root) ((next && findBox(root, next)) || root).focus();
        return;
      }
      case "move": {
        if (!box) return;
        e.preventDefault();
        const r = moveRect(box.rect, intent.dx, intent.dy, page);
        onChange(box.id, r);
        say(msgMoved(r.x, r.y, t), { settle: true });
        return;
      }
      case "resize": {
        // Driven from the bottom-right corner, like dragging that handle.
        if (!box) return;
        e.preventDefault();
        const r = resizeFromCorner(box.rect, "se", keyResizePoint(box.rect, intent.dw, intent.dh, box.aspect), page, box.aspect);
        onChange(box.id, r);
        say(msgResized(r.width, r.height, t), { settle: true });
        return;
      }
    }
  };

  const creating = drag?.kind === "create" && onCreate ? drag : null;

  return (
    <>
      <div
        ref={rootRef}
        role="application"
        aria-label={ariaLabel}
        aria-describedby={hintId}
        tabIndex={0}
        className={`absolute inset-0 outline-none focus-visible:ring-2 focus-visible:ring-violet focus-visible:ring-offset-2 ${onCreate ? "cursor-crosshair" : ""}`}
        style={{ touchAction: "none" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => setDrag(null)}
        onKeyDown={onKeyDown}
      >
        <p id={hintId} className="sr-only">
          {boxes.length === 1 ? t("1 item on this page.") : t("{count} items on this page.", { count: boxes.length })}
          {onCreate ? ` ${t("Enter places one in the middle of the page.")}` : ""}{" "}
          {onDelete
            ? t("Tab moves through them. Arrow keys move the selected one, Alt plus arrow keys resize it, Delete removes it, Escape deselects.")
            : t("Tab moves through them. Arrow keys move the selected one, Alt plus arrow keys resize it, Escape deselects.")}
        </p>
        {boxes.map((b) => {
          const sel = b.id === selectedId;
          const image = b.tone === "image";
          return (
            <div
              key={b.id}
              data-box={b.id}
              role="button"
              tabIndex={-1}
              aria-pressed={sel}
              aria-label={positionedName(b.name ?? b.label ?? t("Box"), order.indexOf(b.id), order.length, t)}
              onFocus={() => {
                if (!sel) onSelect(b.id);
              }}
              className={`absolute cursor-move focus-visible:ring-2 focus-visible:ring-violet focus-visible:ring-offset-1 ${
                image
                  ? sel
                    ? "outline outline-1 outline-dashed outline-slate-500"
                    : "hover:outline hover:outline-1 hover:outline-dashed hover:outline-slate-400"
                  : `outline-none border ${sel ? "border-violet bg-violet/20" : "border-violet/70 bg-violet/10"}`
              }`}
              style={{ left: b.rect.x * s, top: b.rect.y * s, width: b.rect.width * s, height: b.rect.height * s }}
            >
              {b.content}
              {b.label && (
                <span className="pointer-events-none absolute left-0 -top-4 max-w-[160px] truncate px-1 text-[10px] leading-4 font-medium text-white bg-violet/90 rounded-sm">
                  {b.label}
                </span>
              )}
              {sel &&
                (["nw", "ne", "sw", "se"] as Corner[]).map((c) => (
                  <span
                    key={c}
                    data-handle={c}
                    aria-hidden="true"
                    className="absolute h-3 w-3 bg-white border border-violet rounded-sm"
                    style={{
                      left: c.includes("w") ? -6 : undefined,
                      right: c.includes("e") ? -6 : undefined,
                      top: c.includes("n") ? -6 : undefined,
                      bottom: c.includes("s") ? -6 : undefined,
                      cursor: c === "nw" || c === "se" ? "nwse-resize" : "nesw-resize",
                    }}
                  />
                ))}
            </div>
          );
        })}
        {creating && (
          <div
            className="absolute border border-dashed border-violet bg-violet/10 pointer-events-none"
            style={{
              left: Math.min(creating.startX, creating.curX) * s,
              top: Math.min(creating.startY, creating.curY) * s,
              width: Math.abs(creating.curX - creating.startX) * s,
              height: Math.abs(creating.curY - creating.startY) * s,
            }}
          />
        )}
      </div>
      {!announce && <LiveRegion message={own.message} />}
    </>
  );
}

/** Previous / next page buttons. */
export function PageNav({
  page,
  count,
  onChange,
}: {
  page: number;
  count: number;
  onChange: (p: number) => void;
}) {
  const t = useT();
  if (count <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-2 text-xs text-ink-soft">
      <button
        type="button"
        disabled={page <= 1}
        aria-label={t("Previous page")}
        onClick={() => onChange(page - 1)}
        className="px-2 py-1 border-2 border-ink rounded bg-white hover:bg-cream disabled:opacity-40"
      >
        ‹ {t("Prev")}
      </button>
      <label className="inline-flex items-center gap-1">
        {t("Page")}
        <input
          type="number"
          min={1}
          max={count}
          value={page}
          onChange={(e) => {
            const v = parseInt(e.target.value, 10);
            if (v >= 1 && v <= count) onChange(v);
          }}
          className="w-14 px-1.5 py-0.5 border-2 border-ink rounded text-center font-mono"
        />
        {t("of {count}", { count })}
      </label>
      <button
        type="button"
        disabled={page >= count}
        aria-label={t("Next page")}
        onClick={() => onChange(page + 1)}
        className="px-2 py-1 border-2 border-ink rounded bg-white hover:bg-cream disabled:opacity-40"
      >
        {t("Next")} ›
      </button>
    </div>
  );
}
