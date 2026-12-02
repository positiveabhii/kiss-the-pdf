"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Info, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/client";

/**
 * A one-line trigger that opens a side drawer with the tool's description,
 * steps and FAQ. The content is server-rendered children, so it is always in
 * the HTML for search engines, while the editor page itself never grows or
 * scrolls: the drawer overlays the page and scrolls on its own.
 */
export function ToolInfoDrawer({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { t } = useI18n();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="tool-info"
        aria-label={t("tool.infoLabel")}
        className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg p-1.5 text-sm font-semibold text-ink-soft underline-offset-4 hover:text-ink hover:underline sm:p-0"
      >
        <Info size={17} className="sm:h-[15px] sm:w-[15px]" />
        <span className="hidden sm:inline">{t("tool.infoButton")}</span>
      </button>

      <div
        className={cn("fixed inset-0 z-50 bg-ink/40 transition-opacity", open ? "opacity-100" : "pointer-events-none opacity-0")}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
      <aside
        id="tool-info"
        role="dialog"
        aria-modal={open}
        inert={!open}
        aria-label={title}
        className={cn(
          "fixed inset-y-0 right-0 z-50 flex w-full max-w-lg flex-col border-l-2 border-ink bg-cream transition-transform duration-300 ease-out motion-reduce:transition-none",
          open ? "translate-x-0 shadow-[-8px_0_0_0_var(--kp-shadow)]" : "translate-x-full"
        )}
      >
        <div className="flex items-center justify-between border-b-2 border-ink bg-butter px-6 py-4">
          <p className="font-display text-lg font-extrabold tracking-tight text-ink">{title}</p>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-lg border-2 border-ink bg-white p-1.5 text-ink shadow-chunky-sm hover:bg-cream"
            aria-label={t("common.close")}
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>
      </aside>
    </>
  );
}
