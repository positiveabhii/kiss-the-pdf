"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { ChevronLeft, ChevronRight, Loader2, Pause, Play } from "lucide-react";

import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { openPdfJs, releaseCanvas, renderPageToCanvas } from "../core/pdfjs";
import { readFileBytes } from "../core/pdf-io";
import { Checkbox, Field, Notice, RangeInput } from "../core/ui";
import {
  DEFAULT_SENSITIVITY,
  MAX_SENSITIVITY,
  MIN_SENSITIVITY,
  diffImages,
  optionsForSensitivity,
  renderDiffOverlay,
  type DiffBox,
  type VisualDiffOptions,
} from "./ops/visual-diff";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

/**
 * Visual mode of Compare PDF Text: pages of A and B are rendered with pdf.js
 * at the same scale and compared pixel by pixel, so it also works on scans.
 *
 * Memory stays bounded: only the page being viewed keeps its canvases. The
 * background scan renders one page pair at a time, keeps a few numbers per
 * page and releases the canvases straight away.
 */

/** Pages are compared with their longer side at about this many pixels (~120 dpi for A4 / Letter). */
const TARGET_LONG_SIDE = 1320;
const MAX_SCALE = 2;
/** Outlines drawn per page; a page with more regions than this is covered in highlight anyway. */
const MAX_BOXES = 250;

type ViewMode = "side" | "overlay" | "diff";

interface Opened {
  a: File;
  b: File;
  docA: PDFDocumentProxy;
  docB: PDFDocumentProxy;
}

interface PageStat {
  percent: number;
  changedPixels: number;
  regions: number;
  sizeDiffers: boolean;
  /** Set when the page could not be rendered or compared. */
  error?: string;
}

interface PageRender {
  stat: PageStat;
  width: number;
  height: number;
  /** Page of A / B on the common canvas. Null when that file has no such page, or when nothing was kept. */
  a: HTMLCanvasElement | null;
  b: HTMLCanvasElement | null;
  /** Changed pixels in red on transparent. */
  overlay: HTMLCanvasElement | null;
  boxes: DiffBox[];
  /** Page sizes in points, for the "sizes differ" notice. */
  sizeA: [number, number] | null;
  sizeB: [number, number] | null;
}

interface PageView extends PageRender {
  opened: Opened;
  page: number;
  sensitivity: number;
}

interface ScanState {
  opened: Opened;
  sensitivity: number;
  stats: Record<number, PageStat>;
}

/** Put a rendered page on a white canvas of the common size, anchored top-left. Releases the original. */
function fitTo(canvas: HTMLCanvasElement, width: number, height: number, created: HTMLCanvasElement[]): HTMLCanvasElement {
  if (canvas.width === width && canvas.height === height) return canvas;
  const out = document.createElement("canvas");
  out.width = width;
  out.height = height;
  created.push(out);
  const ctx = out.getContext("2d");
  if (!ctx) throw new Error("Could not create canvas context.");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(canvas, 0, 0);
  releaseCanvas(canvas);
  return out;
}

function pixelsOf(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not read the rendered page.");
  return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
}

/**
 * Render page `pageNo` of both documents at one scale and diff them.
 * With `keep` the canvases are returned for display (the caller releases
 * them); without it only the numbers survive. Returns null when cancelled.
 */
