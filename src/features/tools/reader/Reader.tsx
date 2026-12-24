"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  HelpCircle,
  ListTree,
  Loader2,
  Maximize,
  Minimize,
  Music2,
  SlidersHorizontal,
} from "lucide-react";

import { isTypingTarget, useElementSize, useFullscreen, usePageSizes, useSwipe } from "../reading/viewer/hooks";
import type { FlowBook, OpenBook, PdfBook } from "./book-types";
import { BookStage } from "./BookStage";
import { FlowMeasurer, flowCss, fracOf, geometry, locate, offsetsOf, pageFromFrac, type FlowGeometry, type PageBox } from "./flow";
import { readerAction } from "./keys";
import { FocusPlayer, FOCUS_SOUNDS } from "./music";
import { ContentsPanel, DisplayPanel, HelpPanel, MusicPanel } from "./Panels";
import { FlowPageView, PdfPageView } from "./PageViews";
import { PdfCanvasCache } from "./pdf-cache";
import { browserStore, loadPosition, positionKey, savePosition, worthResuming, type SavedPosition } from "./position";
import { loadSettings, storeSettings, THEME_ORDER, THEMES, type ReaderSettings } from "./settings";
import {
  buildSpreads,
  chooseFlowLayout,
  chooseLayout,
  firstPage,
  fitBox,
  flowPageBox,
  lastPage,
  spreadIndexForPage,
  spreadLabel,
  type Layout,
} from "./spreads";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

type PanelId = "contents" | "display" | "music" | "help" | null;

const READER_CSS = `
@keyframes ktp-book-slide-next { from { opacity: .35; transform: translateX(28px); } to { opacity: 1; transform: none; } }
@keyframes ktp-book-slide-prev { from { opacity: .35; transform: translateX(-28px); } to { opacity: 1; transform: none; } }
.ktp-book-slide-next { animation: ktp-book-slide-next .32s ease-out both; }
.ktp-book-slide-prev { animation: ktp-book-slide-prev .32s ease-out both; }
@media (prefers-reduced-motion: reduce) { .ktp-book-slide-next, .ktp-book-slide-prev { animation: none; } }
`;

function subscribeReduced(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );
}

function timeLeftLabel(sec: number, t: Translate): string {
  const m = Math.max(1, Math.round(sec / 60));
  if (m < 60) return t("About {minutes} min left", { minutes: m });
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? t("About {hours} h {minutes} min left", { hours: h, minutes: r }) : t("About {hours} h left", { hours: h });
}

interface FlowLayoutState {
  counts: number[];
  offsets: number[];
  box: PageBox;
  settings: ReaderSettings;
  geo: FlowGeometry;
}

interface OutlineEntry {
  label: string;
  depth: number;
  key: string;
  target: number;
  fragment: string | null;
}

async function pdfOutline(book: PdfBook, t: Translate): Promise<OutlineEntry[]> {
  const doc = book.doc;
  const outline = await doc.getOutline().catch(() => null);
  if (!outline) return [];
  const out: OutlineEntry[] = [];
  const walk = async (items: typeof outline, depth: number) => {
    for (const item of items) {
      if (out.length >= 600) return;
      let page: number | null = null;
      try {
        const dest = typeof item.dest === "string" ? await doc.getDestination(item.dest) : item.dest;
        const ref = Array.isArray(dest) ? dest[0] : null;
        if (ref && typeof ref === "object") page = (await doc.getPageIndex(ref as Parameters<typeof doc.getPageIndex>[0])) + 1;
        else if (typeof ref === "number") page = ref + 1;
      } catch {
        page = null;
      }
      if (page) out.push({ label: item.title || t("Page {page}", { page }), depth, key: `${out.length}`, target: page, fragment: null });
      if (item.items?.length) await walk(item.items, depth + 1);
    }
  };
  await walk(outline, 0);
  return out;
}

