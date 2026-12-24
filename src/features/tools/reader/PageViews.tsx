"use client";

import { useLayoutEffect, useRef } from "react";

import type { FlowChapter } from "./book-types";
import { mountChapter, showColumn, type FlowGeometry } from "./flow";
import type { PdfCanvasCache } from "./pdf-cache";
import { useT } from "@/i18n/client";

const DARK_FILTER = "invert(0.9) hue-rotate(180deg) brightness(0.95) contrast(0.95)";

/** One PDF page, centred in a w × h box. */
export function PdfPageView({
  cache,
  page,
  size,
  w,
  h,
  dark,
}: {
  cache: PdfCanvasCache;
  page: number;
  /** Page size in points. */
  size: { width: number; height: number };
  w: number;
  h: number;
  dark: boolean;
}) {
  const t = useT();
  const ref = useRef<HTMLCanvasElement>(null);
  const k = Math.min(w / size.width, h / size.height);
  const cssW = Math.max(1, Math.floor(size.width * k));
  const cssH = Math.max(1, Math.floor(size.height * k));

  // Draw before paint when the page is already rendered, so turning never flashes an old page.
  useLayoutEffect(() => {
    let live = true;
    const draw = (src: HTMLCanvasElement) => {
      const c = ref.current;
      if (!live || !c || !src.width) return;
      c.width = src.width;
      c.height = src.height;
      c.getContext("2d")?.drawImage(src, 0, 0);
      c.style.opacity = "1";
    };
    const ready = cache.peek(page, k);
    if (ready) draw(ready);
    else {
      if (ref.current) ref.current.style.opacity = "0.35";
      cache.get(page, k).then(draw).catch(() => undefined);
    }
    return () => {
      live = false;
    };
  }, [cache, page, k]);

  return (
    <div className="flex h-full w-full items-center justify-center" style={{ width: w, height: h }}>
      <canvas
        ref={ref}
        aria-label={t("Page {page}", { page })}
        role="img"
        className="block bg-white transition-opacity duration-150"
        style={{ width: cssW, height: cssH, filter: dark ? DARK_FILTER : undefined }}
      />
    </div>
  );
}

/** One page of a reflowable chapter, in its own shadow root. */
export function FlowPageView({
  chapter,
  col,
  css,
  geo,
  w,
  h,
  label,
  muted,
  onLink,
}: {
  chapter: FlowChapter;
  col: number;
  css: string;
  geo: FlowGeometry;
  w: number;
  h: number;
  label: string;
  muted: string;
  onLink: (target: string) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const flow = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const el = host.current;
    if (!el) return;
    const root = el.shadowRoot ?? el.attachShadow({ mode: "open" });
    flow.current = mountChapter(root, chapter, css);
  }, [chapter, css]);

  useLayoutEffect(() => {
    if (flow.current) showColumn(flow.current, col, geo);
  }, [col, geo, chapter, css]);

  const onClick = (e: React.MouseEvent) => {
    for (const t of e.nativeEvent.composedPath()) {
      if (!(t instanceof Element)) continue;
      if (t.localName === "a") {
        e.stopPropagation();
        const internal = t.getAttribute("data-ktp-link");
        if (internal) {
          e.preventDefault();
          onLink(internal);
        } else if (!t.getAttribute("target")) e.preventDefault();
        return;
      }
      if (t === host.current) return;
    }
  };

  return (
    <div className="relative" style={{ width: w, height: h }}>
      <div ref={host} onClick={onClick} style={{ width: w, height: h }} />
      <div className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-[11px] tabular-nums" style={{ color: muted }} aria-hidden="true">
        {label}
      </div>
    </div>
  );
}
