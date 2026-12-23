"use client";

import Link from "@/i18n/link";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Loader2, Sparkles, X } from "lucide-react";
import { onOpenAiSettings } from "./settings";
import { useT } from "@/i18n/client";
import { rich } from "@/i18n/rich";

// The panel (and the model lists it loads) only downloads when the dialog first opens.
const AiSettingsPanel = lazy(() => import("./AiSettingsPanel").then((m) => ({ default: m.AiSettingsPanel })));

/**
 * The site-wide AI settings dialog. Mounted once in the app shell; anything
 * can open it with `openAiSettings()`.
 */
export function AiSettingsDialog() {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);
  const t = useT();

  useEffect(
    () =>
      onOpenAiSettings(() => {
        opener.current = document.activeElement;
        setOpen(true);
      }),
    []
  );

  useEffect(() => {
    if (!open) return;
    box.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      (opener.current as HTMLElement | null)?.focus?.();
    };
  }, [open]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/40 p-0 sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-settings-title"
        tabIndex={-1}
        className="flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl border-2 border-ink bg-white shadow-chunky-lg outline-none sm:rounded-2xl"
      >
        <header className="flex items-center justify-between gap-3 border-b-2 border-ink bg-violet px-4 py-3 text-white">
          <h2 id="ai-settings-title" className="flex items-center gap-2 font-display text-lg font-extrabold tracking-tight">
            <Sparkles size={18} aria-hidden="true" /> {t("AI settings")}
          </h2>
          <button type="button" onClick={() => setOpen(false)} className="rounded-md p-1 hover:bg-white/15" aria-label={t("Close AI settings")}>
            <X size={18} />
          </button>
        </header>
        <div className="kp-scroll min-h-0 flex-1 overflow-y-auto p-4">
          <p className="mb-3 text-[13px] leading-relaxed text-ink-soft">
            {rich(
              t("Connect your own AI key once and every AI feature on the site uses it: chat with a PDF, write a regex, draft invoice items, explain SQL and more. Every tool still works without it. <a>See all AI features</a>"),
              {
                a: (c) => (
                  <Link href="/ai-tools" onClick={() => setOpen(false)} className="font-semibold text-violet hover:underline">
                    {c}
                  </Link>
                ),
              },
            )}
          </p>
          <Suspense
            fallback={
              <p className="flex items-center gap-2 py-6 text-sm text-ink-muted">
                <Loader2 size={15} className="animate-spin" aria-hidden="true" /> {t("Loading…")}
              </p>
            }
          >
            <AiSettingsPanel onDone={() => setOpen(false)} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
