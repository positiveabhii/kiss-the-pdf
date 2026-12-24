"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { formatTime } from "./logic";
import { useT } from "@/i18n/client";

/** A round icon button on the dark player surface. */
export function PBtn({
  label,
  onClick,
  children,
  active,
  className,
  disabled,
  ...rest
}: {
  label: string;
  onClick?: () => void;
  children: ReactNode;
  active?: boolean;
  className?: string;
  disabled?: boolean;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick" | "children">) {
  const t = useT();
  return (
    <button
      type="button"
      aria-label={t(label)}
      title={t(label)}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex h-8 w-8 shrink-0 items-center sm:h-9 sm:w-9 justify-center rounded-full text-white transition-colors hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white disabled:opacity-40",
        active && "bg-white/20",
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

/** A small dark menu that opens above the controls; closes on outside click or Escape. */
export function PMenu({ open, onClose, children, className, label, maxHeight }: { open: boolean; onClose: () => void; children: ReactNode; className?: string; label: string; maxHeight?: number }) {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node) && !(e.target as Element).closest?.("[data-menu-toggle]")) onClose();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("pointerdown", down, true);
    window.addEventListener("keydown", key, true);
    return () => {
      window.removeEventListener("pointerdown", down, true);
      window.removeEventListener("keydown", key, true);
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={t(label)}
      className={cn(
        "kp-scroll absolute bottom-full right-2 z-30 mb-2 max-h-[min(70vh,420px)] w-[min(92vw,300px)] overflow-y-auto rounded-xl border border-white/15 bg-neutral-900/95 p-3 text-[13px] text-white shadow-2xl backdrop-blur",
        className
      )}
      style={maxHeight ? { maxHeight: Math.max(120, maxHeight) } : undefined}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {children}
    </div>
  );
}

export function MenuLabel({ children }: { children: ReactNode }) {
  return <p className="mb-1.5 mt-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-white/60 first:mt-0">{children}</p>;
}

/** Pill choices on the dark surface. */
export function DarkPills<T extends string | number>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  const t = useT();
  return (
    <div role="radiogroup" aria-label={t(label)} className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-full border px-2.5 py-1 text-xs font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-white",
            o.value === value ? "border-white bg-white text-neutral-900" : "border-white/25 text-white hover:bg-white/10"
          )}
        >
          {t(o.label)}
        </button>
      ))}
    </div>
  );
}

/** A labelled range for the light side panels. */
export function Range({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format,
  dark,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
  dark?: boolean;
}) {
  const t = useT();
  return (
    <label className={cn("block text-[12px] font-bold", dark ? "text-white/85" : "text-ink-soft")}>
      <span className="flex items-center justify-between gap-2">
        <span>{t(label)}</span>
        <span className={cn("font-mono text-[11px]", dark ? "text-white" : "text-ink")}>{format ? format(value) : value}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className={cn("mt-1 w-full", dark ? "accent-white" : "accent-violet")} />
    </label>
  );
}

/** Pill choices for the light side panels. */
export function Pills<T extends string | number>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  const t = useT();
  return (
    <div role="radiogroup" aria-label={t(label)} className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-bold text-ink",
            o.value === value ? "bg-butter shadow-chunky-sm" : "bg-white hover:bg-butter/40"
          )}
        >
          {t(o.label)}
        </button>
      ))}
    </div>
  );
}

export function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  const t = useT();
  return (
    <label className="flex cursor-pointer items-start gap-2 text-[13px] text-ink">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-4 w-4 accent-violet" />
      <span>
        <span className="font-bold">{t(label)}</span>
        {hint && <span className="block text-[11.5px] leading-snug text-ink-muted">{t(hint)}</span>}
      </span>
    </label>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">{children}</h3>;
}

export interface Marker {
  time: number;
  title: string;
}

/**
 * The seek bar: progress, buffered, chapter marks, an A–B loop band and a
 * hover tooltip with the time, chapter and a frame preview.
 */
