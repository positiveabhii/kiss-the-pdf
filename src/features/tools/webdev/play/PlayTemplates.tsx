"use client";

import { useEffect, useRef, useState } from "react";
import { LayoutTemplate, Undo2, X } from "lucide-react";
import { TemplateGallery, type TemplateMeta } from "@/features/tools/kit/templates/TemplateGallery";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";

/**
 * Template picking for the HTML to PDF and playground tools: a button that
 * opens the shared TemplateGallery in a dialog, live iframe thumbnails that
 * render only near the viewport, and an Undo bar so applying a template never
 * silently throws away someone's own code.
 */

/** A scaled, script-free iframe thumbnail of a document, rendered lazily. */
export function LazyFrame({
  srcDoc,
  pageW,
  pageH,
  inset = 0,
  sandbox = "",
  title,
}: {
  srcDoc: () => string;
  /** Size of the page the document is laid out on, in CSS px. */
  pageW: number;
  pageH: number;
  /** Page margin in CSS px: the document is drawn inside it, on white paper. */
  inset?: number;
  /** "" = no scripts, no same-origin. "allow-same-origin" lets it load this site's fonts; scripts stay off. */
  sandbox?: string;
  title: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        setSeen(true);
        io.disconnect();
      }
    }, { rootMargin: "200px" });
    io.observe(el);
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => {
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  const pad = 8;
  const scale = box ? Math.min((box.w - pad * 2) / pageW, (box.h - pad * 2) / pageH) : 0;
  return (
    <div ref={ref} className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
      {seen && scale > 0 && (
        <div className="relative overflow-hidden bg-white shadow-[0_1px_4px_rgba(0,0,0,0.18)]" style={{ width: pageW * scale, height: pageH * scale }}>
          <iframe
            title={title}
            tabIndex={-1}
            sandbox={sandbox}
            srcDoc={srcDoc()}
            loading="lazy"
            className="pointer-events-none absolute origin-top-left border-0 bg-white"
            style={{ left: inset * scale, top: inset * scale, width: pageW - inset * 2, height: pageH - inset * 2, maxWidth: "none", transform: `scale(${scale})` }}
          />
        </div>
      )}
    </div>
  );
}

export function TemplatesButton({ onClick, count }: { onClick: () => void; count: number }) {
  const t = useT();
  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      className="inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-butter px-2.5 py-1 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft"
    >
      <LayoutTemplate size={13} aria-hidden="true" /> {t("Templates")} <span className="font-mono text-[10.5px] text-ink-soft">{count}</span>
    </button>
  );
}

export function TemplatesDialog<T extends TemplateMeta>({
  open,
  onClose,
  title,
  intro,
  templates,
  selectedId,
  onSelect,
  renderPreview,
  previewClassName,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  intro: string;
  templates: T[];
  selectedId?: string;
  onSelect: (t: T) => void;
  renderPreview: (t: T) => React.ReactNode;
  previewClassName: string;
}) {
  const t = useT();
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-2 sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby="play-tpl-title" className="flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border-2 border-ink bg-cream shadow-chunky-lg">
        <div className="flex items-start gap-3 border-b-2 border-ink bg-white px-4 py-3">
          <div className="min-w-0 flex-1">
            <h2 id="play-tpl-title" className="font-display text-base font-bold text-ink">{t(title)}</h2>
            <p className="text-xs text-ink-muted">{t(intro)}</p>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label={t("Close templates")} className="rounded-md p-1.5 text-ink hover:bg-butter-soft">
            <X size={16} />
          </button>
        </div>
        <div className="kp-scroll min-h-0 flex-1 overflow-y-auto p-3 sm:p-4">
          <TemplateGallery
            templates={templates}
            selectedId={selectedId}
            onSelect={onSelect}
            renderPreview={renderPreview}
            previewClassName={previewClassName}
            title={msg("Templates")}
          />
        </div>
      </div>
    </div>
  );
}

/** Shown after a template replaces the editor content. */
export function UndoBar({ name, onUndo, onDismiss }: { name: string; onUndo: () => void; onDismiss: () => void }) {
  const t = useT();
  return (
    <div role="status" className="flex flex-wrap items-center gap-2 rounded-xl border-2 border-ink bg-mint-soft px-3 py-1.5 text-xs text-ink">
      <span className="min-w-0 flex-1">
        {rich(t("Loaded the <b>{name}</b> template. Edit the text to make it yours.", { name }), { b: (c) => <strong>{c}</strong> })}
      </span>
      <button type="button" onClick={onUndo} className="inline-flex items-center gap-1 rounded-md border-2 border-ink bg-white px-2 py-0.5 font-bold hover:bg-butter-soft">
        <Undo2 size={12} aria-hidden="true" /> {t("Undo")}
      </button>
      <button type="button" onClick={onDismiss} aria-label={t("Dismiss")} className="rounded-md p-1 hover:bg-white">
        <X size={12} />
      </button>
    </div>
  );
}
