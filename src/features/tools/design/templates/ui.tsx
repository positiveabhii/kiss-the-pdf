"use client";

import { useEffect, useRef, useState } from "react";
import { msg } from "@/i18n/msg";
import { TemplateGallery, type TemplateMeta } from "@/features/tools/kit/templates/TemplateGallery";
import { cn } from "@/lib/utils";

/**
 * The shared template picker as it sits at the top of a design tool's
 * controls card: the kit's TemplateGallery in a scroll box, so 20+ templates
 * never push the editor past one screen on desktop.
 */
export function TemplatePicker<T extends TemplateMeta>({
  templates,
  selectedId,
  onSelect,
  renderPreview,
  previewClassName = "aspect-[4/3]",
  title = msg("Templates"),
  maxHeight = "min(380px, 44dvh)",
  columns = "grid-cols-2 sm:grid-cols-3",
}: {
  templates: T[];
  selectedId?: string;
  onSelect: (t: T) => void;
  renderPreview: (t: T) => React.ReactNode;
  previewClassName?: string;
  title?: string;
  maxHeight?: string;
  columns?: string;
}) {
  return (
    <div className="kp-scroll -mx-1 overflow-y-auto overscroll-contain px-1 pb-1.5 pt-0.5" style={{ maxHeight }}>
      <TemplateGallery
        templates={templates}
        selectedId={selectedId}
        onSelect={onSelect}
        renderPreview={renderPreview}
        previewClassName={previewClassName}
        title={title}
        columns={columns}
      />
    </div>
  );
}

/** True once the element has been near the viewport (thumbnails draw lazily). */
export function useNearViewport<E extends Element>(): [React.RefObject<E | null>, boolean] {
  const ref = useRef<E>(null);
  // Without IntersectionObserver (very old browsers, tests), draw straight away.
  const [seen, setSeen] = useState(() => typeof window !== "undefined" && typeof IntersectionObserver === "undefined");
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { rootMargin: "160px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);
  return [ref, seen];
}

/**
 * A small canvas thumbnail drawn only when it scrolls into view. `draw`
 * receives a context already scaled so 1 unit = 1 logical px of `width`.
 */
export function LazyCanvas({
  width,
  height,
  draw,
  className,
  drawKey,
}: {
  width: number;
  height: number;
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void | Promise<void>;
  className?: string;
  /** Redraws when this changes. */
  drawKey?: string;
}) {
  const [ref, seen] = useNearViewport<HTMLCanvasElement>();
  const drawRef = useRef(draw);
  useEffect(() => {
    drawRef.current = draw;
  });
  useEffect(() => {
    const c = ref.current;
    if (!seen || !c) return;
    const dpr = Math.min(2, typeof window === "undefined" ? 1 : window.devicePixelRatio || 1);
    c.width = Math.round(width * dpr);
    c.height = Math.round(height * dpr);
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    void drawRef.current(ctx, width, height);
  }, [seen, width, height, drawKey, ref]);
  return <canvas ref={ref} aria-hidden="true" className={cn("block h-full w-full", className)} />;
}
