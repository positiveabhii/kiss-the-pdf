"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ensureFonts } from "./tpl-visual-fonts";
import { useT } from "@/i18n/client";

/** True once the element has come near the viewport (then stays true). */
function useSeen<T extends Element>(margin = "200px"): [React.RefObject<T | null>, boolean] {
  const ref = useRef<T | null>(null);
  const [seen, setSeen] = useState(() => typeof window !== "undefined" && typeof IntersectionObserver === "undefined");
  useEffect(() => {
    const el = ref.current;
    if (!el || seen || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((e) => {
      if (e.some((x) => x.isIntersecting)) {
        setSeen(true);
        io.disconnect();
      }
    }, { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [margin, seen]);
  return [ref, seen];
}

/**
 * A live template thumbnail: draws the real template with `draw` at full-size
 * geometry into a small canvas, once it scrolls into view and its fonts load.
 * `drawKey` changes when the picture should be redrawn.
 */
export function CanvasThumb({
  width,
  height,
  fonts,
  draw,
  drawKey,
  className,
  max = 360,
}: {
  width: number;
  height: number;
  fonts: string[];
  draw: (ctx: CanvasRenderingContext2D) => void;
  drawKey: string;
  className?: string;
  /** Longest side of the thumbnail bitmap in pixels. */
  max?: number;
}) {
  const [ref, seen] = useSeen<HTMLCanvasElement>();
  const drawRef = useRef(draw);
  useLayoutEffect(() => {
    drawRef.current = draw;
  });
  const fontKey = fonts.join("|");
  useEffect(() => {
    if (!seen) return;
    let alive = true;
    ensureFonts(fontKey.split("|")).then(() => {
      const c = ref.current;
      if (!alive || !c) return;
      const k = Math.min(1, max / Math.max(width, height));
      c.width = Math.max(1, Math.round(width * k));
      c.height = Math.max(1, Math.round(height * k));
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(c.width / width, 0, 0, c.height / height, 0, 0);
      drawRef.current(ctx);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    });
    return () => {
      alive = false;
    };
  }, [seen, drawKey, fontKey, width, height, max, ref]);
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={cn("block max-h-full max-w-full", className)}
      style={{ aspectRatio: `${width} / ${height}`, height: width >= height ? "auto" : "100%", width: width >= height ? "100%" : "auto" }}
    />
  );
}

/** Wraps a thumbnail so it sits centred in the gallery card with a small margin. */
export function ThumbFrame({ children }: { children: React.ReactNode }) {
  return <div className="absolute inset-0 flex items-center justify-center p-1.5">{children}</div>;
}

/** "Templates | Edit" switch at the top of a tool's controls column. */
export function EditorTabs<T extends string>({ value, onChange, tabs, idBase }: { value: T; onChange: (v: T) => void; tabs: { id: T; label: string }[]; idBase: string }) {
  const t = useT();
  return (
    <div role="tablist" aria-label={t("Editor sections")} className="grid grid-cols-2 gap-1 rounded-xl border-2 border-ink bg-cream p-1">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          id={`${idBase}-tab-${tab.id}`}
          aria-selected={value === tab.id}
          aria-controls={`${idBase}-panel-${tab.id}`}
          onClick={() => onChange(tab.id)}
          className={cn(
            "rounded-lg px-3 py-1.5 text-[12.5px] font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet",
            value === tab.id ? "bg-ink text-white" : "text-ink hover:bg-butter-soft"
          )}
        >
          {t(tab.label)}
        </button>
      ))}
    </div>
  );
}

export function TabPanel({ id, idBase, active, children }: { id: string; idBase: string; active: boolean; children: React.ReactNode }) {
  return (
    <div role="tabpanel" id={`${idBase}-panel-${id}`} aria-labelledby={`${idBase}-tab-${id}`} hidden={!active} className="space-y-4">
      {active && children}
    </div>
  );
}

/** On narrow screens the preview sits below a long gallery: bring it into view after a pick. */
export function revealPreview(id: string) {
  if (typeof window === "undefined" || !window.matchMedia("(max-width: 1023px)").matches) return;
  window.requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "center" }));
}
