"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";

import { MCP_CLIENTS } from "@/config/mcp";
import { CopyButton } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/client";

/** Text with `inline code` spans. */
function Code({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`)/).map((part, i) =>
        part.startsWith("`") && part.endsWith("`") && part.length > 1 ? (
          <code key={i} className="rounded border border-ink/20 bg-cream px-1 py-0.5 font-mono text-[0.9em] text-ink">
            {part.slice(1, -1)}
          </code>
        ) : (
          part
        )
      )}
    </>
  );
}

/** Pick your AI app, see where the config goes, copy it. */
export function McpSetup() {
  const [active, setActive] = useState(0);
  const base = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const client = MCP_CLIENTS[active];
  const t = useT();

  const onKey = (e: KeyboardEvent) => {
    const last = MCP_CLIENTS.length - 1;
    const next =
      e.key === "ArrowRight" ? (active === last ? 0 : active + 1)
      : e.key === "ArrowLeft" ? (active === 0 ? last : active - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? last
      : null;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="kp-card overflow-hidden">
      <div role="tablist" aria-label={t("AI app")} onKeyDown={onKey} className="flex flex-wrap gap-2 border-b-2 border-ink bg-cream p-3">
        {MCP_CLIENTS.map((c, i) => (
          <button
            key={c.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            id={`${base}-tab-${c.id}`}
            role="tab"
            type="button"
            aria-selected={i === active}
            aria-controls={`${base}-panel`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className={cn(
              "rounded-full border-2 border-ink px-3 py-1 text-sm font-bold text-ink transition-colors",
              i === active ? "bg-butter shadow-[2px_2px_0_0_var(--color-ink)]" : "bg-paper hover:bg-butter/50"
            )}
          >
            {c.name}
          </button>
        ))}
      </div>
      <div id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-tab-${client.id}`} className="space-y-3 p-4 sm:p-5">
        <p className="text-[15px] leading-relaxed text-ink-soft">
          <Code text={t(client.where)} />
        </p>
        <div className="relative">
          <pre className="overflow-x-auto rounded-xl border-2 border-ink bg-ink p-4 pr-24 font-mono text-[13px] leading-relaxed text-cream">
            <code>{client.snippet}</code>
          </pre>
          <CopyButton text={client.snippet} className="absolute right-2 top-2" />
        </div>
        {client.note && <p className="text-sm leading-relaxed text-ink-soft">{t(client.note)}</p>}
      </div>
    </div>
  );
}
