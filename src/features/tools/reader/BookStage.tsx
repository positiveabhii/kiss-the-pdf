"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

import type { AnimMode, Theme } from "./settings";
import type { Layout, Spread } from "./spreads";

interface Flip {
  from: number;
  to: number;
}

const FLIP_MS = 560;
const EASE = "cubic-bezier(.42,.04,.32,1)";

/**
 * The open book: one or two page slots, and while a page turns, a leaf with a
 * front and a back face rotating in 3D about the spine.
 */
export function BookStage({
  spreads,
  index,
  layout,
  pw,
  ph,
  renderPage,
  anim,
  reduced,
  theme,
  onTap,
}: {
  spreads: Spread[];
  index: number;
  layout: Layout;
  pw: number;
  ph: number;
  renderPage: (page: number) => ReactNode;
  anim: AnimMode;
  reduced: boolean;
  theme: Theme;
  /** -1 left third, 1 right third, 0 middle. */
  onTap: (zone: -1 | 0 | 1) => void;
}) {
  const [view, setView] = useState<{ shown: number; flip: Flip | null; dir: number }>({ shown: index, flip: null, dir: 0 });
  const [seen, setSeen] = useState({ index, spreads });

  // Adjust to a new target while rendering (no effect needed).
  if (seen.index !== index || seen.spreads !== spreads) {
    setSeen({ index, spreads });
    if (seen.spreads !== spreads) setView({ shown: index, flip: null, dir: 0 });
    else {
      const base = view.flip ? view.flip.to : view.shown;
      const d = index - base;
      if (d !== 0) {
        const canFlip = anim === "flip" && !reduced && Math.abs(d) === 1 && spreads[base] && spreads[index];
        setView(canFlip ? { shown: base, flip: { from: base, to: index }, dir: d } : { shown: index, flip: null, dir: d });
      }
    }
  }

  const double = layout === "double";
  const shadow = theme.dark ? "0 18px 50px rgba(0,0,0,.55)" : "0 16px 40px rgba(40,30,10,.18), 0 2px 6px rgba(40,30,10,.12)";
  const bookW = double ? pw * 2 : pw;
  const blank = <div style={{ width: pw, height: ph, background: theme.page }} />;
  const slot = (page: number | null | undefined, empty: "desk" | "paper" = "desk") =>
    page ? renderPage(page) : empty === "paper" ? blank : <div style={{ width: pw, height: ph }} />;

  const flip = view.flip;
  const cur = spreads[Math.min(view.shown, spreads.length - 1)] ?? { left: null, right: null };
  let baseLeft: number | null = cur.left;
  let baseRight: number | null = cur.right;
  let leaf: { front: number | null; back: number | null; side: "left" | "right"; from: number; to: number } | null = null;

  if (flip) {
    const a = spreads[flip.from];
    const b = spreads[flip.to];
    const forward = flip.to > flip.from;
    if (double) {
      if (forward) {
        baseLeft = a.left;
        baseRight = b.right;
        leaf = { front: a.right, back: b.left, side: "right", from: 0, to: -180 };
      } else {
        baseLeft = b.left;
        baseRight = a.right;
        leaf = { front: a.left, back: b.right, side: "left", from: 0, to: 180 };
      }
    } else if (forward) {
      baseRight = b.right;
      leaf = { front: a.right, back: null, side: "right", from: 0, to: -180 };
    } else {
      baseRight = a.right;
      leaf = { front: b.right, back: null, side: "right", from: -180, to: 0 };
    }
  }

  const spine = double ? (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 z-[1]"
      style={{
        left: pw - 18,
        width: 36,
        background: `linear-gradient(to right, transparent, rgba(0,0,0,${theme.dark ? 0.35 : 0.13}) 48%, rgba(0,0,0,${theme.dark ? 0.4 : 0.16}) 50%, rgba(0,0,0,${theme.dark ? 0.35 : 0.13}) 52%, transparent)`,
      }}
    />
  ) : null;

  const tap = (e: React.MouseEvent<HTMLDivElement>) => {
    const sel = typeof window !== "undefined" ? window.getSelection() : null;
    if (sel && !sel.isCollapsed && sel.toString().trim()) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    onTap(x < 1 / 3 ? -1 : x > 2 / 3 ? 1 : 0);
  };

  const slideClass = !flip && anim === "slide" && !reduced && view.dir !== 0 ? (view.dir > 0 ? "ktp-book-slide-next" : "ktp-book-slide-prev") : "";

  return (
    <div className="flex h-full w-full select-none items-center justify-center overflow-hidden" onClick={tap}>
      <div className="relative" style={{ width: bookW, height: ph, perspective: double ? bookW * 2.4 : pw * 3.2 }}>
        <div key={anim === "slide" && !flip ? `s${view.shown}` : "base"} className={`absolute inset-0 flex ${slideClass}`}>
          {double && (
            <div style={{ width: pw, height: ph, boxShadow: baseLeft ? shadow : undefined }}>{slot(baseLeft)}</div>
          )}
          <div style={{ width: pw, height: ph, boxShadow: baseRight ? shadow : undefined }}>{slot(baseRight)}</div>
        </div>
        {spine}
        {leaf && flip && (
          <Leaf
            key={`${flip.from}-${flip.to}`}
            left={double && leaf.side === "right" ? pw : 0}
            origin={leaf.side === "right" ? "left" : "right"}
            from={leaf.from}
            to={leaf.to}
            w={pw}
            h={ph}
            front={slot(leaf.front, "paper")}
            back={slot(leaf.back, "paper")}
            dark={theme.dark}
            onDone={() => setView((v) => (v.flip ? { shown: v.flip.to, flip: null, dir: v.dir } : v))}
          />
        )}
      </div>
    </div>
  );
}