async function comparePage(
  docA: PDFDocumentProxy,
  docB: PDFDocumentProxy,
  pageNo: number,
  options: VisualDiffOptions,
  keep: boolean,
  isCancelled: () => boolean
): Promise<PageRender | null> {
  const pageA = pageNo <= docA.numPages ? await docA.getPage(pageNo) : null;
  const pageB = pageNo <= docB.numPages ? await docB.getPage(pageNo) : null;
  const created: HTMLCanvasElement[] = [];
  let kept = false;
  try {
    const vA = pageA ? pageA.getViewport({ scale: 1 }) : null;
    const vB = pageB ? pageB.getViewport({ scale: 1 }) : null;
    const longSide = Math.max(vA?.width ?? 0, vB?.width ?? 0, vA?.height ?? 0, vB?.height ?? 0, 1);
    const scale = Math.min(MAX_SCALE, TARGET_LONG_SIDE / longSide);

    let a: HTMLCanvasElement | null = null;
    let b: HTMLCanvasElement | null = null;
    if (pageA) {
      a = await renderPageToCanvas(pageA, scale);
      created.push(a);
    }
    if (isCancelled()) return null;
    if (pageB) {
      b = await renderPageToCanvas(pageB, scale);
      created.push(b);
    }
    if (isCancelled()) return null;

    const width = Math.max(a?.width ?? 0, b?.width ?? 0);
    const height = Math.max(a?.height ?? 0, b?.height ?? 0);
    if (a) a = fitTo(a, width, height, created);
    if (b) b = fitTo(b, width, height, created);

    const sizeA: [number, number] | null = vA ? [vA.width, vA.height] : null;
    const sizeB: [number, number] | null = vB ? [vB.width, vB.height] : null;
    const sizeDiffers = !!vA && !!vB && (Math.abs(vA.width - vB.width) > 0.5 || Math.abs(vA.height - vB.height) > 0.5);

    let stat: PageStat;
    let overlay: HTMLCanvasElement | null = null;
    let boxes: DiffBox[] = [];
    if (a && b) {
      const result = diffImages({ data: pixelsOf(a), width, height }, { data: pixelsOf(b), width, height }, options);
      stat = { percent: result.percent, changedPixels: result.changedPixels, regions: result.boxes.length, sizeDiffers };
      if (keep) {
        boxes = result.boxes;
        if (result.changedPixels > 0) {
          overlay = document.createElement("canvas");
          overlay.width = width;
          overlay.height = height;
          created.push(overlay);
          const ctx = overlay.getContext("2d");
          if (!ctx) throw new Error("Could not create canvas context.");
          const image = ctx.createImageData(width, height);
          image.data.set(renderDiffOverlay(result.mask, width, height));
          ctx.putImageData(image, 0, 0);
        }
      }
    } else {
      // The page exists in only one file: all of it is a difference.
      stat = { percent: 100, changedPixels: width * height, regions: 0, sizeDiffers: false };
    }

    if (!keep) return { stat, width, height, a: null, b: null, overlay: null, boxes: [], sizeA, sizeB };
    kept = true;
    return { stat, width, height, a, b, overlay, boxes, sizeA, sizeB };
  } finally {
    if (!kept) created.forEach(releaseCanvas);
    pageA?.cleanup();
    pageB?.cleanup();
  }
}

function releaseRender(r: PageRender | null) {
  if (!r) return;
  if (r.a) releaseCanvas(r.a);
  if (r.b) releaseCanvas(r.b);
  if (r.overlay) releaseCanvas(r.overlay);
}

/** Run `job` after every job queued before it: pdf.js renders one page pair at a time. */
function runExclusive<T>(queue: { current: Promise<unknown> }, job: () => Promise<T>): Promise<T> {
  const run = queue.current.then(job, job);
  queue.current = run.catch(() => undefined);
  return run;
}

function formatPercent(v: number): string {
  if (v <= 0) return "0%";
  if (v < 0.01) return "<0.01%";
  return `${v >= 10 ? v.toFixed(1) : v.toFixed(2)}%`;
}

const formatSize = ([w, h]: [number, number]) => `${Math.round(w)} × ${Math.round(h)} pt`;