export function SeekBar({
  time,
  duration,
  buffered,
  chapters,
  loop,
  onSeek,
  onScrub,
  preview,
  onHover,
}: {
  time: number;
  duration: number;
  buffered: number;
  chapters: Marker[];
  loop: { a: number | null; b: number | null };
  onSeek: (t: number) => void;
  onScrub?: (active: boolean) => void;
  preview?: ReactNode;
  onHover?: (t: number | null) => void;
}) {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<{ t: number; x: number; w: number } | null>(null);
  const [drag, setDrag] = useState(false);
  const at = (clientX: number) => {
    const r = ref.current!.getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    return { t: f * duration, x: clientX - r.left, w: r.width };
  };
  const pct = (s: number) => (duration > 0 ? `${(Math.min(duration, Math.max(0, s)) / duration) * 100}%` : "0%");
  const chapter = hover ? [...chapters].reverse().find((c) => c.time <= hover.t + 0.01) : null;
  const tipLeft = hover ? Math.min(Math.max(hover.x, 84), hover.w - 84) : 0;

  return (
    <div className="relative px-1">
      {hover && (
        <div className="pointer-events-none absolute bottom-full z-20 mb-3 -translate-x-1/2 text-center" style={{ left: tipLeft }}>
          {preview}
          {chapter && <div className="mx-auto mt-1 max-w-[170px] truncate text-[11.5px] font-bold text-white drop-shadow">{chapter.title}</div>}
          <div className="mt-0.5 inline-block rounded bg-black/80 px-1.5 py-0.5 font-mono text-[11.5px] text-white">{formatTime(hover.t)}</div>
        </div>
      )}
      <div
        ref={ref}
        role="slider"
        tabIndex={0}
        aria-label={t("Seek")}
        aria-valuemin={0}
        aria-valuemax={Math.round(duration)}
        aria-valuenow={Math.round(time)}
        aria-valuetext={t("{time} of {duration}", { time: formatTime(time), duration: formatTime(duration) })}
        className="group relative flex h-5 cursor-pointer touch-none items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
        onPointerDown={(e) => {
          e.stopPropagation();
          if (!duration) return;
          ref.current!.setPointerCapture(e.pointerId);
          setDrag(true);
          onScrub?.(true);
          onSeek(at(e.clientX).t);
        }}
        onPointerMove={(e) => {
          if (!duration) return;
          const p = at(e.clientX);
          setHover({ t: p.t, x: p.x, w: p.w });
          onHover?.(p.t);
          if (drag) onSeek(p.t);
        }}
        onPointerUp={(e) => {
          if (drag) {
            setDrag(false);
            onScrub?.(false);
            onSeek(at(e.clientX).t);
          }
          if (e.pointerType !== "mouse") {
            setHover(null);
            onHover?.(null);
          }
        }}
        onPointerLeave={() => {
          if (!drag) {
            setHover(null);
            onHover?.(null);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            e.stopPropagation();
            onSeek(time + (e.key === "ArrowLeft" ? -5 : 5));
          }
        }}
      >
        <div className={cn("relative h-1 w-full overflow-hidden rounded-full bg-white/25 transition-[height] group-hover:h-1.5", drag && "h-1.5")}>
          <div className="absolute inset-y-0 left-0 bg-white/35" style={{ width: pct(buffered) }} />
          {loop.a !== null && (
            <div className="absolute inset-y-0 bg-amber-300/60" style={{ left: pct(loop.a), width: loop.b !== null ? `calc(${pct(loop.b)} - ${pct(loop.a)})` : "2px" }} />
          )}
          <div className="absolute inset-y-0 left-0 bg-red-500" style={{ width: pct(time) }} />
          {chapters.slice(1).map((c) => (
            <div key={c.time} className="absolute inset-y-0 w-[3px] -translate-x-1/2 bg-black/70" style={{ left: pct(c.time) }} />
          ))}
        </div>
        <div
          className={cn("absolute h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-red-500 opacity-0 shadow transition-opacity group-hover:opacity-100", drag && "opacity-100")}
          style={{ left: pct(time) }}
        />
      </div>
    </div>
  );
}

/** Our own caption renderer (works in full screen and with two tracks). */
export function CaptionOverlay({
  lines,
  second,
  size,
  color,
  bg,
  bottom,
  minPx = 0,
}: {
  lines: string | null;
  second: string | null;
  size: number;
  color: string;
  bg: number;
  bottom: number;
  /** Keep at least this many pixels above the player's bottom edge (clears the control bar on short players). */
  minPx?: number;
}) {
  if (!lines && !second) return null;
  const box = (text: string, scale: number, italic?: boolean) => (
    <span
      className={cn("inline whitespace-pre-line rounded px-2 py-0.5 leading-snug [box-decoration-break:clone] [-webkit-box-decoration-break:clone]", italic && "italic")}
      style={{ background: `rgba(0,0,0,${bg})`, color, fontSize: `calc(${size}em * ${scale})`, textShadow: bg < 0.3 ? "0 0 4px #000, 0 1px 2px #000" : undefined }}
    >
      {text}
    </span>
  );
  return (
    <div className="pointer-events-none absolute inset-x-0 z-10 flex flex-col items-center gap-1 px-[6%] text-center font-semibold transition-[bottom]" style={{ bottom: minPx ? `max(${bottom}%, ${minPx}px)` : `${bottom}%` }} aria-live="off">
      {lines && <div>{box(lines, 1)}</div>}
      {second && <div>{box(second, 0.85, true)}</div>}
    </div>
  );
}