function Leaf({
  left,
  origin,
  from,
  to,
  w,
  h,
  front,
  back,
  dark,
  onDone,
}: {
  left: number;
  origin: "left" | "right";
  from: number;
  to: number;
  w: number;
  h: number;
  front: ReactNode;
  back: ReactNode;
  dark: boolean;
  onDone: () => void;
}) {
  const leaf = useRef<HTMLDivElement>(null);
  const frontShade = useRef<HTMLDivElement>(null);
  const backShade = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);
  useLayoutEffect(() => {
    done.current = onDone;
  });

  useLayoutEffect(() => {
    const el = leaf.current;
    if (!el || typeof el.animate !== "function") {
      done.current();
      return;
    }
    const opts: KeyframeAnimationOptions = { duration: FLIP_MS, easing: EASE, fill: "forwards" };
    const turning = el.animate([{ transform: `rotateY(${from}deg)` }, { transform: `rotateY(${to}deg)` }], opts);
    const opening = Math.abs(from) > Math.abs(to);
    const fs = frontShade.current?.animate(opening ? [{ opacity: 0.9 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 0.9 }], opts);
    const bs = backShade.current?.animate(opening ? [{ opacity: 0 }, { opacity: 0.9 }] : [{ opacity: 0.9 }, { opacity: 0 }], opts);
    turning.onfinish = () => done.current();
    return () => {
      turning.onfinish = null;
      turning.cancel();
      fs?.cancel();
      bs?.cancel();
    };
  }, [from, to]);

  const towardSpine = origin === "left" ? "to right" : "to left";
  const awayFromSpine = origin === "left" ? "to left" : "to right";
  const face = "absolute inset-0 overflow-hidden [backface-visibility:hidden] [-webkit-backface-visibility:hidden]";
  return (
    <div
      ref={leaf}
      aria-hidden="true"
      className="pointer-events-none absolute top-0 z-[2] [transform-style:preserve-3d]"
      style={{ left, width: w, height: h, transformOrigin: `${origin} center`, transform: `rotateY(${from}deg)` }}
    >
      <div className={face} style={{ boxShadow: "0 0 24px rgba(0,0,0,.22)" }}>
        {front}
        <div
          ref={frontShade}
          className="absolute inset-0"
          style={{ opacity: 0, background: `linear-gradient(${awayFromSpine}, rgba(0,0,0,${dark ? 0.55 : 0.32}), rgba(0,0,0,0.04) 60%, rgba(255,255,255,0.06))` }}
        />
      </div>
      <div className={face} style={{ transform: "rotateY(180deg)", boxShadow: "0 0 24px rgba(0,0,0,.22)" }}>
        {back}
        <div
          ref={backShade}
          className="absolute inset-0"
          style={{ opacity: 0.9, background: `linear-gradient(${towardSpine}, rgba(0,0,0,0.04), rgba(0,0,0,${dark ? 0.5 : 0.28}))` }}
        />
      </div>
    </div>
  );
}
