"use client";

import { useMemo, useState } from "react";
import { Check, LayoutTemplate, Search } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * The template picker every generator tool uses (invoices, posts, thumbnails,
 * QR codes, OG images…). A tool supplies its templates and a `renderPreview`
 * that draws a small live thumbnail; picking one calls `onSelect`.
 *
 * Templates are data, not images: the preview renders the real template with
 * sample content, so what you pick is exactly what you get.
 */
export type TemplateMeta = {
  id: string;
  name: string;
  /** Group shown as a filter chip, e.g. "GST", "Minimal", "Retail". */
  group?: string;
  /** One line on when to use it ("Thermal 80 mm receipt for shops"). */
  description?: string;
  /** Extra search words. */
  tags?: string[];
};

export function TemplateGallery<T extends TemplateMeta>({
  templates,
  selectedId,
  onSelect,
  renderPreview,
  title = "Templates",
  columns = "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4",
  previewClassName = "aspect-[4/3]",
  compact = false,
}: {
  templates: T[];
  selectedId?: string;
  onSelect: (template: T) => void;
  /** Draws the thumbnail. Keep it cheap: it renders for every visible card. */
  renderPreview: (template: T) => React.ReactNode;
  title?: string;
  columns?: string;
  /** Aspect/height of the preview area, e.g. "aspect-[1/1.41]" for A4. */
  previewClassName?: string;
  /** Smaller cards for side panels. */
  compact?: boolean;
}) {
  const [group, setGroup] = useState<string>("All");
  const [query, setQuery] = useState("");
  const groups = useMemo(() => ["All", ...new Set(templates.map((t) => t.group).filter((g): g is string => !!g))], [templates]);
  const q = query.trim().toLowerCase();
  const shown = templates.filter(
    (t) =>
      (group === "All" || t.group === group) &&
      (!q || [t.name, t.group, t.description, ...(t.tags ?? [])].some((s) => s?.toLowerCase().includes(q)))
  );

  return (
    <section className="space-y-3" aria-label={title}>
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-auto flex items-center gap-1.5 font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">
          <LayoutTemplate size={14} aria-hidden="true" /> {title}
          <span className="font-mono text-[11px] font-bold text-ink-muted">· {templates.length}</span>
        </h2>
        {templates.length > 8 && (
          <label className="relative">
            <span className="sr-only">Search templates</span>
            <Search size={13} className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search templates"
              className="w-40 rounded-lg border-2 border-ink bg-white py-1 pl-7 pr-2 text-xs text-ink placeholder:text-ink-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
            />
          </label>
        )}
      </div>
      {groups.length > 2 && (
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Template groups">
          {groups.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGroup(g)}
              aria-pressed={group === g}
              className={cn(
                "rounded-full border-2 border-ink px-2.5 py-0.5 text-[11px] font-bold",
                group === g ? "bg-ink text-white" : "bg-white text-ink hover:bg-butter-soft"
              )}
            >
              {g}
            </button>
          ))}
        </div>
      )}
      <ul className={cn("grid gap-2.5", compact ? "grid-cols-2" : columns)}>
        {shown.map((t) => {
          const selected = t.id === selectedId;
          return (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => onSelect(t)}
                aria-pressed={selected}
                title={t.description}
                className={cn(
                  "group relative flex w-full flex-col overflow-hidden rounded-xl border-2 border-ink bg-white text-left transition-transform hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet",
                  selected ? "shadow-chunky ring-2 ring-violet ring-offset-1" : "shadow-chunky-sm"
                )}
              >
                <div className={cn("relative w-full overflow-hidden border-b-2 border-ink bg-cream", previewClassName)}>{renderPreview(t)}</div>
                <div className="flex items-start gap-1.5 px-2 py-1.5">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12px] font-bold text-ink">{t.name}</span>
                    {!compact && t.group && <span className="block truncate text-[10.5px] text-ink-muted">{t.group}</span>}
                  </span>
                  {selected && (
                    <span className="kp-tile h-5 w-5 shrink-0 rounded-full bg-violet text-white" aria-hidden="true">
                      <Check size={12} />
                    </span>
                  )}
                </div>
              </button>
            </li>
          );
        })}
      </ul>
      {shown.length === 0 && <p className="text-xs text-ink-muted">No template matches. Try another word or group.</p>}
    </section>
  );
}