export function Reader({ book, onClose }: { book: OpenBook; onClose: () => void }) {
  const t = useT();
  const [settings, setSettings] = useState<ReaderSettings>(() => loadSettings());
  const set = useCallback((patch: Partial<ReaderSettings>) => {
    setSettings((s) => {
      const next = { ...s, ...patch };
      storeSettings(next);
      return next;
    });
  }, []);
  const theme = THEMES[settings.theme];
  const reduced = useReducedMotion();

  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const [stageEl, setStageEl] = useState<HTMLDivElement | null>(null);
  const fs = useFullscreen(root);
  const focus = fs.active;
  const stage = useElementSize(stageEl);
  const padX = stage.width < 500 ? 12 : 32;
  const padY = focus ? 56 : 28;
  const availW = Math.max(0, stage.width - padX * 2);
  const availH = Math.max(0, stage.height - padY * 2);

  const storeKey = positionKey(book.fileName, book.fileSize);
  const [saved] = useState<SavedPosition | null>(() => loadPosition(browserStore(), storeKey));
  const [resume, setResume] = useState(() => worthResuming(saved));
  const [page, setPage] = useState(1);
  const [panel, setPanel] = useState<PanelId>(null);

  // ---------- PDF ----------
  const pdf = book.kind === "pdf" ? book : null;
  const sizes = usePageSizes(pdf?.doc ?? null);
  const [cache] = useState(() => (pdf ? new PdfCanvasCache(pdf.doc) : null));
  useEffect(() => {
    cache?.revive();
    return () => cache?.dispose();
  }, [cache]);

  // ---------- Flow (EPUB / TXT) ----------
  const flowBook: FlowBook | null = book.kind === "flow" ? book : null;
  const measurer = useRef<FlowMeasurer | null>(null);
  const [flow, setFlow] = useState<FlowLayoutState | null>(null);
  const [measuring, setMeasuring] = useState<{ done: number; total: number } | null>(null);
  const anchor = useRef({ chapter: 0, frac: 0 });
  useEffect(() => {
    if (!flowBook) return;
    measurer.current = new FlowMeasurer();
    return () => {
      measurer.current?.dispose();
      measurer.current = null;
    };
  }, [flowBook]);

  // Layout.
  const pdfAspect = sizes?.[0] ? sizes[0].width / sizes[0].height : 0.707;
  const layout: Layout = pdf ? chooseLayout(availW, availH, pdfAspect, settings.layout) : chooseFlowLayout(availW, availH, settings.layout);
  const pdfBox = pdf ? (layout === "double" ? fitBox(availW / 2, availH, pdfAspect) : fitBox(availW, availH, pdfAspect)) : { w: 0, h: 0 };
  const wantFlowBox = flowBook ? flowPageBox(availW, availH, layout) : { w: 0, h: 0 };
  const flowKey = flowBook && availW > 0 && availH > 0
    ? `${wantFlowBox.w}x${wantFlowBox.h}|${settings.fontSize}|${settings.lineHeight}|${settings.font}|${settings.margin}|${settings.justify}`
    : "";

  useEffect(() => {
    if (!flowBook || !flowKey) return;
    const signal = { cancelled: false };
    const box = wantFlowBox;
    const snapshot = settings;
    const timer = window.setTimeout(() => {
      const m = measurer.current;
      if (!m) return;
      setMeasuring({ done: 0, total: flowBook.chapters.length });
      void m
        .measure(flowBook, box, snapshot, THEMES[snapshot.theme], (done, total) => !signal.cancelled && setMeasuring({ done, total }), signal)
        .then((counts) => {
          if (!counts || signal.cancelled) return;
          const offsets = offsetsOf(counts);
          setFlow({ counts, offsets, box, settings: snapshot, geo: geometry(box, snapshot) });
          setPage(pageFromFrac(anchor.current.chapter, anchor.current.frac, counts, offsets));
          setMeasuring(null);
        });
    }, 120);
    return () => {
      signal.cancelled = true;
      window.clearTimeout(timer);
    };
    // Re-measure only when the geometry or text settings change (flowKey covers them).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flowBook, flowKey]);

  const total = pdf ? pdf.doc.numPages : flow ? flow.counts.reduce((a, b) => a + b, 0) : 0;
  const spreads = useMemo(() => buildSpreads(total, layout, !!pdf), [total, layout, pdf]);
  const idx = spreadIndexForPage(spreads, page);
  const spread = spreads[idx];

  // Keep the logical position for flow books so re-pagination lands on the same text.
  useEffect(() => {
    if (flow && page >= 1 && page <= total) anchor.current = fracOf(page, flow.counts, flow.offsets);
  }, [flow, page, total]);

  // Remember the position on this device.
  useEffect(() => {
    if (!total || resume) return;
    const timer = window.setTimeout(() => {
      const p: SavedPosition | null = pdf
        ? { kind: "page", page: spread ? firstPage(spread) : page, pages: total, at: Date.now() }
        : flow
          ? { kind: "flow", chapter: anchor.current.chapter, frac: anchor.current.frac, percent: Math.round((page / total) * 100), at: Date.now() }
          : null;
      if (p) savePosition(browserStore(), storeKey, p);
    }, 500);
    return () => window.clearTimeout(timer);
  }, [page, total, pdf, flow, spread, storeKey, resume]);

  // Render ahead: the spreads either side of this one.
  useEffect(() => {
    if (!pdf || !cache || !sizes || !pdfBox.w) return;
    const wanted: { page: number; scale: number }[] = [];
    for (const d of [1, -1, 2]) {
      const s = spreads[idx + d];
      if (!s) continue;
      for (const p of [s.left, s.right]) {
        if (!p) continue;
        const sz = sizes[p - 1] ?? sizes[0];
        wanted.push({ page: p, scale: Math.min(pdfBox.w / sz.width, pdfBox.h / sz.height) });
      }
    }
    const timer = window.setTimeout(() => cache.prefetch(wanted), 120);
    return () => window.clearTimeout(timer);
  }, [pdf, cache, sizes, spreads, idx, pdfBox.w, pdfBox.h]);

  // ---------- Navigation ----------
  const pace = useRef<number[]>([]);
  const lastTurn = useRef(0);
  const [secPerSpread, setSecPerSpread] = useState<number | null>(null);
  const goPage = useCallback((p: number) => setPage(Math.max(1, Math.min(Math.max(1, total), Math.round(p)))), [total]);
  const turn = useCallback(
    (d: -1 | 1) => {
      const target = spreads[idx + d];
      if (!target) return;
      setPage(firstPage(target));
      if (d === 1) {
        const now = Date.now();
        if (lastTurn.current && now - lastTurn.current < 10 * 60_000) {
          pace.current = [...pace.current.slice(-19), (now - lastTurn.current) / 1000];
          if (pace.current.length >= 3) {
            const sorted = [...pace.current].sort((a, b) => a - b);
            setSecPerSpread(sorted[Math.floor(sorted.length / 2)]);
          }
        }
        lastTurn.current = now;
      }
    },
    [spreads, idx]
  );
  useSwipe(stageEl, turn);

  // ---------- Focus music ----------
  const [player] = useState(() => new FocusPlayer());
  const [playing, setPlaying] = useState<string | null>(null);
  const [loadingSound, setLoadingSound] = useState<string | null>(null);
  useEffect(() => () => player.dispose(), [player]);
  useEffect(() => player.setVolume(settings.volume), [player, settings.volume]);
  const playSound = useCallback(
    (id: string) => {
      set({ sound: id });
      setLoadingSound(id);
      player
        .play(id)
        .then(() => setPlaying(player.current))
        .catch(() => setPlaying(null))
        .finally(() => setLoadingSound(null));
    },
    [player, set]
  );
  const stopSound = useCallback(() => {
    player.stop();
    setPlaying(null);
  }, [player]);
  const toggleMusic = useCallback(() => (playing ? stopSound() : playSound(FOCUS_SOUNDS.some((s) => s.id === settings.sound) ? settings.sound : FOCUS_SOUNDS[0].id)), [playing, stopSound, playSound, settings.sound]);

  // ---------- Contents ----------
  const [pdfToc, setPdfToc] = useState<OutlineEntry[] | null>(null);
  const openContents = useCallback(() => {
    setPanel((p) => (p === "contents" ? null : "contents"));
    if (pdf && pdfToc === null) void pdfOutline(pdf, t).then(setPdfToc);
  }, [pdf, pdfToc, t]);
  const tocEntries: OutlineEntry[] = useMemo(
    () => (pdf ? (pdfToc ?? []) : (flowBook?.toc ?? []).map((e, i) => ({ ...e, key: String(i) }))),
    [pdf, pdfToc, flowBook]
  );
  const currentChapter = flow && total ? locate(page, flow.counts, flow.offsets).chapter : 0;

  const goChapter = useCallback(
    async (chapter: number, fragment: string | null) => {
      if (!flowBook || !flow) return;
      let col = 0;
      if (fragment && measurer.current) {
        col = (await measurer.current.findFragment(flowBook.chapters[chapter], fragment, flow.box, flow.settings, THEMES[flow.settings.theme])) ?? 0;
      }
      goPage(flow.offsets[chapter] + Math.min(col, flow.counts[chapter] - 1) + 1);
    },
    [flowBook, flow, goPage]
  );
  const onLink = useCallback(
    (target: string) => {
      if (!flowBook) return;
      const [path, frag] = target.split("#");
      const chapter = flowBook.chapters.findIndex((c) => c.path === path);
      if (chapter >= 0) void goChapter(chapter, frag ?? null);
    },
    [flowBook, goChapter]
  );

  // ---------- Resume ----------
  const doResume = () => {
    if (saved?.kind === "page") goPage(saved.page);
    else if (saved?.kind === "flow") {
      anchor.current = { chapter: saved.chapter, frac: saved.frac };
      if (flow) setPage(pageFromFrac(saved.chapter, saved.frac, flow.counts, flow.offsets));
    }
    setResume(false);
  };

  // ---------- Bars auto-hide in focus mode ----------
  const [idle, setIdle] = useState(false);
  const idleTimer = useRef<number | undefined>(undefined);
  const wake = useCallback(() => {
    setIdle(false);
    window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => setIdle(true), 2500);
  }, []);
  useEffect(() => () => window.clearTimeout(idleTimer.current), []);
  const barsHidden = focus && idle && !panel && !resume;

  // ---------- Keyboard ----------
  const pageInput = useRef<HTMLInputElement>(null);
  // Keys keep working after a panel closes (its buttons took the focus with them).
  useEffect(() => {
    if (!panel && !resume) root?.focus({ preventScroll: true });
  }, [root, panel, resume]);
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (isTypingTarget(e.target)) {
      if (e.key === "Escape") (e.target as HTMLElement).blur();
      return;
    }
    const a = readerAction(e);
    if (!a) return;
    e.preventDefault();
    if (a !== "next" && a !== "prev") wake();
    switch (a) {
      case "next":
        turn(1);
        break;
      case "prev":
        turn(-1);
        break;
      case "first":
        goPage(1);
        break;
      case "last":
        goPage(total);
        break;
      case "fullscreen":
        void fs.toggle();
        break;
      case "music":
        toggleMusic();
        break;
      case "theme":
        set({ theme: THEME_ORDER[(THEME_ORDER.indexOf(settings.theme) + 1) % THEME_ORDER.length] });
        break;
      case "escape":
        if (panel) setPanel(null);
        else if (focus) void fs.exit();
        break;
      case "goto":
        pageInput.current?.focus();
        pageInput.current?.select();
        break;
      case "help":
        setPanel((p) => (p === "help" ? null : "help"));
        break;
      case "contents":
        openContents();
        break;
      case "bigger":
        if (flowBook) set({ fontSize: Math.min(32, settings.fontSize + 1) });
        break;
      case "smaller":
        if (flowBook) set({ fontSize: Math.max(13, settings.fontSize - 1) });
        break;
    }
  };

  // ---------- Rendering ----------
  const pw = pdf ? pdfBox.w : (flow?.box.w ?? 0);
  const ph = pdf ? pdfBox.h : (flow?.box.h ?? 0);
  const css = useMemo(() => (flow ? flowCss(flow.box, flow.settings, theme) : ""), [flow, theme]);
  const darkPages = theme.dark && settings.darkPages;

  const renderPage = useCallback(
    (p: number) => {
      if (pdf && cache) {
        const sz = sizes?.[p - 1] ?? sizes?.[0] ?? { width: 612, height: 792 };
        return <PdfPageView key={`p${p}`} cache={cache} page={p} size={sz} w={pw} h={ph} dark={darkPages} />;
      }
      if (flowBook && flow) {
        const { chapter, col } = locate(p, flow.counts, flow.offsets);
        return (
          <FlowPageView
            key={`f${chapter}`}
            chapter={flowBook.chapters[chapter]}
            col={col}
            css={css}
            geo={flow.geo}
            w={pw}
            h={ph}
            label={String(p)}
            muted={theme.muted}
            onLink={onLink}
          />
        );
      }
      return null;
    },
    [pdf, cache, sizes, pw, ph, darkPages, flowBook, flow, css, theme.muted, onLink]
  );

  const percent = total && spread ? Math.round((lastPage(spread) / total) * 100) : 0;
  const remainingSpreads = Math.max(0, spreads.length - 1 - idx);
  const timeLeft = secPerSpread && remainingSpreads ? timeLeftLabel(secPerSpread * remainingSpreads, t) : null;
  const chapterName = flowBook
    ? (() => {
        let label: string | null = null;
        for (const e of flowBook.toc) if (e.target <= currentChapter) label = e.label;
        return label ?? flowBook.chapters[currentChapter]?.title ?? null;
      })()
    : null;
  const pageText = spread ? spreadLabel(spread, total) : "";
  const ready = total > 0 && pw > 0 && ph > 0;

  const barStyle = { background: theme.barBg, color: theme.barFg, borderColor: theme.barBorder };
  const iconBtn =
    "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-transform hover:-translate-y-px focus:outline-none focus-visible:ring-2 focus-visible:ring-violet disabled:opacity-35";
  const barMotion = focus
    ? `absolute inset-x-0 z-20 transition-[opacity,transform] duration-300 ${barsHidden ? "pointer-events-none opacity-0" : "opacity-100"}`
    : "relative z-20";

  return (
    <div
      ref={setRoot}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      onMouseMove={wake}
      onTouchStart={wake}
      onPointerDown={() => root?.focus({ preventScroll: true })}
      aria-label={t("{title}, book reader", { title: book.title })}
      role="application"
      aria-roledescription={t("book reader")}
      className={`ktp-book-reader relative flex flex-col overflow-hidden focus:outline-none ${
        focus ? "h-full w-full" : "h-[calc(100dvh-200px)] min-h-[520px] rounded-2xl border-2 border-ink shadow-chunky"
      } ${fs.pseudo ? "fixed inset-0 z-[100] h-[100dvh] rounded-none border-0" : ""} ${barsHidden ? "cursor-none" : ""}`}
      style={{ background: theme.desk, color: theme.fg }}
    >
      <style>{READER_CSS}</style>

      {/* Top bar */}
      <div className={`${barMotion} top-0 ${barsHidden ? "-translate-y-2" : ""}`}>
        <div className="flex items-center gap-2 border-b-2 px-2 py-1.5 sm:px-3" style={barStyle}>
          <button type="button" onClick={onClose} className={iconBtn} style={{ borderColor: theme.barBorder }} aria-label={t("Close this book and open another")} title={t("Open another book")}>
            <FolderOpen size={16} />
          </button>
          <div className="min-w-0 flex-1 leading-tight">
            <div className="truncate font-display text-[14px] font-extrabold">{book.title}</div>
            <div className="truncate text-[11px] opacity-70">
              {[flowBook?.author, chapterName, timeLeft].filter(Boolean).join(" · ") || (pdf ? t("{count} pages", { count: total }) : "")}
            </div>
          </div>
          <span className="hidden shrink-0 font-mono text-[12px] font-bold tabular-nums sm:inline">{percent}%</span>
          {!focus && (
            <button
              type="button"
              onClick={() => void fs.enter()}
              className="hidden shrink-0 items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-xs font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-violet sm:inline-flex"
              style={{ borderColor: theme.barBorder, background: theme.barFg, color: theme.page }}
            >
              <Maximize size={14} /> {t("Focus mode")}
            </button>
          )}
        </div>
        <div className="h-1" style={{ background: theme.dark ? "rgba(255,255,255,.08)" : "rgba(0,0,0,.08)" }}>
          <div className="h-full transition-[width] duration-300" style={{ width: `${percent}%`, background: theme.link }} />
        </div>
      </div>

      {/* Stage */}
      <div ref={setStageEl} className={`relative min-h-0 flex-1 ${focus ? "h-full" : ""}`}>
        {ready && spread ? (
          <div className="absolute inset-0" style={{ padding: `${padY}px ${padX}px` }}>
            <BookStage
              spreads={spreads}
              index={idx}
              layout={layout}
              pw={pw}
              ph={ph}
              renderPage={renderPage}
              anim={settings.anim}
              reduced={reduced}
              theme={theme}
              onTap={(z) => {
                if (z) turn(z);
                else if (focus) {
                  if (barsHidden) wake();
                  else setIdle(true);
                }
              }}
            />
          </div>
        ) : (
          <div className="flex h-full items-center justify-center gap-2 text-sm" style={{ color: theme.muted }}>
            <Loader2 size={16} className="animate-spin" />
            {measuring ? t("Laying out pages… {done} of {total} chapters", { done: measuring.done, total: measuring.total }) : t("Opening…")}
          </div>
        )}
        {settings.warm && <div aria-hidden="true" className="pointer-events-none absolute inset-0 mix-blend-multiply" style={{ background: "rgba(255,150,50,0.16)" }} />}
        {measuring && flow && (
          <div className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 rounded-full px-3 py-1 text-[11px] font-bold" style={barStyle}>
            {t("Re-flowing pages…")}
          </div>
        )}
        {flowBook?.fixedLayout && ready && (
          <div className="pointer-events-none absolute left-1/2 top-3 max-w-[90%] -translate-x-1/2 rounded-full px-3 py-1 text-center text-[11px] font-bold" style={barStyle}>
            {t("This EPUB is designed as fixed pages; text is reflowed here, so it may look different.")}
          </div>
        )}

        {resume && saved && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/30 p-4" onClick={(e) => e.stopPropagation()}>
            <div className="w-full max-w-sm rounded-2xl border-2 p-5 shadow-[4px_4px_0_0_rgba(0,0,0,0.35)]" style={barStyle} role="dialog" aria-label={t("Continue reading")}>
              <h2 className="font-display text-lg font-extrabold">{t("Continue where you left off?")}</h2>
              <p className="mt-1 text-sm opacity-80">
                {saved.kind === "page" ? t("Page {page} of {total}, saved on this device.", { page: saved.page, total: saved.pages }) : t("{percent}% through the book, saved on this device.", { percent: saved.percent })}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" autoFocus onClick={doResume} className="rounded-full border-2 px-4 py-2 text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-violet" style={{ borderColor: theme.barBorder, background: theme.barFg, color: theme.page }}>
                  {saved.kind === "page" ? t("Continue from page {page}", { page: saved.page }) : t("Continue from {percent}%", { percent: saved.percent })}
                </button>
                <button type="button" onClick={() => setResume(false)} className="rounded-full border-2 px-4 py-2 text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-violet" style={{ borderColor: theme.barBorder }}>
                  {t("Start from the beginning")}
                </button>
              </div>
            </div>
          </div>
        )}

        {panel === "display" && <DisplayPanel s={settings} set={set} theme={theme} flow={!!flowBook} pdf={!!pdf} onClose={() => setPanel(null)} />}
        {panel === "music" && (
          <MusicPanel
            current={playing}
            loading={loadingSound}
            selected={settings.sound}
            volume={settings.volume}
            theme={theme}
            onPick={playSound}
            onStop={stopSound}
            onVolume={(v) => set({ volume: v })}
            onClose={() => setPanel(null)}
          />
        )}
        {panel === "help" && <HelpPanel theme={theme} onClose={() => setPanel(null)} />}
        {panel === "contents" && (
          <ContentsPanel
            entries={tocEntries}
            loading={!!pdf && pdfToc === null}
            currentTarget={pdf ? (spread ? firstPage(spread) : page) : currentChapter}
            theme={theme}
            onClose={() => setPanel(null)}
            onPick={(i) => {
              const e = tocEntries[i];
              if (pdf) goPage(e.target);
              else void goChapter(e.target, e.fragment);
              setPanel(null);
            }}
          />
        )}
      </div>

      <div className="sr-only" aria-live="polite">
        {pageText}
      </div>

      {/* Bottom bar */}
      <div className={`${barMotion} bottom-0 ${barsHidden ? "translate-y-2" : ""}`}>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 border-t-2 px-2 py-1.5 sm:flex-nowrap sm:px-3" style={barStyle}>
          <div className="flex min-w-0 flex-1 basis-full items-center gap-2 sm:basis-auto">
            <button type="button" onClick={() => turn(-1)} disabled={idx <= 0} className={iconBtn} style={{ borderColor: theme.barBorder }} aria-label={t("Previous page")}>
              <ChevronLeft size={18} />
            </button>
            <input
              type="range"
              min={1}
              max={Math.max(1, total)}
              value={Math.min(Math.max(1, page), Math.max(1, total))}
              onChange={(e) => goPage(Number(e.target.value))}
              aria-label={t("Page")}
              aria-valuetext={pageText}
              className="min-w-0 flex-1 accent-violet-600"
              disabled={!total}
            />
            <button type="button" onClick={() => turn(1)} disabled={idx >= spreads.length - 1} className={iconBtn} style={{ borderColor: theme.barBorder }} aria-label={t("Next page")}>
              <ChevronRight size={18} />
            </button>
          </div>
          <form
            className="flex shrink-0 items-center gap-1 text-[12px] tabular-nums"
            onSubmit={(e) => {
              e.preventDefault();
              const v = Number(pageInput.current?.value);
              if (Number.isFinite(v)) goPage(v);
              pageInput.current?.blur();
              root?.focus({ preventScroll: true });
            }}
          >
            <label htmlFor="ktp-book-page" className="sr-only">
              {t("Go to page")}
            </label>
            <input
              id="ktp-book-page"
              ref={pageInput}
              key={spread ? firstPage(spread) : 0}
              defaultValue={spread ? firstPage(spread) : ""}
              inputMode="numeric"
              className="w-14 rounded-md border-2 bg-transparent px-1.5 py-1 text-center font-mono font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
              style={{ borderColor: theme.barBorder }}
            />
            <span className="opacity-70">/ {total || "…"}</span>
          </form>
          <div className="flex shrink-0 items-center gap-1.5">
            <button type="button" onClick={openContents} className={iconBtn} style={{ borderColor: theme.barBorder, background: panel === "contents" ? "rgba(127,127,127,.2)" : undefined }} aria-label={t("Contents")} aria-pressed={panel === "contents"} title={t("Contents (C)")}>
              <ListTree size={16} />
            </button>
            <button
              type="button"
              onClick={() => setPanel((p) => (p === "music" ? null : "music"))}
              onDoubleClick={toggleMusic}
              className={iconBtn}
              style={{ borderColor: theme.barBorder, background: playing ? theme.link : undefined, color: playing ? "#fff" : undefined }}
              aria-label={playing ? t("Focus music (playing)") : t("Focus music")}
              aria-pressed={panel === "music"}
              title={t("Focus music (M to play or stop)")}
            >
              <Music2 size={16} className={playing ? "animate-pulse" : ""} />
            </button>
            <button type="button" onClick={() => setPanel((p) => (p === "display" ? null : "display"))} className={iconBtn} style={{ borderColor: theme.barBorder }} aria-label={t("Display and text settings")} aria-pressed={panel === "display"} title={t("Display (T cycles themes)")}>
              <SlidersHorizontal size={16} />
            </button>
            <button type="button" onClick={() => setPanel((p) => (p === "help" ? null : "help"))} className={`${iconBtn} hidden sm:inline-flex`} style={{ borderColor: theme.barBorder }} aria-label={t("Keyboard shortcuts")} title={t("Shortcuts (?)")}>
              <HelpCircle size={16} />
            </button>
            <button type="button" onClick={() => void fs.toggle()} className={iconBtn} style={{ borderColor: theme.barBorder }} aria-label={focus ? t("Leave focus mode") : t("Focus mode (full screen)")} title={t("Focus mode (F)")}>
              {focus ? <Minimize size={16} /> : <Maximize size={16} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
