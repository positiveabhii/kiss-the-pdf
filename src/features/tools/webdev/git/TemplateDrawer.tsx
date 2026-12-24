"use client";

import { useId, useState } from "react";
import { ChevronDown, LayoutTemplate } from "lucide-react";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/client";

/**
 * A collapsible box for a tool's TemplateGallery, so the gallery is one click
 * away without pushing the editor off a desktop screen. The gallery scrolls
 * inside it.
 */
export function TemplateDrawer({
  label,
  count,
  current,
  defaultOpen = false,
  maxHeight = "max-h-[min(420px,55dvh)]",
  children,
}: {
  label: string;
  count: number;
  /** Name of the template in use, shown while closed. */
  current?: string;
  defaultOpen?: boolean;
  maxHeight?: string;
  children: React.ReactNode;
}) {
  const t = useT();
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div className="rounded-xl border-2 border-ink bg-cream/60">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2 rounded-[10px] px-3 py-2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
      >
        <span className="kp-tile h-6 w-6 shrink-0 rounded-md bg-violet text-white" aria-hidden="true">
          <LayoutTemplate size={13} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-bold text-ink">
            {t(label)} <span className="font-mono text-[11px] text-ink-muted">· {count}</span>
          </span>
          {current && !open && <span className="block truncate text-[11.5px] text-ink-soft">{t("Using: {name}", { name: current })}</span>}
        </span>
        <span className="shrink-0 text-[11.5px] font-bold text-violet">{open ? t("Hide") : t("Browse")}</span>
        <ChevronDown size={15} className={cn("shrink-0 text-ink transition-transform", open && "rotate-180")} aria-hidden="true" />
      </button>
      {open && (
        <div id={id} className={cn("kp-scroll overflow-auto border-t-2 border-ink/15 p-3", maxHeight)}>
          {children}
        </div>
      )}
    </div>
  );
}
