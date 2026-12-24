"use client";

import { useT } from "@/i18n/client";
import { useId, useState } from "react";
import { ChevronDown, LayoutTemplate } from "lucide-react";

import { TemplateGallery, type TemplateMeta } from "../../kit/templates/TemplateGallery";

/**
 * The shared TemplateGallery in a collapsible card that sits above a PDF
 * tool's options. The grid scrolls inside the card so the options panel
 * keeps its size; picking a template only changes the look settings.
 */
export function TemplatePicker<T extends TemplateMeta>({
  title,
  templates,
  selectedId,
  onSelect,
  renderPreview,
  defaultOpen = true,
}: {
  title: string;
  templates: T[];
  selectedId?: string;
  onSelect: (t: T) => void;
  renderPreview: (t: T) => React.ReactNode;
  defaultOpen?: boolean;
}) {
  const t = useT();
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();
  const current = templates.find((tpl) => tpl.id === selectedId);
  return (
    <div className="rounded-xl border-2 border-ink bg-white shadow-chunky-sm">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2 rounded-xl px-4 py-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
      >
        <LayoutTemplate size={15} aria-hidden="true" className="shrink-0 text-ink" />
        <span className="font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">{t("Templates")}</span>
        <span className="min-w-0 flex-1 truncate text-[11.5px] text-ink-muted">
          {current ? t("Using: {name}", { name: current.name }) : t("{count} ready-made styles", { count: templates.length })}
        </span>
        <ChevronDown size={16} aria-hidden="true" className={`shrink-0 text-ink transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div id={panelId} className="kp-scroll max-h-[21rem] overflow-y-auto border-t-2 border-ink px-3 pb-3 pt-3">
          <TemplateGallery
            title={title}
            templates={templates}
            selectedId={selectedId}
            onSelect={onSelect}
            renderPreview={renderPreview}
            columns="grid-cols-2 sm:grid-cols-3 xl:grid-cols-4"
          />
          <p className="mt-3 text-[11px] text-ink-muted">
            {t("A template sets the style below. Your file and page choices stay as they are, and you can fine-tune everything after picking one.")}
          </p>
        </div>
      )}
    </div>
  );
}
