"use client";

import { useEffect, useRef, useState } from "react";
import { LayoutTemplate, Undo2, X } from "lucide-react";
import { TemplateGallery, type TemplateMeta } from "@/features/tools/kit/templates/TemplateGallery";
import { cn } from "@/lib/utils";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import { rich } from "@/i18n/rich";

export { fillTokens, placeholdersIn, tokensIn } from "./template-core";

/**
 * Shared template plumbing for the Social text tools (bio, caption, thread,
 * hashtag sets, YouTube descriptions, link-in-bio themes): a button that opens
 * the shared TemplateGallery in a modal, a mini text-card thumbnail, and an
 * "Applied · Undo" note.
 */

/** Opens the template gallery in a modal dialog; picking a template closes it. */
export function TemplatePicker<T extends TemplateMeta>({
  templates,
  selectedId,
  onSelect,
  renderPreview,
  title = msg("Templates"),
  previewClassName = "aspect-[4/3]",
  columns = "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4",
  buttonLabel = msg("Templates"),
  className,
}: {
  templates: T[];
  selectedId?: string;
  onSelect: (template: T) => void;
  renderPreview: (template: T) => React.ReactNode;
  title?: string;
  previewClassName?: string;
  columns?: string;
  buttonLabel?: string;
  className?: string;
}) {
  const t = useT();
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className={cn(
          "inline-flex h-[34px] items-center gap-1.5 rounded-lg border-2 border-ink bg-butter px-3 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-violet",
          className
        )}
      >
        <LayoutTemplate size={14} aria-hidden="true" />
        {t(buttonLabel)}
        <span className="font-mono text-[11px] text-ink-soft">{templates.length}</span>
      </button>
      <dialog
        ref={ref}
        aria-label={t(title)}
        onClose={() => setOpen(false)}
        onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
        className="m-auto max-h-[min(88dvh,820px)] w-[calc(100vw-24px)] max-w-5xl overflow-hidden rounded-2xl border-2 border-ink bg-cream p-0 text-left shadow-chunky backdrop:bg-ink/40"
      >
        {open && (
          <div className="flex max-h-[min(88dvh,820px)] flex-col">
            <div className="flex items-center gap-2 border-b-2 border-ink bg-white px-4 py-2.5">
              <p className="min-w-0 flex-1 truncate text-[13px] font-bold text-ink">{t(title)}</p>
              <button type="button" onClick={() => setOpen(false)} aria-label={t("Close templates")} className="rounded-md p-1 text-ink hover:bg-coral-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-violet">
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="kp-scroll min-h-0 flex-1 overflow-auto p-3 sm:p-4">
              <TemplateGallery
                templates={templates}
                selectedId={selectedId}
                title={title}
                columns={columns}
                previewClassName={previewClassName}
                renderPreview={renderPreview}
                onSelect={(picked) => {
                  onSelect(picked);
                  setOpen(false);
                }}
              />
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}

/** Text with `[placeholders]` highlighted. */
export function MarkPlaceholders({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]\n]{2,80}\])/g);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          <mark key={i} className="rounded-sm bg-butter px-0.5 text-ink">
            {p}
          </mark>
        ) : (
          <span key={i}>{p}</span>
        )
      )}
    </>
  );
}

const ACCENTS = ["bg-violet", "bg-coral", "bg-mint", "bg-sky", "bg-butter", "bg-pink", "bg-teal", "bg-lilac", "bg-peach", "bg-lime"];

/** Stable accent colour for a group name. */
export function accentFor(group = ""): string {
  let h = 7;
  for (const c of group) h = (h * 131 + c.charCodeAt(0) * 17) >>> 0;
  return ACCENTS[h % ACCENTS.length];
}

/** A mini profile thumbnail: avatar, stats and the bio as it would sit under a name. */
export function ProfileCardPreview({ text, group, name = "yourname" }: { text: string; group?: string; name?: string }) {
  const t = useT();
  return (
    <div className="absolute inset-0 flex flex-col gap-1.5 bg-white p-2.5" aria-hidden="true">
      <div className="flex shrink-0 items-center gap-2">
        <span className={cn("h-8 w-8 shrink-0 rounded-full border-2 border-white ring-2 ring-ink/80", accentFor(group))} />
        <div className="grid flex-1 grid-cols-3 gap-1 text-center">
          {[msg("Posts"), msg("Followers"), msg("Following")].map((l) => (
            <span key={l} className="leading-tight">
              <span className="block h-1.5 rounded-full bg-ink/70" />
              <span className="mt-0.5 block text-[6.5px] text-ink-muted">{t(l)}</span>
            </span>
          ))}
        </div>
      </div>
      <p className="shrink-0 text-[10px] font-bold leading-none text-ink">{name}</p>
      <div className="min-h-0 flex-1 overflow-hidden whitespace-pre-wrap break-words text-[10px] leading-[1.4] text-ink">
        <MarkPlaceholders text={text} />
      </div>
    </div>
  );
}

/** A mini "post card" thumbnail of a text template. */
export function TextCardPreview({ text, group, label, mono = false }: { text: string; group?: string; label?: string; mono?: boolean }) {
  return (
    <div className="absolute inset-0 flex flex-col bg-white" aria-hidden="true">
      <div className={cn("h-1.5 shrink-0", accentFor(group))} />
      {label && <p className="shrink-0 truncate px-2 pt-1.5 font-mono text-[8.5px] font-bold uppercase tracking-wide text-ink-muted">{label}</p>}
      <div className={cn("min-h-0 flex-1 overflow-hidden whitespace-pre-wrap break-words px-2 pb-1 pt-1 text-[10px] leading-[1.4] text-ink", mono && "font-mono text-[9px]")}>
        <MarkPlaceholders text={text} />
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-white to-transparent" />
    </div>
  );
}

/** "Applied <template>" with an Undo button that restores what was there before. */
export function AppliedNote({ name, left, onUndo, onDismiss }: { name: string; left: number; onUndo?: () => void; onDismiss: () => void }) {
  const t = useT();
  return (
    <div role="status" className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border-2 border-ink bg-butter-soft px-3 py-2 text-xs text-ink">
      <span className="min-w-0 flex-1">
        {rich(t("Applied <b>{name}</b>.", { name }), { b: (c) => <strong>{c}</strong> })}{" "}
        {left > 0
          ? rich(
              left === 1 ? t("Replace the 1 highlighted <m>[placeholder]</m> with your own words.") : t("Replace the {count} highlighted <m>[placeholders]</m> with your own words.", { count: left }),
              { m: (c) => <span className="rounded-sm bg-butter px-0.5 font-mono">{c}</span> }
            )
          : t("Edit anything you like.")}
      </span>
      {onUndo && (
        <button type="button" onClick={onUndo} className="inline-flex items-center gap-1 rounded-md border-2 border-ink bg-white px-2 py-0.5 font-bold hover:bg-cream">
          <Undo2 size={12} aria-hidden="true" /> {t("Undo")}
        </button>
      )}
      <button type="button" onClick={onDismiss} aria-label={t("Dismiss")} className="rounded-md p-0.5 hover:bg-white">
        <X size={14} aria-hidden="true" />
      </button>
    </div>
  );
}

/** Tracks the last applied template and what it replaced, for the Undo note. */
export function useApplied<V>() {
  const [applied, setApplied] = useState<{ id: string; name: string; prev: V } | null>(null);
  return { applied, setApplied, clear: () => setApplied(null) };
}
