"use client";

import { Loader2, MessageSquare, StickyNote, Trash2 } from "lucide-react";

import { useT } from "@/i18n/client";
import type { NoteObj } from "../model";

/** An annotation already in the loaded PDF, as read by pdf.js. */
export interface ExistingAnnot {
  page: number;
  subtype: string;
  contents: string;
  author: string;
  modified: string;
  rect: number[];
}

/** Turn a PDF date ("D:20261001100000Z") into something readable. */
export function formatPdfDate(d: string): string {
  const m = /^D:(\d{4})(\d{2})?(\d{2})?(\d{2})?(\d{2})?/.exec(d || "");
  if (!m) return "";
  const [, y, mo = "01", da = "01", h, mi] = m;
  return `${y}-${mo}-${da}${h ? ` ${h}:${mi ?? "00"}` : ""}`;
}

export function CommentsPanel({
  existing,
  notes,
  selectedId,
  onSelectNote,
  onDeleteNote,
  onGoto,
}: {
  existing: ExistingAnnot[] | null;
  notes: NoteObj[];
  selectedId: string | null;
  onSelectNote: (n: NoteObj) => void;
  onDeleteNote: (id: string) => void;
  onGoto: (page: number) => void;
}) {
  const t = useT();
  return (
    <div className="p-4 bg-white border-2 border-ink rounded-lg space-y-3">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">{t("Comments")}</h3>

      <section className="space-y-1.5">
        <h4 className="text-[11px] font-semibold text-ink-soft">{t("Added now ({count})", { count: notes.length })}</h4>
        {notes.length === 0 ? (
          <p className="text-[11px] text-ink-muted">{t("Pick the Comment or Sticky note tool and click on the page.")}</p>
        ) : (
          <ul className="space-y-1">
            {notes.map((n) => {
              const Icon = n.kind === "sticky" ? StickyNote : MessageSquare;
              return (
                <li key={n.id} className={`flex items-start gap-2 rounded-md border p-2 ${n.id === selectedId ? "border-violet/50 bg-violet-soft" : "border-ink/20"}`}>
                  <button type="button" aria-current={n.id === selectedId ? "true" : undefined} onClick={() => onSelectNote(n)} className="flex min-w-0 flex-1 items-start gap-2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-violet rounded">
                    <span className="mt-0.5 rounded p-0.5" style={{ background: n.color }}>
                      <Icon size={11} aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[10px] font-mono text-ink-muted">
                        {t("p. {page}", { page: n.page + 1 })} · {n.author || t("Anonymous")}
                      </span>
                      <span className={`block truncate text-xs ${n.contents ? "text-ink" : "italic text-ink-muted"}`}>{n.contents || t("(empty)")}</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label={n.kind === "sticky" ? t("Delete sticky note on page {page}", { page: n.page + 1 }) : t("Delete comment on page {page}", { page: n.page + 1 })}
                    title={t("Delete")}
                    onClick={() => onDeleteNote(n.id)}
                    className="shrink-0 rounded p-1 text-ink-muted hover:bg-red-50 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
                  >
                    <Trash2 size={13} aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="space-y-1.5 border-t border-ink/20 pt-3">
        <h4 className="text-[11px] font-semibold text-ink-soft">
          {t("Already in this PDF")}{existing ? ` (${existing.length})` : ""}
        </h4>
        {existing === null ? (
          <p className="flex items-center gap-1.5 text-[11px] text-ink-muted">
            <Loader2 size={12} className="animate-spin" aria-hidden="true" /> {t("Reading annotations…")}
          </p>
        ) : existing.length === 0 ? (
          <p className="text-[11px] text-ink-muted">{t("This PDF has no comments or annotations.")}</p>
        ) : (
          <ul className="max-h-72 space-y-1 overflow-y-auto">
            {existing.map((a, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => onGoto(a.page)}
                  className="w-full rounded-md border-2 border-ink p-2 text-left hover:bg-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
                >
                  <span className="block text-[10px] font-mono text-ink-muted">
                    #{i + 1} · {t("p. {page}", { page: a.page + 1 })} · {a.subtype}
                    {a.author ? ` · ${a.author}` : ""}
                    {a.modified ? ` · ${formatPdfDate(a.modified)}` : ""}
                  </span>
                  <span className={`block text-xs whitespace-pre-wrap break-words ${a.contents ? "text-ink" : "italic text-ink-muted"}`}>
                    {a.contents || t("(no text)")}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <p className="text-[10px] text-ink-muted">{t("Existing annotations are listed read-only and are kept as they are.")}</p>
      </section>
    </div>
  );
}