/** A display canvas composed from the kept page canvases. Redraws when its inputs change. */
function PageCanvas({
  width,
  height,
  base,
  baseAlpha = 1,
  paper = false,
  overlay,
  boxes,
  label,
  className = "",
  opacity,
}: {
  width: number;
  height: number;
  base?: HTMLCanvasElement | null;
  baseAlpha?: number;
  /** Fill with white first (for a faded or missing base). */
  paper?: boolean;
  overlay?: HTMLCanvasElement | null;
  boxes?: DiffBox[] | null;
  label: string;
  className?: string;
  opacity?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    canvas.width = width; // also clears it
    canvas.height = height;
    if (paper) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);
    }
    if (base && base.width > 0) {
      ctx.globalAlpha = baseAlpha;
      ctx.drawImage(base, 0, 0);
      ctx.globalAlpha = 1;
    }
    if (overlay && overlay.width > 0) ctx.drawImage(overlay, 0, 0);
    if (boxes && boxes.length > 0) {
      ctx.strokeStyle = "#dc2626";
      ctx.lineWidth = 3;
      for (const box of boxes.slice(0, MAX_BOXES)) {
        ctx.strokeRect(box.x - 5, box.y - 5, box.width + 10, box.height + 10);
      }
    }
  }, [width, height, base, baseAlpha, paper, overlay, boxes]);

  useEffect(() => {
    const canvas = ref.current;
    return () => {
      if (canvas) releaseCanvas(canvas);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={label}
      className={className}
      style={{ aspectRatio: `${width} / ${height}`, opacity }}
    />
  );
}

const PAGE_FRAME = "kp-light block h-auto w-full rounded border border-slate-300 bg-white";

function MissingPage({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-40 items-center justify-center rounded border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-xs text-slate-500">
      {children}
    </div>
  );
}

export default function VisualDiff({ fileA, fileB, nameA, nameB }: { fileA: File; fileB: File; nameA: string; nameB: string }) {
  const t = useT();
  const [opened, setOpened] = useState<Opened | null>(null);
  const [openError, setOpenError] = useState<{ a: File; b: File; message: string } | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("side");
  const [sensitivity, setSensitivity] = useState(DEFAULT_SENSITIVITY);
  const [applied, setApplied] = useState(DEFAULT_SENSITIVITY);
  const [mix, setMix] = useState(50);
  const [showBoxes, setShowBoxes] = useState(true);
  const [pageState, setPageState] = useState(1);
  const [paused, setPaused] = useState(false);
  const [view, setView] = useState<PageView | null>(null);
  const [viewError, setViewError] = useState<{ opened: Opened; page: number; sensitivity: number; message: string } | null>(null);
  const [scan, setScan] = useState<ScanState | null>(null);

  /** The canvases currently held for display, so they can be released when replaced or on unmount. */
  const heldRef = useRef<PageView | null>(null);
  /** Mirror of `scan` that the background loop can read without re-subscribing. */
  const scanRef = useRef<ScanState | null>(null);
  const queueRef = useRef<Promise<unknown>>(Promise.resolve());
  const rowRefs = useRef(new Map<number, HTMLElement>());

  // Open both files with pdf.js; destroyed when the files change or on unmount.
  useEffect(() => {
    let cancelled = false;
    const docs: PDFDocumentProxy[] = [];
    (async () => {
      try {
        for (const file of [fileA, fileB]) {
          const doc = await openPdfJs(await readFileBytes(file));
          if (cancelled) {
            void doc.loadingTask.destroy();
            return;
          }
          docs.push(doc);
        }
        setOpened({ a: fileA, b: fileB, docA: docs[0], docB: docs[1] });
      } catch {
        if (!cancelled) setOpenError({ a: fileA, b: fileB, message: msg("These PDFs couldn't be opened for rendering.") });
      }
    })();
    return () => {
      cancelled = true;
      for (const doc of docs) void doc.loadingTask.destroy();
    };
  }, [fileA, fileB]);

  // Apply the sensitivity a moment after the slider stops moving: every change re-renders pages.
  useEffect(() => {
    const timer = window.setTimeout(() => setApplied(sensitivity), 250);
    return () => window.clearTimeout(timer);
  }, [sensitivity]);

  // Release the held page canvases when the component goes away.
  useEffect(
    () => () => {
      releaseRender(heldRef.current);
      heldRef.current = null;
    },
    []
  );

  const ready = opened && opened.a === fileA && opened.b === fileB ? opened : null;
  const countA = ready?.docA.numPages ?? 0;
  const countB = ready?.docB.numPages ?? 0;
  const total = Math.max(countA, countB);
  const comparable = Math.min(countA, countB);
  const page = Math.min(Math.max(1, pageState), Math.max(1, total));

  const record = useCallback((o: Opened, s: number, p: number, stat: PageStat) => {
    const cur = scanRef.current;
    const base = cur && cur.opened === o && cur.sensitivity === s ? cur.stats : {};
    const next: ScanState = { opened: o, sensitivity: s, stats: { ...base, [p]: stat } };
    scanRef.current = next;
    setScan(next);
  }, []);

  // The page being viewed: rendered first (this effect queues before the scan) and kept for display.
  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    const o = ready;
    const s = applied;
    const p = page;
    void runExclusive(queueRef, async () => {
      if (cancelled) return;
      try {
        const out = await comparePage(o.docA, o.docB, p, optionsForSensitivity(s), true, () => cancelled);
        if (!out) return;
        if (cancelled) {
          releaseRender(out);
          return;
        }
        const next: PageView = { ...out, opened: o, page: p, sensitivity: s };
        releaseRender(heldRef.current);
        heldRef.current = next;
        setView(next);
        if (p <= Math.min(o.docA.numPages, o.docB.numPages)) record(o, s, p, out.stat);
      } catch (e) {
        if (!cancelled) setViewError({ opened: o, page: p, sensitivity: s, message: e instanceof Error ? e.message : String(e) });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [ready, page, applied, record]);

  // Background scan of the remaining pages: one pair at a time, yielding between pages.
  useEffect(() => {
    if (!ready || paused) return;
    let cancelled = false;
    const o = ready;
    const s = applied;
    const last = Math.min(o.docA.numPages, o.docB.numPages);
    const known = (p: number) => {
      const cur = scanRef.current;
      return !!cur && cur.opened === o && cur.sensitivity === s && p in cur.stats;
    };
    void (async () => {
      for (let p = 1; p <= last && !cancelled; p++) {
        if (known(p)) continue;
        await runExclusive(queueRef, async () => {
          if (cancelled || known(p)) return;
          try {
            const out = await comparePage(o.docA, o.docB, p, optionsForSensitivity(s), false, () => cancelled);
            if (out && !cancelled) record(o, s, p, out.stat);
          } catch (e) {
            if (!cancelled) {
              record(o, s, p, { percent: 0, changedPixels: 0, regions: 0, sizeDiffers: false, error: e instanceof Error ? e.message : String(e) });
            }
          }
        });
        // Let input, painting and the viewed page's render in before the next pair.
        await new Promise((resolve) => window.setTimeout(resolve, 0));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [ready, applied, paused, record]);

  if (!ready) {
    const error = openError && openError.a === fileA && openError.b === fileB ? openError.message : null;
    return (
      <div className="flex min-h-[320px] flex-1 items-center justify-center rounded-lg border border-slate-200 bg-white p-6 lg:min-h-0">
        {error ? (
          <Notice tone="error">{t(error)}</Notice>
        ) : (
          <p className="flex items-center gap-2 text-sm text-slate-500">
            <Loader2 size={15} className="animate-spin" /> {t("Opening pages…")}
          </p>
        )}
      </div>
    );
  }

  const stats = scan && scan.opened === ready && scan.sensitivity === applied ? scan.stats : {};
  const current = view && view.opened === ready && view.page === page && view.sensitivity === applied ? view : null;
  const currentError =
    viewError && viewError.opened === ready && viewError.page === page && viewError.sensitivity === applied ? viewError.message : null;

  const pages = Array.from({ length: total }, (_, i) => i + 1);
  const onlyIn = (p: number): "a" | "b" | null => (p > countB ? "a" : p > countA ? "b" : null);
  const isChanged = (p: number) => onlyIn(p) !== null || (stats[p] !== undefined && !stats[p].error && stats[p].changedPixels > 0);
  const checked = pages.filter((p) => p <= comparable && stats[p] !== undefined).length;
  const scanDone = checked >= comparable;
  const changedPages = pages.filter(isChanged);
  const failedPages = pages.filter((p) => stats[p]?.error).length;
  const prevChanged = [...changedPages].reverse().find((p) => p < page);
  const nextChanged = changedPages.find((p) => p > page);

  function goToPage(p: number) {
    setPageState(p);
    rowRefs.current.get(p)?.scrollIntoView({ block: "nearest" });
  }

  const missing = onlyIn(page);
  const boxes = showBoxes && current ? current.boxes : null;
  const navButton = "rounded-md border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      {/* Settings */}
      <div className="flex shrink-0 flex-wrap items-end gap-x-6 gap-y-3 rounded-lg border border-slate-200 bg-white px-4 py-3">
        <SegmentedControl<ViewMode>
          label={msg("View")}
          size="sm"
          value={viewMode}
          onChange={setViewMode}
          options={[
            { value: "side", label: msg("Side by side") },
            { value: "overlay", label: msg("Overlay") },
            { value: "diff", label: msg("Difference only") },
          ]}
        />
        <div className="w-56">
          <Field label={msg("Sensitivity")} htmlFor="visual-sensitivity">
            <RangeInput id="visual-sensitivity" value={sensitivity} onChange={setSensitivity} min={MIN_SENSITIVITY} max={MAX_SENSITIVITY} step={5} />
          </Field>
        </div>
        {viewMode === "overlay" && (
          <div className="w-56">
            <Field label={msg("Blend A to B")} htmlFor="visual-mix">
              <RangeInput id="visual-mix" value={mix} onChange={setMix} min={0} max={100} step={1} format={(v) => `${v}% B`} />
            </Field>
          </div>
        )}
        <div className="pb-1">
          <Checkbox id="visual-boxes" checked={showBoxes} onChange={setShowBoxes} label={msg("Outline changed regions")} />
        </div>
        <p className="basis-full text-[11px] text-slate-500">
          {t("Lower sensitivity ignores faint anti-aliasing, one-pixel shifts and scan speckle; higher reports subtler differences. Changed pixels are marked in red.")}
        </p>
      </div>

      {/* Summary + navigation */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm" aria-live="polite">
          <p>
            <span className="font-semibold text-slate-900">
              {scanDone && changedPages.length === 0 ? t("No visual differences found") : t("{count} of {total} pages differ", { count: changedPages.length, total })}
            </span>
            <span className="text-slate-500">
              {scanDone ? (changedPages.length === 0 ? ` ${t("at this sensitivity")}` : "") : ` ${t("so far · checked {checked} of {total}", { checked, total: comparable })}`}
            </span>
          </p>
          {failedPages > 0 && <span className="text-xs text-red-700">{t("{count} could not be compared", { count: failedPages })}</span>}
          {!scanDone && (
            <button
              type="button"
              onClick={() => setPaused((v) => !v)}
              className="flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              {paused ? <Play size={12} /> : <Pause size={12} />}
              {paused ? t("Resume scan") : t("Stop scan")}
            </button>
          )}
          {!scanDone && !paused && <Loader2 size={14} className="animate-spin text-slate-400" aria-hidden="true" />}
        </div>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={() => prevChanged && goToPage(prevChanged)} disabled={!prevChanged} className={navButton} aria-label={t("Previous changed page")}>
            <ChevronLeft size={15} />
          </button>
          <span className="text-xs tabular-nums text-slate-500">
            {t("Page {page} of {total}", { page, total })}
          </span>
          <button type="button" onClick={() => nextChanged && goToPage(nextChanged)} disabled={!nextChanged} className={navButton} aria-label={t("Next changed page")}>
            <ChevronRight size={15} />
          </button>
        </div>
      </div>

      {countA !== countB && (
        <Notice tone="warning">
          {t("The files have different page counts (A has {a}, B has {b}). Pages are matched by page number, so pages {pages} exist only in {where}. If pages were inserted or deleted in the middle, every page after that point will show as changed.", {
            a: countA,
            b: countB,
            pages: total > comparable + 1 ? `${comparable + 1}–${total}` : String(comparable + 1),
            where: countA > countB ? t("A (removed in B)") : t("B (added)"),
          })}
        </Notice>
      )}

      <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-[13rem_minmax(0,1fr)]">
        {/* Per-page list */}
        <nav aria-label={t("Pages")} className="max-h-44 overflow-y-auto rounded-lg border border-slate-200 bg-white lg:max-h-none">
          <ol className="divide-y divide-slate-100">
            {pages.map((p) => {
              const stat = stats[p];
              const only = onlyIn(p);
              let status: React.ReactNode;
              if (only === "a") status = <span className="rounded bg-red-50 px-1.5 py-0.5 font-medium text-red-700">{t("Removed")}</span>;
              else if (only === "b") status = <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-medium text-emerald-700">{t("Added")}</span>;
              else if (!stat) status = <span className="text-slate-400">{paused ? t("Not checked") : "…"}</span>;
              else if (stat.error) status = <span className="font-medium text-red-700">{t("Failed")}</span>;
              else if (stat.changedPixels === 0) status = <span className="text-slate-400">{t("Same")}</span>;
              else status = <span className="rounded bg-amber-50 px-1.5 py-0.5 font-medium tabular-nums text-amber-800">{formatPercent(stat.percent)}</span>;
              return (
                <li key={p}>
                  <button
                    type="button"
                    ref={(el) => {
                      if (el) rowRefs.current.set(p, el);
                      else rowRefs.current.delete(p);
                    }}
                    onClick={() => setPageState(p)}
                    aria-current={p === page ? "page" : undefined}
                    className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs hover:bg-slate-50 ${
                      p === page ? "bg-amber-50/40 ring-1 ring-inset ring-amber-200" : ""
                    }`}
                  >
                    <span className={`tabular-nums ${isChanged(p) ? "font-semibold text-slate-900" : "text-slate-600"}`}>{t("Page {page}", { page: p })}</span>
                    {status}
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* Viewer */}
        <div className="min-h-[320px] overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 lg:min-h-0" aria-label={t("Page {page} comparison", { page })}>
          {currentError ? (
            <Notice tone="error">{t("Page {page} couldn't be rendered for comparison ({error}).", { page, error: currentError })}</Notice>
          ) : !current ? (
            <div className="flex h-full min-h-40 items-center justify-center gap-2 text-sm text-slate-500">
              <Loader2 size={15} className="animate-spin" /> {t("Rendering page {page}…", { page })}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                <span className="font-semibold text-slate-900">{t("Page {page}", { page })}</span>
                {missing === "a" ? (
                  <span className="text-red-700">{t("Only in A: this page was removed in B.")}</span>
                ) : missing === "b" ? (
                  <span className="text-emerald-700">{t("Only in B: this page was added.")}</span>
                ) : current.stat.changedPixels === 0 ? (
                  <span className="text-slate-500">{t("No visual differences at this sensitivity.")}</span>
                ) : (
                  <span className="text-slate-600">
                    {current.stat.regions === 1
                      ? t("{percent} of pixels differ ({pixels} px in 1 region)", { percent: formatPercent(current.stat.percent), pixels: current.stat.changedPixels })
                      : t("{percent} of pixels differ ({pixels} px in {regions} regions)", { percent: formatPercent(current.stat.percent), pixels: current.stat.changedPixels, regions: current.stat.regions })}
                  </span>
                )}
              </div>
              {current.stat.sizeDiffers && current.sizeA && current.sizeB && (
                <Notice tone="warning">
                  {t("The page sizes differ: A is {a}, B is {b}. Both were placed at the top-left of a common canvas at the same scale, without stretching, so content that moved with the page size shows as changed.", {
                    a: formatSize(current.sizeA),
                    b: formatSize(current.sizeB),
                  })}
                </Notice>
              )}
              {showBoxes && current.boxes.length > MAX_BOXES && (
                <p className="text-[11px] text-slate-500">
                  {t("Outlining the first {max} of {total} changed regions; all changed pixels are still marked in red.", { max: MAX_BOXES, total: current.boxes.length })}
                </p>
              )}

              {viewMode === "side" && (
                <div className="grid grid-cols-2 gap-3">
                  <figure className="min-w-0 space-y-1.5">
                    <figcaption className="truncate text-xs font-semibold text-slate-600">A · {nameA}</figcaption>
                    {current.a ? (
                      <PageCanvas width={current.width} height={current.height} base={current.a} overlay={current.overlay} boxes={boxes} label={t("Page {page} of A with changes marked", { page })} className={PAGE_FRAME} />
                    ) : (
                      <MissingPage>{t("A has no page {page}.", { page })}</MissingPage>
                    )}
                  </figure>
                  <figure className="min-w-0 space-y-1.5">
                    <figcaption className="truncate text-xs font-semibold text-slate-600">B · {nameB}</figcaption>
                    {current.b ? (
                      <PageCanvas width={current.width} height={current.height} base={current.b} overlay={current.overlay} boxes={boxes} label={t("Page {page} of B with changes marked", { page })} className={PAGE_FRAME} />
                    ) : (
                      <MissingPage>{t("B has no page {page}.", { page })}</MissingPage>
                    )}
                  </figure>
                </div>
              )}

              {viewMode === "overlay" && (
                <div className="mx-auto max-w-3xl space-y-1.5">
                  <p className="text-xs font-semibold text-slate-600">
                    {current.a && current.b ? t("A blended with B ({mix}% B)", { mix }) : current.a ? t("A · {name} (B has no page {page})", { name: nameA, page }) : t("B · {name} (A has no page {page})", { name: nameB, page })}
                  </p>
                  <div className="relative">
                    <PageCanvas width={current.width} height={current.height} base={current.a ?? current.b} label={current.a ? t("Page {page} of A", { page }) : t("Page {page} of B", { page })} className={PAGE_FRAME} />
                    {current.a && current.b && (
                      <PageCanvas
                        width={current.width}
                        height={current.height}
                        base={current.b}
                        label={t("Page {page} of B", { page })}
                        className="absolute inset-0 h-full w-full rounded border border-transparent"
                        opacity={mix / 100}
                      />
                    )}
                    {(current.overlay || (boxes && boxes.length > 0)) && (
                      <PageCanvas
                        width={current.width}
                        height={current.height}
                        overlay={current.overlay}
                        boxes={boxes}
                        label={t("Changed regions")}
                        className="pointer-events-none absolute inset-0 h-full w-full rounded border border-transparent"
                      />
                    )}
                  </div>
                </div>
              )}

              {viewMode === "diff" && (
                <div className="mx-auto max-w-3xl space-y-1.5">
                  <p className="text-xs font-semibold text-slate-600">
                    {current.a && current.b ? t("Changed pixels in red over a faded copy of B") : t("Page {page} exists in only one file, so there is nothing to subtract.", { page })}
                  </p>
                  <PageCanvas
                    width={current.width}
                    height={current.height}
                    paper
                    base={current.b ?? current.a}
                    baseAlpha={0.14}
                    overlay={current.overlay}
                    boxes={boxes}
                    label={t("Differences on page {page}", { page })}
                    className={PAGE_FRAME}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
