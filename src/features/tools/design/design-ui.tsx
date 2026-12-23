"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { parseColor, rgbToHex } from "./color";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

/**
 * Small pieces shared by the design tools, in the kit's visual language.
 * (Kept local to the design folder; the kit itself is shared and read-only.)
 */

/** Mono uppercase label for a group of controls (same style as Field labels). */
export function GroupLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft", className)}>{children}</span>;
}

/**
 * Two-column tool frame: a controls card on the left (scrolls on its own on
 * desktop) and results on the right. Stacks on mobile.
 */
export function SplitTool({
  controls,
  children,
  title = msg("Controls"),
  wide = false,
}: {
  controls: React.ReactNode;
  children: React.ReactNode;
  title?: string;
  /** Gives the results column more room. */
  wide?: boolean;
}) {
  const t = useT();
  return (
    <div className={cn("grid w-full gap-4 text-left", wide ? "lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]" : "lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]")}>
      <div className="kp-scroll min-w-0 space-y-4 overflow-auto rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm lg:max-h-[calc(100dvh-200px)]">
        <h2 className="font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">{t(title)}</h2>
        {controls}
      </div>
      <div className="min-w-0 space-y-3">{children}</div>
    </div>
  );
}

/**
 * Colour picker plus a text box that accepts any CSS colour (hex, rgb(), hsl(),
 * names). `value` is always a 6-digit hex.
 */
export function ColorField({
  id,
  label,
  value,
  onChange,
  className,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (hex: string) => void;
  className?: string;
}) {
  const t = useT();
  const [text, setText] = useState(value);
  const [synced, setSynced] = useState(value);
  // Adopt colour changes made elsewhere (picker, presets) unless the draft already means that colour.
  if (value !== synced) {
    setSynced(value);
    const draft = parseColor(text);
    if (!draft || rgbToHex(draft, false) !== value.toLowerCase()) setText(value);
  }
  const valid = !!parseColor(text);
  return (
    <div className={cn("min-w-0 space-y-1.5", className)}>
      <label htmlFor={id} className="block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">
        {t(label)}
      </label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          aria-label={t("{label} picker", { label: t(label) })}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 w-11 shrink-0 cursor-pointer rounded-lg border-2 border-ink bg-white p-0.5"
        />
        <input
          id={id}
          type="text"
          spellCheck={false}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            const c = parseColor(e.target.value);
            if (c) onChange(rgbToHex(c, false));
          }}
          aria-invalid={!valid}
          className={cn(
            "w-full min-w-0 rounded-lg border-2 border-ink bg-white px-2.5 py-1.5 font-mono text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet",
            !valid && "border-coral bg-coral-soft"
          )}
        />
      </div>
    </div>
  );
}

/** A row of small outline buttons (presets, quick actions). */
export function SmallButton({
  children,
  onClick,
  active,
  className,
  disabled,
  ariaLabel,
  title,
}: {
  children: React.ReactNode;
  onClick: () => void;
  active?: boolean;
  className?: string;
  disabled?: boolean;
  ariaLabel?: string;
  title?: string;
}) {
  const t = useT();
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel && t(ariaLabel)}
      aria-pressed={active}
      title={title && t(title)}
      className={cn(
        "inline-flex items-center gap-1 rounded-lg border-2 border-ink px-2.5 py-1 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40",
        active ? "bg-ink text-white" : "bg-white text-ink hover:bg-butter-soft",
        className
      )}
    >
      {children}
    </button>
  );
}

/** Preview area with a checkerboard (for transparency) or solid background. */
export function Stage({
  children,
  className,
  checker = true,
  style,
}: {
  children: React.ReactNode;
  className?: string;
  checker?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <div className={cn("flex items-center justify-center overflow-hidden", checker ? "kp-checker" : "bg-cream", className)} style={style}>
      {children}
    </div>
  );
}
