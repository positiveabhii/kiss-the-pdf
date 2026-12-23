"use client";

import { useCallback, useEffect, useId, useState } from "react";
import { Keyboard } from "lucide-react";

import { createAnnouncer } from "./keyboard";
import { useT } from "@/i18n/client";

/**
 * Screen-reader plumbing shared by the on-page editors: a polite live region
 * with debounced announcements, and the "Keyboard shortcuts" disclosure.
 */

export type Announce = (text: string, opts?: { settle?: boolean }) => void;

/**
 * `announce(text)` speaks now; `announce(text, { settle: true })` speaks once
 * the calls stop (holding an arrow key announces the final position only).
 * Render `<LiveRegion message={message} />` once, anywhere in the tool.
 */
export function useAnnouncer(): { message: string; announce: Announce } {
  const [msg, setMsg] = useState({ text: "", n: 0 });
  const [announcer] = useState(() => createAnnouncer((text) => setMsg((m) => ({ text, n: m.n + 1 }))));
  useEffect(() => () => announcer.cancel(), [announcer]);
  const announce = useCallback<Announce>(
    (text, opts) => {
      if (opts?.settle) announcer.settle(text);
      else announcer.say(text);
    },
    [announcer]
  );
  // A trailing no-break space on every other message makes a repeated
  // message ("Rectangle deleted" twice) a change the screen reader speaks.
  return { message: msg.text ? msg.text + (msg.n % 2 ? " " : "") : "", announce };
}

export function LiveRegion({ message }: { message: string }) {
  return (
    <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
      {message}
    </div>
  );
}

/** A small disclosure listing `[keys, what they do]` rows. */
export function ShortcutsHelp({ items, note }: { items: [string, string][]; note?: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const t = useT();
  return (
    <div className="text-xs">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-medium text-ink-soft underline-offset-2 hover:text-ink hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
      >
        <Keyboard size={14} aria-hidden="true" />
        {t("Keyboard shortcuts")}
      </button>
      <div id={id} hidden={!open} className="mt-2 rounded-md border-2 border-ink bg-white p-3">
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
          {items.map(([keys, what]) => (
            <div key={keys} className="contents">
              <dt>
                <kbd className="whitespace-nowrap rounded border border-ink/30 bg-cream px-1.5 py-0.5 font-mono text-[11px] text-ink">{keys}</kbd>
              </dt>
              <dd className="text-ink-soft">{t(what)}</dd>
            </div>
          ))}
        </dl>
        {note && <p className="mt-2 text-[11px] text-ink-muted">{t(note)}</p>}
      </div>
    </div>
  );
}
