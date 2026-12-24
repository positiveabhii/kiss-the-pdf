"use client";

import { cn } from "@/lib/utils";
import { num } from "@/features/tools/kit/format";
import { useT } from "@/i18n/client";

/** Panel heights shared by the post tools: fill the screen on desktop, sensible on phones. */
export const PANEL_H = "h-[clamp(200px,calc(100dvh-430px),560px)]";

export const textareaClass =
  "kp-scroll h-full w-full resize-none bg-white p-3 text-[13px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none";

/** Characters used against a limit, with a bar that turns butter near the limit and coral over it. */
export function LimitMeter({ count, limit, label, note, className }: { count: number; limit: number; label: string; note?: string; className?: string }) {
  const t = useT();
  const pct = Math.min(100, (count / limit) * 100);
  const over = count > limit;
  const tone = over ? "bg-coral" : pct > 90 ? "bg-butter" : "bg-mint";
  return (
    <div className={cn("min-w-0 space-y-1", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-xs">
        <span className="font-bold text-ink">{t(label)}</span>
        <span className={cn("font-mono font-bold text-ink", over && "rounded bg-coral-soft px-1")} aria-live="polite">
          {num(count)} / {num(limit)} · {over ? t("{count} over", { count: num(count - limit) }) : t("{count} left", { count: num(limit - count) })}
        </span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full border-2 border-ink bg-white" role="progressbar" aria-label={t("{label} length", { label: t(label) })} aria-valuemin={0} aria-valuemax={limit} aria-valuenow={Math.min(count, limit)}>
        <div className={cn("h-full transition-[width]", tone)} style={{ width: `${pct}%` }} />
      </div>
      {note && <p className="text-[11px] leading-snug text-ink-muted">{t(note)}</p>}
    </div>
  );
}

/** Renders text with invisible spacer characters made visible as faint markers. */
export function ShowSpacers({ text }: { text: string }) {
  const t = useT();
  const parts = text.split(/([\u2800\u200B])/);
  return (
    <>
      {parts.map((p, i) =>
        p === "\u2800" || p === "\u200B" ? (
          <span key={i} title={p === "\u2800" ? t("Invisible spacer (U+2800)") : t("Zero-width space (U+200B)")} className="rounded bg-lilac-soft px-0.5 font-mono text-[10px] text-ink-muted">
            {p === "\u2800" ? t("spacer") : "zwsp"}
          </span>
        ) : (
          <span key={i}>{p}</span>
        )
      )}
    </>
  );
}

/** A compact labelled toolbar row (options above the panels). */
export function OptionsBar({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex flex-wrap items-end gap-x-4 gap-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm", className)}>{children}</div>;
}

/** Small text button for panel headers (Sample, Clear). */
export function HeaderButton({ children, onClick, disabled, ariaLabel }: { children: React.ReactNode; onClick: () => void; disabled?: boolean; ariaLabel?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft disabled:opacity-30"
    >
      {children}
    </button>
  );
}
