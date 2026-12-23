"use client";

import { useEffect, useRef, useCallback } from "react";
import { RotateCw, RotateCcw, Check } from "lucide-react";
import { useT } from "@/i18n/client";

interface PdfPageGridProps {
  pageCount: number;
  thumbnails: Map<number, string>;
  selectedPages: Set<number>;
  pageRotations?: Map<number, number>;
  onTogglePage: (page: number) => void;
  onLoadThumbnail: (page: number) => void;
  onRotatePage?: (page: number, direction: "cw" | "ccw") => void;
  selectable?: boolean;
}

function PageTile({
  pageNumber,
  thumbnail,
  selected,
  rotation,
  onToggle,
  onLoadThumbnail,
  onRotatePage,
  selectable,
}: {
  pageNumber: number;
  thumbnail?: string;
  selected: boolean;
  rotation: number;
  onToggle: () => void;
  onLoadThumbnail: () => void;
  onRotatePage?: (direction: "cw" | "ccw") => void;
  selectable: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const loaded = useRef(false);
  const t = useT();

  useEffect(() => {
    if (loaded.current) return;
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          loaded.current = true;
          onLoadThumbnail();
          observer.disconnect();
        }
      },
      { rootMargin: "100px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [onLoadThumbnail]);

  return (
    <div ref={ref} className="relative group flex flex-col items-center">
      <button
        type="button"
        onClick={selectable ? onToggle : undefined}
        disabled={!selectable}
        aria-pressed={selected}
        aria-label={selected ? t("Page {n}, selected", { n: pageNumber }) : t("Page {n}", { n: pageNumber })}
        className={`relative w-full aspect-[3/4] bg-white rounded-md border transition-all overflow-hidden ${
          selected
            ? "border-violet ring-2 ring-violet/20 shadow-chunky-sm"
            : "border-ink/20 hover:border-ink/20"
        } ${selectable ? "cursor-pointer" : "cursor-default"}`}
      >
        <div
          className="w-full h-full bg-cream flex items-center justify-center p-1.5"
          style={{ transform: `rotate(${rotation}deg)`, transition: "transform 0.2s ease" }}
        >
          {thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={thumbnail}
              alt=""
              className="kp-light max-w-full max-h-full object-contain shadow-chunky-sm bg-white"
              draggable={false}
            />
          ) : (
            <div className="w-full h-full bg-paper animate-pulse rounded-xs" />
          )}
        </div>

        {/* Selected Check Indicator */}
        {selected && (
          <div className="absolute top-1.5 left-1.5 w-5 h-5 bg-violet text-white rounded-full flex items-center justify-center shadow-chunky-sm">
            <Check size={12} strokeWidth={3} />
          </div>
        )}
      </button>

      {/* Page Number Badge */}
      <div className="mt-1.5 flex items-center justify-center">
        <span
          className={`px-1.5 py-0.5 text-[10px] font-mono font-medium rounded ${
            selected
              ? "bg-violet text-white"
              : "bg-paper text-ink-soft border-2 border-ink"
          }`}
        >
          P. {pageNumber}
        </span>
      </div>

      {/* Rotate controls on hover */}
      {onRotatePage && (
        <div className="absolute top-1.5 right-1.5 flex gap-1 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity z-10">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRotatePage("cw");
            }}
            aria-label={t("Rotate page {n} clockwise", { n: pageNumber })}
            className="p-1 bg-white/95 hover:bg-white border-2 border-ink rounded shadow-chunky-sm text-ink-soft hover:text-ink"
          >
            <RotateCw className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRotatePage("ccw");
            }}
            aria-label={t("Rotate page {n} counter-clockwise", { n: pageNumber })}
            className="p-1 bg-white/95 hover:bg-white border-2 border-ink rounded shadow-chunky-sm text-ink-soft hover:text-ink"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
}

export function PdfPageGrid({
  pageCount,
  thumbnails,
  selectedPages,
  pageRotations,
  onTogglePage,
  onLoadThumbnail,
  onRotatePage,
  selectable = true,
}: PdfPageGridProps) {
  const t = useT();
  const handleLoad = useCallback(
    (page: number) => () => onLoadThumbnail(page),
    [onLoadThumbnail]
  );

  if (pageCount === 0) return null;

  const showLargeDocNote = pageCount > 50;

  return (
    <div className="w-full min-w-0">
      {showLargeDocNote && (
        <p className="text-xs font-mono text-ink-muted mb-3 bg-cream px-2.5 py-1 rounded border-2 border-ink inline-block">
          {t("Document has {count} pages. Thumbnails load dynamically.", { count: pageCount })}
        </p>
      )}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 w-full min-w-0">
        {Array.from({ length: pageCount }, (_, i) => i + 1).map((page) => (
          <PageTile
            key={page}
            pageNumber={page}
            thumbnail={thumbnails.get(page)}
            selected={selectedPages.has(page)}
            rotation={pageRotations?.get(page) ?? 0}
            onToggle={() => onTogglePage(page)}
            onLoadThumbnail={handleLoad(page)}
            onRotatePage={
              onRotatePage ? (dir) => onRotatePage(page, dir) : undefined
            }
            selectable={selectable}
          />
        ))}
      </div>
    </div>
  );
}
